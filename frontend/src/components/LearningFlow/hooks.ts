import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LearningModuleName, LearningWord, ModuleProgress } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import { buildQuizOptions } from '../../utils/quiz';

export type StudyMode = 'flashcards' | 'writing';
export type ViewState = 'entry' | 'study' | 'summary';

export interface LearningItem {
  id: number;
  word: string;
  translation: string;
}

export const STUDY_MODES = ['flashcards', 'writing'] as const;

export interface SessionAnswerRecord {
  id: number;
  word: string;
  translation: string;
  isCorrect: boolean;
}

export const useLearningFlow = (module: LearningModuleName) => {
  const [view, setView] = useState<ViewState>('entry');
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [progress, setProgress] = useState<ModuleProgress | null>(null);
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const [words, setWords] = useState<LearningItem[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentWordMode, setCurrentWordMode] = useState<'english' | 'spanish'>('english');
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<SessionAnswerRecord[]>([]);
  const writingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAnswersRef = useRef<Promise<unknown>[]>([]);

  const loadProgress = useCallback(async () => {
    if (pendingAnswersRef.current.length > 0) {
      await Promise.allSettled(pendingAnswersRef.current);
      pendingAnswersRef.current = [];
    }
    try {
      const response = await authorizedFetch(API.learning.progress(module));
      if (!response.ok) {
        throw new Error(`Progress request failed with status ${response.status}`);
      }
      const data: ModuleProgress = await response.json();
      setProgress(data);
      setProgressError(false);
    } catch (error) {
      console.error(`Error fetching ${module} progress:`, error);
      setProgress(null);
      setProgressError(true);
    } finally {
      setProgressLoading(false);
    }
  }, [module]);

  useEffect(() => {
    const fetchProgress = async () => {
      await loadProgress();
    };
    void fetchProgress();
  }, [loadProgress]);

  const clearWritingTimer = useCallback(() => {
    if (writingTimerRef.current) {
      clearTimeout(writingTimerRef.current);
      writingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearWritingTimer();
  }, [clearWritingTimer]);

  const currentWord = words[currentWordIndex];
  const totalWords = words.length;
  const askEnglish = currentWordMode === 'english';

  const prompt = currentWord
    ? (askEnglish ? currentWord.word : currentWord.translation)
    : '';
  const promptLabel = askEnglish ? 'English → Spanish' : 'Spanish → English';
  const answer = currentWord
    ? (askEnglish ? currentWord.word : currentWord.translation)
    : '';

  const quiz = useMemo(() => {
    if (!currentWord) return null;
    return buildQuizOptions(
      { id: 'correct', label: askEnglish ? currentWord.translation : currentWord.word },
      words.map((item, index) => ({
        id: `opt-${index}`,
        label: askEnglish ? item.translation : item.word,
      })),
    );
  }, [currentWord, askEnglish, words]);

  const reportAnswer = (wordId: number, isCorrect: boolean) => {
    const request = authorizedFetch(API.learning.answer(module, wordId), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: studyMode === 'writing' ? 'writing' : 'flashcard', is_correct: isCorrect }),
    }).catch((error) => console.error(error));
    pendingAnswersRef.current.push(request);
  };

  const recordAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setIncorrectCount((prev) => prev + 1);
    }
    if (currentWord) {
      setSessionAnswers((prev) => [
        ...prev,
        {
          id: currentWord.id,
          word: currentWord.word,
          translation: currentWord.translation,
          isCorrect,
        },
      ]);
      reportAnswer(currentWord.id, isCorrect);
    }
  };

  const startSession = async () => {
    clearWritingTimer();
    setLoadingSession(true);
    try {
      const response = await authorizedFetch(API.learning.session(module, 15));
      if (!response.ok) {
        throw new Error(`Session request failed with status ${response.status}`);
      }
      const data: LearningWord[] = await response.json();
      const mapped: LearningItem[] = data.map((item) => ({
        id: item.id,
        word: item.word,
        translation: item.meaning,
      }));
      setWords(mapped);
      setCurrentWordIndex(0);
      setCorrectCount(0);
      setIncorrectCount(0);
      setSessionAnswers([]);
      setCurrentWordMode(Math.random() < 0.5 ? 'english' : 'spanish');
      setView('study');
    } catch (error) {
      console.error(`Error fetching ${module} session:`, error);
      setWords([]);
      setCurrentWordIndex(0);
      setCorrectCount(0);
      setIncorrectCount(0);
      setSessionAnswers([]);
      setView('study');
    } finally {
      setLoadingSession(false);
    }
  };

  const handleNextWord = () => {
    if (currentWordIndex < totalWords - 1) {
      setCurrentWordIndex((prev) => prev + 1);
      setCurrentWordMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      setProgressLoading(true);
      void loadProgress();
      setView('summary');
    }
  };

  const handleWritingAnswer = (isCorrect: boolean) => {
    recordAnswer(isCorrect);
    clearWritingTimer();
    writingTimerRef.current = setTimeout(() => {
      writingTimerRef.current = null;
      handleNextWord();
    }, 1500);
  };

  const handleBackToModule = () => {
    clearWritingTimer();
    setView('entry');
    setWords([]);
    setCurrentWordIndex(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setSessionAnswers([]);
    setProgressLoading(true);
    setProgressError(false);
    void loadProgress();
  };

  const handleBack = () => {
    handleBackToModule();
  };

  return {
    view,
    studyMode,
    progress,
    progressLoading,
    progressError,
    loadingSession,
    currentWordIndex,
    totalWords,
    currentWord,
    answer,
    prompt,
    promptLabel,
    quiz,
    correctCount,
    incorrectCount,
    sessionAnswers,
    handleBack,
    handleBackToModule,
    startSession,
    handleNextWord,
    handleWritingAnswer,
    recordAnswer,
    setStudyMode,
  };
};
