import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ViewState, StudyMode, Word, Page, PageApiItem, VocabularyApiItem } from './types';
import { mockWords, pageTitle } from './constants';
import { API } from '../../utils/api';
import { buildQuizOptions } from '../../utils/quiz';

export const useVocabularyStudy = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('selection');
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [words, setWords] = useState<Word[]>(mockWords);
  const [loading, setLoading] = useState(false);
  const [currentWordMode, setCurrentWordMode] = useState<'english' | 'spanish'>('english');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const fetchVocabularyByPages = async (pageIds: number[]) => {
    setLoading(true);
    try {
      const allWords: Word[] = [];
      for (const pageId of pageIds) {
        const response = await fetch(API.vocabulary.byPage(pageId));
        if (response.ok) {
          const data: VocabularyApiItem[] = await response.json();
          const mapped = data.map((item) => ({
            id: item.id,
            word: item.word,
            translation: item.meaning,
            example: ''
          }));
          allWords.push(...mapped);
        }
      }
      if (allWords.length > 0) {
        setWords(allWords.slice(0, 15));
      }
    } catch (error) {
      console.error('Error fetching vocabulary:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const response = await fetch(API.pages.byModule('vocabulary'));
        if (response.ok) {
          const data: PageApiItem[] = await response.json();
          const mapped: Page[] = data
            .map((page) => ({
              id: page.id,
              num: page.page_number,
              title: pageTitle(page.page_number),
              desc: page.subtitle,
            }))
            .sort((a: Page, b: Page) => a.num - b.num);
          setPages(mapped);
        }
      } catch (error) {
        console.error('Error fetching vocabulary pages:', error);
      }
    };
    fetchPages();
  }, []);

  const currentWord = words[currentWordIndex];
  const totalWords = words.length;

  const askEnglish = currentWordMode === 'english';
  const prompt = currentWord
    ? (askEnglish ? currentWord.word : currentWord.translation)
    : '';
  const promptLabel = askEnglish ? 'English → Spanish' : 'Spanish → English';

  const quiz = useMemo(() => {
    if (!currentWord) return null;
    const pool = words.map((it, i) => ({
      id: `opt-${i}`,
      label: askEnglish ? it.translation : it.word,
    }));
    return buildQuizOptions(
      { id: 'correct', label: askEnglish ? currentWord.translation : currentWord.word },
      pool,
    );
  }, [currentWord, askEnglish, words]);

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setIsFlipped(false);
      setCurrentWordIndex(0);
    } else {
      navigate('/dashboard');
    }
  };

  const togglePage = (pageId: number) => {
    const next = selectedPages.includes(pageId)
      ? selectedPages.filter(p => p !== pageId)
      : [...selectedPages, pageId];
    setSelectedPages(next);
    if (next.length > 0) {
      void fetchVocabularyByPages(next);
    }
  };

  const startStudySession = () => {
    setView('study');
    setCurrentWordIndex(0);
    setIsFlipped(false);
    setSelectedOptionId(null);
    setCurrentWordMode(Math.random() < 0.5 ? 'english' : 'spanish');
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNextWord = () => {
    if (currentWordIndex < totalWords - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setIsFlipped(false);
      setSelectedOptionId(null);
      setCurrentWordMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      navigate('/dashboard');
    }
  };

  const handleGotIt = () => handleNextWord();
  const handleReviewLater = () => handleNextWord();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleWritingAnswer = (_isCorrect: boolean, _isEnglish: boolean) => {
    setTimeout(() => {
      handleNextWord();
    }, 1500);
  };

  const handleSelectOption = (optionId: string) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optionId);
    setTimeout(() => {
      handleNextWord();
    }, 2000);
  };

  return {
    view,
    pages,
    selectedPages,
    studyMode,
    isFlipped,
    currentWordIndex,
    totalWords,
    currentWord,
    currentWordMode,
    prompt,
    promptLabel,
    quiz,
    selectedOptionId,
    handleSelectOption,
    handleBack,
    togglePage,
    startStudySession,
    handleFlip,
    handleNextWord,
    handleGotIt,
    handleReviewLater,
    handleWritingAnswer,
    setStudyMode,
    loading,
  };
};