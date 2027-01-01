import { useCallback, useEffect, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  BackgroundGlow,
  BackButton,
  Container,
  HeaderTitle,
  MainContent,
  PhaseBadge,
  ProgressInfo,
  SelectionSubtitle,
  SelectionTitle,
  Spacer,
} from '../../components/StudyShared';
import { useSpeech } from '../../hooks/useSpeech';
import type { LearningModuleName, LearningWord } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import { SESSION_SIZE } from './roadmapConfig';
import {
  AudioButton,
  MeaningText,
  PreviewCard,
  PreviewControls,
  PrimaryButton,
  PreviewTopBar,
  SecondaryButton,
  StateMessage,
  VerbForm,
  VerbForms,
  WordTitle,
} from './styles';

const audioPulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.55); }
  70% { box-shadow: 0 0 0 12px rgba(168, 85, 247, 0); }
  100% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0); }
`;

const UnsupportedHint = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.82rem;
  color: #fbbf24;
  text-align: center;
`;

const StyledAudioButton = styled(AudioButton)<{ $speaking: boolean }>`
  ${({ $speaking }) =>
    $speaking &&
    css`
      animation: ${audioPulse} 1.2s ease-out infinite;
      color: #f0abfc;
    `}

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:disabled:hover {
    transform: none;
  }
`;

export interface StudyPreviewProps {
  module: LearningModuleName;
  verbType?: 'regular' | 'irregular';
  stepTitle: string;
  initialWords: LearningWord[] | null;
  onSessionLoaded: (words: LearningWord[]) => void;
  onBack: () => void;
  onReady: () => void;
}

export const StudyPreview = ({
  module,
  verbType,
  stepTitle,
  initialWords,
  onSessionLoaded,
  onBack,
  onReady,
}: StudyPreviewProps) => {
  const [words, setWords] = useState<LearningWord[]>(initialWords ?? []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(initialWords === null);
  const [error, setError] = useState<string | null>(null);
  const { speak, cancel, isSpeaking, supported } = useSpeech();

  const loadSession = useCallback(async () => {
    try {
      const response = await authorizedFetch(API.learning.session(module, SESSION_SIZE, verbType));
      if (!response.ok) {
        throw new Error(`Session request failed with status ${response.status}`);
      }
      const data: LearningWord[] = await response.json();
      setWords(data);
      setError(data.length === 0 ? 'No words available for this session.' : null);
      onSessionLoaded(data);
    } catch (fetchError) {
      console.error(`Error fetching ${module} session:`, fetchError);
      setWords([]);
      setError('Unable to load the study cards right now.');
    } finally {
      setLoading(false);
    }
  }, [module, verbType, onSessionLoaded]);

  useEffect(() => {
    if (initialWords !== null) return;
    const run = async () => {
      await loadSession();
    };
    void run();
  }, [initialWords, loadSession]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    void loadSession();
  };

  const current = words[currentIndex] ?? words[0];
  const isLast = currentIndex >= words.length - 1;
  const extra = current?.extra ?? {};
  const simplePast = extra.simple_past;
  const pastPart = extra.past_part;
  const present = extra.present;
  const presentPart = extra.present_part;
  const isVerbModule = module === 'verbs';
  const isIrregularVerb = isVerbModule
    ? verbType === 'irregular' || (verbType === undefined && (presentPart ?? '').trim() !== '')
    : false;

  return (
    <Container>
      <BackgroundGlow />

      <PreviewTopBar>
        <BackButton type="button" onClick={onBack}>
          <ArrowLeft size={18} />
          Roadmap
        </BackButton>
        <HeaderTitle>
          <Volume2 size={20} />
          <span>{stepTitle}</span>
        </HeaderTitle>
        <Spacer />
      </PreviewTopBar>

      <MainContent>
        <SelectionTitle>Study Preview</SelectionTitle>
        <SelectionSubtitle>
          No pressure here: read each word, listen to it and move at your own pace.
        </SelectionSubtitle>

        {loading ? (
          <StateMessage>Loading study cards...</StateMessage>
        ) : error && words.length === 0 ? (
          <>
            <StateMessage>{error}</StateMessage>
            <SecondaryButton type="button" onClick={handleRetry}>
              <RotateCcw size={18} />
              Try Again
            </SecondaryButton>
          </>
        ) : !current ? (
          <StateMessage>No words available for this session.</StateMessage>
        ) : (
          <>
            <PhaseBadge>
              <Volume2 size={14} />
              Study Preview · Stage A
            </PhaseBadge>

            <PreviewCard>
              <StyledAudioButton
                type="button"
                onClick={() => {
                  if (isSpeaking) {
                    cancel();
                    return;
                  }
                  speak(current.word);
                }}
                disabled={!supported}
                $speaking={isSpeaking}
                aria-pressed={isSpeaking}
                aria-label={
                  !supported
                    ? 'Audio playback is not available in this browser'
                    : isSpeaking
                      ? 'Stop pronunciation'
                      : 'Play pronunciation'
                }
                title={
                  !supported
                    ? 'Audio playback is not available in this browser'
                    : isSpeaking
                      ? 'Stop pronunciation'
                      : 'Play pronunciation'
                }
              >
                {isSpeaking ? <VolumeX size={22} /> : <Volume2 size={22} />}
              </StyledAudioButton>

              <WordTitle>{current.word}</WordTitle>
              <MeaningText>{current.meaning}</MeaningText>

              {!supported && (
                <UnsupportedHint>
                  Audio playback is not available in this browser.
                </UnsupportedHint>
              )}

              {isIrregularVerb ? (
                <VerbForms>
                  <VerbForm>
                    <span>Simple Form</span>
                    <strong>{current.word}</strong>
                  </VerbForm>
                  {present && (
                    <VerbForm>
                      <span>Present</span>
                      <strong>{present}</strong>
                    </VerbForm>
                  )}
                  {simplePast && (
                    <VerbForm>
                      <span>Simple Past</span>
                      <strong>{simplePast}</strong>
                    </VerbForm>
                  )}
                  {presentPart && (
                    <VerbForm>
                      <span>Present Participle (-ing)</span>
                      <strong>{presentPart}</strong>
                    </VerbForm>
                  )}
                  {pastPart && (
                    <VerbForm>
                      <span>Past Participle</span>
                      <strong>{pastPart}</strong>
                    </VerbForm>
                  )}
                </VerbForms>
              ) : (
                (simplePast || pastPart) && (
                  <VerbForms>
                    {simplePast && (
                      <VerbForm>
                        <span>Simple Past</span>
                        <strong>{simplePast}</strong>
                      </VerbForm>
                    )}
                    {pastPart && (
                      <VerbForm>
                        <span>Past Participle</span>
                        <strong>{pastPart}</strong>
                      </VerbForm>
                    )}
                  </VerbForms>
                )
              )}
            </PreviewCard>

            <ProgressInfo>
              {currentIndex + 1} / {words.length}
            </ProgressInfo>

            <PreviewControls>
              <SecondaryButton
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={18} />
                Previous
              </SecondaryButton>

              {isLast ? (
                <PrimaryButton type="button" onClick={onReady}>
                  Ready to Practice (Pass 80% to Unlock)
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.min(words.length - 1, prev + 1))}
                >
                  Next
                  <ChevronRight size={18} />
                </PrimaryButton>
              )}
            </PreviewControls>
          </>
        )}
      </MainContent>
    </Container>
  );
};
