import { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '../../hooks/useSpeech';
import { PrimaryButton, SecondaryButton } from '../learning/styles';
import type { GrammarTopic } from './types';
import * as S from './styles';

const shuffleTokens = (tokens: string[]): string[] => {
  const copy = [...tokens];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapWith = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapWith]] = [copy[swapWith], copy[index]];
  }
  return copy;
};

const normalizeSentence = (value: string): string =>
  value.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

interface GuidedPracticeProps {
  sentence: string;
  translation: string;
  onSolved: () => void;
}

const GuidedPractice = ({ sentence, translation, onSolved }: GuidedPracticeProps) => {
  const shuffled = useMemo(
    () => shuffleTokens(sentence.split(/\s+/).filter(Boolean)),
    [sentence],
  );
  const [placedIds, setPlacedIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const placedChips = placedIds.map((id) => ({ id, token: shuffled[id] }));
  const bankChips = shuffled
    .map((token, index) => ({ id: index, token }))
    .filter((chip) => !placedIds.includes(chip.id));
  const isSolved = feedback?.ok === true;

  const placeChip = (id: number) => {
    if (isSolved) return;
    setPlacedIds((prev) => [...prev, id]);
    setFeedback(null);
  };

  const removeChip = (id: number) => {
    if (isSolved) return;
    setPlacedIds((prev) => prev.filter((placed) => placed !== id));
    setFeedback(null);
  };

  const clearAnswer = () => {
    if (isSolved) return;
    setPlacedIds([]);
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (placedIds.length !== shuffled.length) {
      setFeedback({ ok: false, message: 'Use all the words before checking the sentence.' });
      return;
    }
    const built = placedIds.map((id) => shuffled[id]).join(' ');
    if (normalizeSentence(built) === normalizeSentence(sentence)) {
      setFeedback({ ok: true, message: 'Correct! The sentence matches the pattern exactly.' });
      onSolved();
      return;
    }
    setFeedback({
      ok: false,
      message: 'Not yet. Check the word order and the punctuation, then try again.',
    });
  };

  return (
    <S.PracticeBox>
      <S.PracticeTitle>Guided practice</S.PracticeTitle>
      <S.PracticePrompt>
        Build the example sentence exactly: “{translation}”
      </S.PracticePrompt>

      <S.AnswerArea aria-label="Your sentence">
        {placedChips.length === 0 ? (
          <S.AnswerPlaceholder>Tap the words below in order to build the sentence.</S.AnswerPlaceholder>
        ) : (
          placedChips.map((chip) => (
            <S.WordChip
              key={`placed-${chip.id}`}
              type="button"
              $placed
              disabled={isSolved}
              onClick={() => removeChip(chip.id)}
            >
              {chip.token}
            </S.WordChip>
          ))
        )}
      </S.AnswerArea>

      <S.WordBank>
        {bankChips.map((chip) => (
          <S.WordChip
            key={`bank-${chip.id}`}
            type="button"
            disabled={isSolved}
            onClick={() => placeChip(chip.id)}
          >
            {chip.token}
          </S.WordChip>
        ))}
      </S.WordBank>

      {feedback && !feedback.ok && (
        <S.FeedbackError role="alert">{feedback.message}</S.FeedbackError>
      )}
      {feedback?.ok && (
        <S.FeedbackSuccess role="status">
          <CheckCircle2 size={18} />
          {feedback.message}
        </S.FeedbackSuccess>
      )}

      {!isSolved && (
        <S.ActionsRow>
          <PrimaryButton
            type="button"
            onClick={checkAnswer}
            disabled={placedIds.length !== shuffled.length}
          >
            Check sentence
          </PrimaryButton>
          <SecondaryButton
            type="button"
            onClick={clearAnswer}
            disabled={placedIds.length === 0}
          >
            Clear
          </SecondaryButton>
        </S.ActionsRow>
      )}
    </S.PracticeBox>
  );
};

export interface SyntaxCardsLevelProps {
  topic: GrammarTopic;
  reviewMode?: boolean;
  onComplete: () => void;
}

export const SyntaxCardsLevel = ({
  topic,
  reviewMode = false,
  onComplete,
}: SyntaxCardsLevelProps) => {
  const { speak, isSpeaking, supported } = useSpeech();
  const [unlockedIndex, setUnlockedIndex] = useState(
    reviewMode ? topic.cards.length - 1 : 0,
  );
  const [solvedCards, setSolvedCards] = useState<Set<number>>(() =>
    reviewMode ? new Set(topic.cards.map((_, index) => index)) : new Set<number>(),
  );

  const handleSolved = (index: number) => {
    setSolvedCards((prev) => new Set(prev).add(index));
    if (index >= topic.cards.length - 1) {
      onComplete();
      return;
    }
    setUnlockedIndex((prev) => Math.max(prev, index + 1));
  };

  return (
    <S.LevelPanel>
      <S.LevelHeader>
        <S.LevelTitle>Syntax cards</S.LevelTitle>
        <S.LevelInstruction>
          Study the positive, negative and interrogative patterns. Build the guided example
          sentence exactly to unlock the next card.
        </S.LevelInstruction>
        {!supported && (
          <S.AudioHint>
            Pronunciation needs a secure connection (HTTPS or localhost).
          </S.AudioHint>
        )}
      </S.LevelHeader>

      {topic.cards.map((card, index) => {
        const isLocked = !reviewMode && index > unlockedIndex;
        if (isLocked) {
          return (
            <S.LockedCard key={card.kind}>
              <Lock size={18} />
              <span>
                Complete the guided practice of the previous card to unlock the{' '}
                {card.label} card.
              </span>
            </S.LockedCard>
          );
        }

        const isSolved = solvedCards.has(index);
        const primaryExample = card.examples[0];

        return (
          <S.SyntaxCard key={card.kind}>
            <S.SyntaxCardHeader>
              <S.KindBadge $kind={card.kind}>{card.label}</S.KindBadge>
            </S.SyntaxCardHeader>

            <S.SyntaxRow>
              <S.SyntaxLabel>Use</S.SyntaxLabel>
              <S.SyntaxText>{card.usage}</S.SyntaxText>
            </S.SyntaxRow>

            <S.SyntaxRow>
              <S.SyntaxLabel>Key rule</S.SyntaxLabel>
              <S.SyntaxText>{card.keyRule}</S.SyntaxText>
            </S.SyntaxRow>

            <S.SyntaxRow>
              <S.SyntaxLabel>Formula</S.SyntaxLabel>
              <S.FormulaBox>{card.formula}</S.FormulaBox>
            </S.SyntaxRow>

            <S.SyntaxRow>
              <S.SyntaxLabel>Examples</S.SyntaxLabel>
              <S.ExampleList>
                {card.examples.map((example) => (
                  <S.ExampleRow key={example.en}>
                    <S.ExampleTextWrap>
                      <S.ExampleEn>{example.en}</S.ExampleEn>
                      <S.ExampleEs>{example.es}</S.ExampleEs>
                    </S.ExampleTextWrap>
                    <S.AudioIconButton
                      type="button"
                      onClick={() => speak(example.en)}
                      disabled={!supported}
                      aria-label={`Play audio: ${example.en}`}
                      title={
                        supported
                          ? 'Play pronunciation'
                          : 'Pronunciation needs a secure connection (HTTPS or localhost)'
                      }
                    >
                      {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </S.AudioIconButton>
                  </S.ExampleRow>
                ))}
              </S.ExampleList>
            </S.SyntaxRow>

            {reviewMode || isSolved ? (
              <S.FeedbackSuccess role="status">
                <CheckCircle2 size={18} />
                Guided practice complete.
              </S.FeedbackSuccess>
            ) : (
              primaryExample && (
                <GuidedPractice
                  key={`${card.kind}-${primaryExample.en}`}
                  sentence={primaryExample.en}
                  translation={primaryExample.es}
                  onSolved={() => handleSolved(index)}
                />
              )
            )}
          </S.SyntaxCard>
        );
      })}
    </S.LevelPanel>
  );
};
