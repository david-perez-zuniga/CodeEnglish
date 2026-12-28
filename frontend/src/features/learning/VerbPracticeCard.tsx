import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { LearningWord } from '../../types/learning';
import { PrimaryButton } from './styles';
import { buildVerbFields, isVerbFormCorrect, type VerbFieldKey } from './verbForms';
import {
  VerbActions,
  VerbCard,
  VerbCardHeader,
  VerbCorrectAnswer,
  VerbFeedback,
  VerbField,
  VerbFieldLabel,
  VerbFields,
  VerbHint,
  VerbInput,
  VerbProgressLabel,
  VerbPrompt,
  VerbPromptLabel,
  VerbTypeBadge,
} from './styles';

type FieldStatus = 'idle' | 'correct' | 'wrong';

export interface VerbPracticeCardProps {
  word: LearningWord;
  verbType?: 'regular' | 'irregular';
  index: number;
  total: number;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
}

export const VerbPracticeCard = ({
  word,
  verbType,
  index,
  total,
  onAnswer,
  onNext,
}: VerbPracticeCardProps) => {
  const fields = useMemo(() => buildVerbFields(word, verbType), [word, verbType]);
  const [values, setValues] = useState<Record<VerbFieldKey, string>>({
    base_form: '',
    simple_past: '',
    past_part: '',
    present_part: '',
  });
  const [evaluated, setEvaluated] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const isIrregular =
    verbType === 'irregular' || fields.some((field) => field.key === 'present_part');

  const isCorrectField = (key: VerbFieldKey, expected: string): boolean =>
    isVerbFormCorrect(values[key] ?? '', expected);

  const allCorrect = fields.every((field) => isCorrectField(field.key, field.expected));

  const statusFor = (key: VerbFieldKey, expected: string): FieldStatus => {
    if (!evaluated) return 'idle';
    return isCorrectField(key, expected) ? 'correct' : 'wrong';
  };

  const evaluate = () => {
    if (evaluated) return;
    setEvaluated(true);
    onAnswer(fields.every((field) => isVerbFormCorrect(values[field.key] ?? '', field.expected)));
  };

  const handleKeyDown = (fieldIndex: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (evaluated) {
      onNext();
      return;
    }
    if (fieldIndex < fields.length - 1) {
      inputRefs.current[fieldIndex + 1]?.focus();
      return;
    }
    evaluate();
  };

  return (
    <VerbCard>
      <VerbCardHeader>
        <VerbTypeBadge $irregular={isIrregular}>
          {isIrregular ? 'Irregular verb' : 'Regular verb'}
        </VerbTypeBadge>
        <VerbProgressLabel>
          Verb {index + 1} / {total}
        </VerbProgressLabel>
      </VerbCardHeader>

      <VerbPromptLabel>Write the English forms for:</VerbPromptLabel>
      <VerbPrompt>{word.meaning}</VerbPrompt>
      <VerbHint>
        Press Enter to move to the next field; on the last field Enter checks the whole verb.
      </VerbHint>

      <VerbFields>
        {fields.map((field, fieldIndex) => {
          const status = statusFor(field.key, field.expected);
          const inputId = `verb-${word.id}-${field.key}`;
          return (
            <VerbField key={field.key}>
              <VerbFieldLabel htmlFor={inputId}>{field.label}</VerbFieldLabel>
              <VerbInput
                id={inputId}
                ref={(element) => {
                  inputRefs.current[fieldIndex] = element;
                }}
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                autoFocus={fieldIndex === 0}
                value={values[field.key] ?? ''}
                disabled={evaluated}
                $status={status}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.key]: event.target.value }))
                }
                onKeyDown={(event) => handleKeyDown(fieldIndex, event)}
                aria-label={field.label}
                aria-invalid={status === 'wrong'}
              />
              {status === 'wrong' && (
                <VerbCorrectAnswer>Correct: {field.expected}</VerbCorrectAnswer>
              )}
            </VerbField>
          );
        })}
      </VerbFields>

      {evaluated && (
        <VerbFeedback $tone={allCorrect ? 'correct' : 'wrong'} role={allCorrect ? 'status' : 'alert'}>
          {allCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>
            {allCorrect
              ? 'All forms are correct!'
              : 'Not quite. Review the correct forms below each field before moving on.'}
          </span>
        </VerbFeedback>
      )}

      <VerbActions>
        {!evaluated ? (
          <PrimaryButton type="button" onClick={evaluate}>
            Check verb
          </PrimaryButton>
        ) : (
          <PrimaryButton type="button" onClick={onNext}>
            {index >= total - 1 ? 'Finish practice' : 'Next verb'}
            <ArrowRight size={16} />
          </PrimaryButton>
        )}
      </VerbActions>
    </VerbCard>
  );
};
