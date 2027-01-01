import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Target, XCircle } from 'lucide-react';
import { QuizCard } from '../../components/QuizCard';
import {
  BackgroundGlow,
  BackButton,
  Container,
  HeaderTitle,
  MainContent,
  Spacer,
} from '../../components/StudyShared';
import type { LearningModuleName, LearningWord } from '../../types/learning';
import { VerbPracticeCard } from './VerbPracticeCard';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import { buildQuizOptions } from '../../utils/quiz';
import type { QuizOption } from '../../utils/quiz';
import { PASS_MIN_CORRECT, SESSION_SIZE } from './roadmapConfig';
import { isPassingScore } from './useRoadmapProgress';
import {
  CorrectItem,
  EmptyReviewText,
  FailedItem,
  FailedList,
  GateContent,
  GateSubtitle,
  GateTitle,
  GateTopBar,
  PrimaryButton,
  ReviewGroupTitle,
  ResultActions,
  ResultCard,
  ResultHint,
  ResultIcon,
  ResultScore,
  ResultTitle,
  SecondaryButton,
  StateMessage,
} from './styles';

interface GateQuizItem {
  word: LearningWord;
  prompt: string;
  promptLabel: string;
  options: QuizOption[];
  correctId: string;
}

interface AnswerRecord {
  word: LearningWord;
  isCorrect: boolean;
}

interface GateResult {
  correct: number;
  total: number;
  correctWords: LearningWord[];
  failed: LearningWord[];
}

type GatePhase = 'quiz' | 'passed' | 'failed';

// Arma una pregunta por palabra usando el mismo pool de la sesión y una
// dirección (inglés -> español o español -> inglés) sorteada por palabra.
const buildGateQuiz = (words: LearningWord[]): GateQuizItem[] =>
  words.map((word) => {
    const askEnglish = Math.random() < 0.5;
    const correctLabel = askEnglish ? word.meaning : word.word;
    const pool: QuizOption[] = words.map((item) => ({
      id: `opt-${item.id}`,
      label: askEnglish ? item.meaning : item.word,
    }));
    const { options, correctId } = buildQuizOptions({ id: 'correct', label: correctLabel }, pool);
    return {
      word,
      prompt: askEnglish ? word.word : word.meaning,
      promptLabel: askEnglish ? 'English → Spanish' : 'Spanish → English',
      options,
      correctId,
    };
  });

export interface PracticeGateProps {
  module: LearningModuleName;
  verbType?: 'regular' | 'irregular';
  stepTitle: string;
  words: LearningWord[];
  onPass: (score: number) => void;
  onContinue: () => void;
  onReviewCards: () => void;
  onBack: () => void;
}

export const PracticeGate = ({
  module,
  verbType,
  stepTitle,
  words,
  onPass,
  onContinue,
  onReviewCards,
  onBack,
}: PracticeGateProps) => {
  // Los verbos se evalúan escribiendo sus conjugaciones, no con opción múltiple.
  const isVerbGate = module === 'verbs';
  const [quizItems, setQuizItems] = useState<GateQuizItem[]>(() =>
    isVerbGate ? [] : buildGateQuiz(words),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<GatePhase>('quiz');
  const [result, setResult] = useState<GateResult | null>(null);
  const answersRef = useRef<AnswerRecord[]>([]);
  const recordedRef = useRef<Set<number>>(new Set());

  const reportAnswer = useCallback(
    (wordId: number, isCorrect: boolean) => {
      // Se reporta en segundo plano: no se espera la respuesta.
      // La conjugación escrita cuenta como modo "writing" para el progreso.
      void authorizedFetch(API.learning.answer(module, wordId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: isVerbGate ? 'writing' : 'flashcard',
          is_correct: isCorrect,
        }),
      }).catch((error) => console.error('Error reporting answer:', error));
    },
    [module, isVerbGate],
  );

  const currentItem = quizItems[currentIndex];
  const currentWord = isVerbGate ? words[currentIndex] : currentItem?.word;
  const totalItems = isVerbGate ? words.length : quizItems.length;

  const handleAnswer = useCallback(
    (isCorrect: boolean) => {
      if (!currentWord) return;
      const wordId = currentWord.id;
      if (recordedRef.current.has(wordId)) return;
      recordedRef.current.add(wordId);
      answersRef.current = [...answersRef.current, { word: currentWord, isCorrect }];
      reportAnswer(wordId, isCorrect);
    },
    [currentWord, reportAnswer],
  );

  const handleNext = useCallback(() => {
    if (currentIndex < totalItems - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }
    const records = answersRef.current;
    const correct = records.filter((record) => record.isCorrect).length;
    const total = totalItems;
    const correctWords = records
      .filter((record) => record.isCorrect)
      .map((record) => record.word);
    const failed = records
      .filter((record) => !record.isCorrect)
      .map((record) => record.word);
    setResult({ correct, total, correctWords, failed });
    if (isPassingScore(correct, total)) {
      setPhase('passed');
      onPass(correct);
    } else {
      setPhase('failed');
    }
  }, [currentIndex, totalItems, onPass]);

  const handleRetry = () => {
    answersRef.current = [];
    recordedRef.current = new Set();
    setQuizItems(isVerbGate ? [] : buildGateQuiz(words));
    setCurrentIndex(0);
    setResult(null);
    setPhase('quiz');
  };

  const scorePercentage =
    result && result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

  const renderReviewLists = () =>
    result && (
      <>
        <ReviewGroupTitle $tone="correct">
          Correct words ({result.correctWords.length})
        </ReviewGroupTitle>
        {result.correctWords.length === 0 ? (
          <EmptyReviewText>No correct words in this attempt.</EmptyReviewText>
        ) : (
          <FailedList>
            {result.correctWords.map((word) => (
              <CorrectItem key={word.id}>
                <span>{word.word}</span>
                <strong>{word.meaning}</strong>
              </CorrectItem>
            ))}
          </FailedList>
        )}

        <ReviewGroupTitle $tone="wrong">
          Words to review ({result.failed.length})
        </ReviewGroupTitle>
        {result.failed.length === 0 ? (
          <EmptyReviewText>No missed words. All answers were correct.</EmptyReviewText>
        ) : (
          <FailedList>
            {result.failed.map((word) => (
              <FailedItem key={word.id}>
                <span>{word.word}</span>
                <strong>{word.meaning}</strong>
              </FailedItem>
            ))}
          </FailedList>
        )}
      </>
    );

  return (
    <Container>
      <BackgroundGlow />

      <GateTopBar>
        <BackButton type="button" onClick={onBack}>
          <ArrowLeft size={18} />
          Roadmap
        </BackButton>
        <HeaderTitle>
          <Target size={20} />
          {stepTitle} · Practice
        </HeaderTitle>
        <Spacer />
      </GateTopBar>

      <MainContent>
        {phase === 'quiz' ? (
          isVerbGate ? (
            words.length === 0 || !currentWord ? (
              <StateMessage>No words available for this practice. Go back and try again.</StateMessage>
            ) : (
              <GateContent>
                <GateTitle>Practice Gate · Verb Conjugations</GateTitle>
                <GateSubtitle>
                  Write the forms of each verb. Reach 80% to unlock the next step.
                </GateSubtitle>
                <VerbPracticeCard
                  key={currentWord.id}
                  word={currentWord}
                  verbType={verbType}
                  index={currentIndex}
                  total={words.length}
                  onAnswer={handleAnswer}
                  onNext={handleNext}
                />
              </GateContent>
            )
          ) : quizItems.length === 0 || !currentItem ? (
            <StateMessage>No words available for this practice. Go back and try again.</StateMessage>
          ) : (
            <GateContent>
              <GateTitle>Practice Gate</GateTitle>
              <GateSubtitle>
                Answer all {quizItems.length} words. Reach 80% to unlock the next step.
              </GateSubtitle>
              <QuizCard
                prompt={currentItem.prompt}
                promptLabel={currentItem.promptLabel}
                options={currentItem.options}
                correctId={currentItem.correctId}
                timeLimit={5}
                onNext={handleNext}
                onAnswer={handleAnswer}
                currentIndex={currentIndex}
                totalWords={quizItems.length}
              />
            </GateContent>
          )
        ) : phase === 'passed' ? (
          <ResultCard>
            <ResultIcon $tone="success">
              <CheckCircle2 size={44} />
            </ResultIcon>
            <ResultTitle>Stage Cleared!</ResultTitle>
            <ResultScore>
              {result ? `${result.correct} / ${result.total} correct (${scorePercentage}%)` : ''}
            </ResultScore>
            <ResultHint>The next step on your roadmap is now unlocked.</ResultHint>
            {renderReviewLists()}
            <PrimaryButton type="button" onClick={onContinue}>
              Continue Roadmap
            </PrimaryButton>
          </ResultCard>
        ) : (
          <ResultCard>
            <ResultIcon $tone="error">
              <XCircle size={44} />
            </ResultIcon>
            <ResultTitle>Almost there — Retry Needed</ResultTitle>
            <ResultScore>
              {result ? `${result.correct} / ${result.total} correct (${scorePercentage}%)` : ''}
            </ResultScore>
            <ResultHint>
              You need at least 80% correct ({PASS_MIN_CORRECT} of {SESSION_SIZE}) to unlock the
              next step. The next step stays locked until you pass.
            </ResultHint>
            {renderReviewLists()}
            <ResultActions>
              <SecondaryButton type="button" onClick={onReviewCards}>
                <RotateCcw size={18} />
                Review Cards Again
              </SecondaryButton>
              <PrimaryButton type="button" onClick={handleRetry}>
                Retry Practice
              </PrimaryButton>
            </ResultActions>
          </ResultCard>
        )}
      </MainContent>
    </Container>
  );
};
