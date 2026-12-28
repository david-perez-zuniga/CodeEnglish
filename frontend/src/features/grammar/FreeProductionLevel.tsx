import { useState } from 'react';
import { ListChecks } from 'lucide-react';
import { PrimaryButton } from '../learning/styles';
import type { GrammarTopic, SentenceKind } from './types';
import {
  countWords,
  KIND_LABELS,
  validateFreeProduction,
  type FreeProductionResult,
} from './validate';
import * as S from './styles';

const FIELDS: SentenceKind[] = ['positive', 'negative', 'interrogative'];

const PLACEHOLDERS: Record<SentenceKind, string> = {
  positive: 'Write an affirmative sentence using this structure...',
  negative: 'Write a negative sentence using this structure...',
  interrogative: 'Write a question using this structure (end with ?)...',
};

export interface FreeProductionLevelProps {
  topic: GrammarTopic;
  onComplete: () => void;
}

export const FreeProductionLevel = ({ topic, onComplete }: FreeProductionLevelProps) => {
  const rules = topic.freeProduction;
  const [values, setValues] = useState<Record<SentenceKind, string>>({
    positive: '',
    negative: '',
    interrogative: '',
  });
  const [result, setResult] = useState<FreeProductionResult | null>(null);

  const updateSentence = (kind: SentenceKind, value: string) => {
    setValues((prev) => ({ ...prev, [kind]: value }));
    setResult(null);
  };

  const handleCheck = () => {
    const next = validateFreeProduction(rules, values);
    setResult(next);
    if (next.ok) {
      onComplete();
    }
  };

  const errorsFor = (kind: SentenceKind): string[] =>
    result?.sentences.find((sentence) => sentence.kind === kind)?.errors ?? [];

  return (
    <S.LevelPanel>
      <S.LevelHeader>
        <S.LevelTitle>Free production</S.LevelTitle>
        <S.LevelInstruction>
          Write 3 original sentences applying “{topic.title}”: one positive, one negative and one
          interrogative. Each sentence needs at least {rules.minWords} words, must include the
          structure markers of the topic and the three must be different (no robotic variations
          of the same pattern).
        </S.LevelInstruction>
      </S.LevelHeader>

      <S.RulesHintBox>
        <span>
          <strong>Minimum length:</strong> {rules.minWords} words per sentence.
        </span>
        {FIELDS.map((kind) => (
          <span key={kind}>
            <strong>{KIND_LABELS[kind]}:</strong>{' '}
            {rules[kind]
              .map((rule) => rule.message.charAt(0).toUpperCase() + rule.message.slice(1))
              .join(' ')}
          </span>
        ))}
      </S.RulesHintBox>

      {FIELDS.map((kind) => {
        const words = countWords(values[kind]);
        const errors = errorsFor(kind);
        return (
          <S.SentenceField key={kind}>
            <S.SentenceFieldHeader>
              <S.SentenceLabel>{KIND_LABELS[kind]} sentence</S.SentenceLabel>
              <S.WordCounter $ok={words >= rules.minWords}>
                {words} / {rules.minWords} words
              </S.WordCounter>
            </S.SentenceFieldHeader>
            <S.TranslationInput
              value={values[kind]}
              onChange={(event) => updateSentence(kind, event.target.value)}
              placeholder={PLACEHOLDERS[kind]}
              aria-label={`${KIND_LABELS[kind]} sentence`}
            />
            {errors.length > 0 && (
              <S.SentenceFeedbackList role="alert">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </S.SentenceFeedbackList>
            )}
          </S.SentenceField>
        );
      })}

      {result && !result.ok && (
        <S.FeedbackError role="alert">
          Fix the items marked above before completing this topic.
        </S.FeedbackError>
      )}

      <S.ActionsRow>
        <PrimaryButton type="button" onClick={handleCheck}>
          <ListChecks size={18} />
          Check my sentences
        </PrimaryButton>
      </S.ActionsRow>
    </S.LevelPanel>
  );
};
