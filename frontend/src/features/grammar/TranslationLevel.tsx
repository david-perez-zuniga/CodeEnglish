import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../learning/styles';
import { removeAfterSuccess, rotateAfterFailure } from './queue';
import * as S from './styles';

export interface TranslationPromptItem {
  id: string;
  prompt: string;
  reference: string;
  validate: (input: string) => boolean;
}

export interface TranslationLevelProps {
  title: string;
  instruction: string;
  promptLabel: string;
  inputLabel: string;
  placeholder: string;
  showContractionHint?: boolean;
  items: TranslationPromptItem[];
  onComplete: () => void;
}

export const TranslationLevel = ({
  title,
  instruction,
  promptLabel,
  inputLabel,
  placeholder,
  showContractionHint = false,
  items,
  onComplete,
}: TranslationLevelProps) => {
  // Cola de oraciones pendientes: al fallar, la oración rota al final para que
  // la siguiente sea distinta y la fallada vuelva más adelante.
  const [queue, setQueue] = useState<number[]>(() => items.map((_, index) => index));
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState<{ correct: boolean } | null>(null);

  const currentIndex = queue[0];
  const item = currentIndex === undefined ? undefined : items[currentIndex];
  if (!item || currentIndex === undefined) return null;

  const mastered = items.length - queue.length;
  const hasAnotherSentence = queue.length > 1;
  const isLast = queue.length === 1;

  const handleSubmit = () => {
    if (submitted) return;
    const value = input.trim();
    if (value === '') return;
    setSubmitted({ correct: item.validate(value) });
  };

  const handleSuccessNext = () => {
    const remaining = removeAfterSuccess(queue);
    if (remaining.length === 0) {
      onComplete();
      return;
    }
    setQueue(remaining);
    setInput('');
    setSubmitted(null);
  };

  const handleFailureNext = () => {
    if (!hasAnotherSentence) {
      // No hay otra oración pendiente: se reintenta la misma.
      setSubmitted(null);
      return;
    }
    setQueue(rotateAfterFailure(queue));
    setInput('');
    setSubmitted(null);
  };

  return (
    <S.LevelPanel>
      <S.LevelHeader>
        <S.QuestionCounter>
          Correct {mastered} / {items.length}
        </S.QuestionCounter>
        <S.LevelTitle>{title}</S.LevelTitle>
        <S.LevelInstruction>{instruction}</S.LevelInstruction>
      </S.LevelHeader>

      <S.PromptBox>
        <S.PromptLabel>{promptLabel}</S.PromptLabel>
        <S.PromptSentence>{item.prompt}</S.PromptSentence>
      </S.PromptBox>

      <S.SentenceField>
        <S.SentenceLabel>{inputLabel}</S.SentenceLabel>
        <S.TranslationInput
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          disabled={submitted !== null}
          aria-label={inputLabel}
        />
        {showContractionHint && (
          <S.InputHint>
            Capitalization, extra spaces and equivalent contractions (don&apos;t / do not,
            isn&apos;t / is not, won&apos;t / will not) are accepted.
          </S.InputHint>
        )}
      </S.SentenceField>

      {submitted?.correct && (
        <S.FeedbackSuccess role="status">
          <CheckCircle2 size={18} />
          Correct!
        </S.FeedbackSuccess>
      )}
      {submitted && !submitted.correct && (
        <S.FeedbackError role="alert">
          <XCircle size={18} />
          {hasAnotherSentence
            ? 'Not quite. Check the reference answer below; the next sentence will be different.'
            : 'Not quite. Compare with the reference answer and try again.'}
        </S.FeedbackError>
      )}
      {submitted && (
        <S.ReferenceBox>
          <strong>Reference answer:</strong> {item.reference}
        </S.ReferenceBox>
      )}

      <S.ActionsRow>
        {!submitted && (
          <PrimaryButton type="button" onClick={handleSubmit} disabled={input.trim() === ''}>
            Check answer
          </PrimaryButton>
        )}
        {submitted && !submitted.correct && hasAnotherSentence && (
          <PrimaryButton type="button" onClick={handleFailureNext}>
            Next sentence
            <ArrowRight size={16} />
          </PrimaryButton>
        )}
        {submitted && !submitted.correct && !hasAnotherSentence && (
          <SecondaryButton type="button" onClick={() => setSubmitted(null)}>
            <RotateCcw size={16} />
            Try again
          </SecondaryButton>
        )}
        {submitted?.correct && (
          <PrimaryButton type="button" onClick={handleSuccessNext}>
            {isLast ? 'Complete level' : 'Next question'}
            <ArrowRight size={16} />
          </PrimaryButton>
        )}
      </S.ActionsRow>
    </S.LevelPanel>
  );
};
