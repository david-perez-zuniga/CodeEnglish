import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Clock, X } from 'lucide-react';
import type { QuizOption } from '../../utils/quiz';
import {
  CompactCard,
  CompactMainWord,
  CompactPhaseBadge,
  QuizContainer,
  PromptLabel,
  OptionsGrid,
  OptionButton,
  FeedbackText,
  NextButton,
  ProgressCounter,
  QuizTopRow,
  ResultSlot,
  TimerContainer,
  TimerBar,
} from './styles';

export interface QuizCardProps {
  prompt: string;
  promptLabel: string;
  options: QuizOption[];
  correctId: string;
  onNext: () => void;
  onAnswer?: (isCorrect: boolean) => void;
  currentIndex: number;
  totalWords: number;
  timeLimit?: number;
}

type QuizItemProps = QuizCardProps & { timeLimit: number };

// La tarjeta se monta de nuevo por ítem (key=currentIndex) para arrancar cada
// pregunta con su propio contador sin resetear estado dentro de un efecto.
const QuizItem = ({
  prompt,
  promptLabel,
  options,
  correctId,
  onNext,
  onAnswer,
  currentIndex,
  totalWords,
  timeLimit,
}: QuizItemProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [timedOut, setTimedOut] = useState(false);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advancedRef = useRef(false);
  const onNextRef = useRef(onNext);
  const onAnswerRef = useRef(onAnswer);

  useEffect(() => {
    onNextRef.current = onNext;
    onAnswerRef.current = onAnswer;
  }, [onNext, onAnswer]);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const goNext = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    clearTimers();
    onNextRef.current();
  }, [clearTimers]);

  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
            countdownRef.current = null;
          }
          setTimedOut(true);
          onAnswerRef.current?.(false);
          advanceTimerRef.current = setTimeout(() => goNext(), 1500);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return clearTimers;
  }, [clearTimers, goNext]);

  const answered = selectedId !== null || timedOut;
  const isCorrect = selectedId === correctId;
  const percentage = answered ? 100 : (timeLeft / timeLimit) * 100;
  const isWarning = !answered && timeLeft <= timeLimit * 0.4;

  const handleSelect = (optionId: string) => {
    if (answered) return;
    clearTimers();
    setSelectedId(optionId);
    onAnswerRef.current?.(optionId === correctId);
    advanceTimerRef.current = setTimeout(() => goNext(), 1500);
  };

  const optionState = (optionId: string): 'idle' | 'correct' | 'wrong' | 'dim' => {
    if (!answered) return 'idle';
    if (optionId === correctId) return 'correct';
    if (optionId === selectedId) return 'wrong';
    return 'dim';
  };

  return (
    <QuizContainer>
      <QuizTopRow>
        <TimerContainer>
          <TimerBar $percentage={percentage} $isWarning={isWarning} />
        </TimerContainer>
        <ProgressCounter aria-label={`Question ${currentIndex + 1} of ${totalWords}`}>
          {currentIndex + 1} / {totalWords}
        </ProgressCounter>
      </QuizTopRow>

      <CompactPhaseBadge>
        <BookOpen size={14} />
        Multiple choice
      </CompactPhaseBadge>

      <CompactCard $revealed={true}>
        <PromptLabel>{promptLabel}</PromptLabel>
        <CompactMainWord>{prompt}</CompactMainWord>
      </CompactCard>

      <OptionsGrid>
        {options.map((option) => {
          const state = optionState(option.id);
          return (
            <OptionButton
              key={option.id}
              $state={state}
              disabled={answered}
              onClick={() => handleSelect(option.id)}
            >
              <span>{option.label}</span>
              {state === 'correct' && <Check size={18} />}
              {state === 'wrong' && <X size={18} />}
            </OptionButton>
          );
        })}
      </OptionsGrid>

      <ResultSlot $visible={answered} aria-hidden={!answered}>
        {timedOut ? (
          <FeedbackText $correct={false}>
            <Clock size={16} /> Time&apos;s up!
          </FeedbackText>
        ) : (
          <FeedbackText $correct={isCorrect}>
            {isCorrect ? 'Correct!' : 'Incorrect'}
          </FeedbackText>
        )}
        <NextButton
          type="button"
          onClick={goNext}
          disabled={!answered}
          tabIndex={answered ? 0 : -1}
        >
          Next
        </NextButton>
      </ResultSlot>

    </QuizContainer>
  );
};

export const QuizCard = ({ timeLimit = 5, ...props }: QuizCardProps) => (
  <QuizItem key={props.currentIndex} timeLimit={timeLimit} {...props} />
);
