import { BookOpen, Check, X } from 'lucide-react';
import { CardContainer, MainWord, ProgressInfo, PhaseBadge } from '../StudyShared';
import type { QuizOption } from '../../utils/quiz';
import {
  QuizContainer,
  PromptLabel,
  OptionsGrid,
  OptionButton,
  FeedbackText,
  NextButton,
} from './styles';

export interface QuizCardProps {
  prompt: string;
  promptLabel: string;
  options: QuizOption[];
  correctId: string;
  selectedId: string | null;
  onSelect: (optionId: string) => void;
  onNext: () => void;
  currentIndex: number;
  totalWords: number;
}

export const QuizCard = ({
  prompt,
  promptLabel,
  options,
  correctId,
  selectedId,
  onSelect,
  onNext,
  currentIndex,
  totalWords,
}: QuizCardProps) => {
  const answered = selectedId !== null;
  const isCorrect = selectedId === correctId;

  const optionState = (optionId: string): 'idle' | 'correct' | 'wrong' | 'dim' => {
    if (!answered) return 'idle';
    if (optionId === correctId) return 'correct';
    if (optionId === selectedId) return 'wrong';
    return 'dim';
  };

  return (
    <QuizContainer>
      <PhaseBadge>
        <BookOpen size={14} />
        Multiple choice
      </PhaseBadge>

      <CardContainer $revealed={true}>
        <PromptLabel>{promptLabel}</PromptLabel>
        <MainWord>{prompt}</MainWord>
      </CardContainer>

      <OptionsGrid>
        {options.map((option) => {
          const state = optionState(option.id);
          return (
            <OptionButton
              key={option.id}
              $state={state}
              disabled={answered}
              onClick={() => onSelect(option.id)}
            >
              <span>{option.label}</span>
              {state === 'correct' && <Check size={18} />}
              {state === 'wrong' && <X size={18} />}
            </OptionButton>
          );
        })}
      </OptionsGrid>

      {answered && (
        <>
          <FeedbackText $correct={isCorrect}>
            {isCorrect ? 'Correct!' : 'Incorrect'}
          </FeedbackText>
          <NextButton type="button" onClick={onNext}>
            Next
          </NextButton>
        </>
      )}

      <ProgressInfo>
        {currentIndex + 1} / {totalWords}
      </ProgressInfo>
    </QuizContainer>
  );
};
