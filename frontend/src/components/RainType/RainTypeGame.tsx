import { useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Heart, Trophy } from 'lucide-react';
import { DIFFICULTY_LABELS, MODULE_LABELS } from './constants';
import { useRainTypeGame } from './useRainTypeGame';
import {
  AnswerInput,
  BackButton,
  Badge,
  Badges,
  Baseline,
  CenterMessage,
  FallingWord,
  FinalScore,
  GameHeader,
  GameShell,
  HeaderInfo,
  HighScoreLine,
  HighScorePill,
  HudBar,
  HudBlock,
  HudLabel,
  HudValue,
  InputBar,
  InputHint,
  LivesRow,
  Overlay,
  OverlayActions,
  OverlayCard,
  OverlayText,
  OverlayTitle,
  PlayArea,
  PrimaryButton,
  SecondaryButton,
  Stat,
  StatsRow,
  Title,
} from './styles';
import type { RainTypeDifficulty, RainTypeModule } from './types';

export interface RainTypeGameProps {
  module: RainTypeModule;
  difficulty: RainTypeDifficulty;
  onExit: () => void;
}

export const RainTypeGame = ({ module, difficulty, onExit }: RainTypeGameProps) => {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 768px)').matches,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(max-width: 768px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  // Ajusta la altura del juego al viewport visible (visualViewport), para que
  // al abrir el teclado en móvil se comprima el área de juego y sigan visibles
  // el header, el HUD y el campo de texto.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const viewport = window.visualViewport;
    const updateViewportHeight = () => {
      const height = viewport ? viewport.height : window.innerHeight;
      if (height > 0) {
        document.documentElement.style.setProperty('--rain-vh', `${Math.round(height)}px`);
      }
    };
    updateViewportHeight();
    viewport?.addEventListener('resize', updateViewportHeight);
    viewport?.addEventListener('scroll', updateViewportHeight);
    window.addEventListener('resize', updateViewportHeight);
    window.addEventListener('orientationchange', updateViewportHeight);
    return () => {
      viewport?.removeEventListener('resize', updateViewportHeight);
      viewport?.removeEventListener('scroll', updateViewportHeight);
      window.removeEventListener('resize', updateViewportHeight);
      window.removeEventListener('orientationchange', updateViewportHeight);
      document.documentElement.style.removeProperty('--rain-vh');
    };
  }, []);

  const {
    status,
    words,
    hud,
    highScore,
    typed,
    lockedWordId,
    inputError,
    inputRef,
    setTyped,
    submitAnswer,
    restart,
    focusInput,
    registerWordElement,
  } = useRainTypeGame(module, difficulty);

  const isPlaying = status === 'playing';
  const isEnded = status === 'gameover' || status === 'cleared';
  const resolvedCount = hud.correct + hud.failed;

  return (
    <GameShell>
      <GameHeader>
        <BackButton type="button" onClick={onExit} aria-label="Back to Games">
          <ArrowLeft size={16} />
          <span className="back-full">Back to Games</span>
          <span className="back-short">Back</span>
        </BackButton>

        <HeaderInfo>
          <Title>
            <Gamepad2 size={22} />
            Rain Type
          </Title>
          <Badges>
            <Badge>{MODULE_LABELS[module]}</Badge>
            <Badge $accent>{DIFFICULTY_LABELS[difficulty]}</Badge>
          </Badges>
        </HeaderInfo>

        <HighScorePill>
          <Trophy size={16} />
          Best {highScore}
        </HighScorePill>
      </GameHeader>

      <HudBar>
        <HudBlock>
          <HudLabel>Score</HudLabel>
          <HudValue>{hud.score}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Combo</HudLabel>
          <HudValue $accent>x{Math.max(1, hud.combo)}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Lives</HudLabel>
          <LivesRow>
            {[0, 1, 2].map((slot) => (
              <Heart
                key={slot}
                size={18}
                color={slot < hud.lives ? '#f43f5e' : 'rgba(255, 255, 255, 0.2)'}
                fill={slot < hud.lives ? '#f43f5e' : 'transparent'}
              />
            ))}
          </LivesRow>
        </HudBlock>
        <HudBlock>
          <HudLabel>Progress</HudLabel>
          <HudValue>
            {resolvedCount}/{hud.total || 15}
          </HudValue>
        </HudBlock>
      </HudBar>

      <PlayArea onPointerDown={focusInput}>
        <Baseline />

        {words.map((word) => (
          <FallingWord
            key={word.instanceId}
            ref={(element) => {
              registerWordElement(word.instanceId, element);
            }}
            $x={word.x}
            $y={word.y}
            $destroyed={word.destroyed}
            $locked={lockedWordId === word.instanceId}
          >
            {word.spanish}
          </FallingWord>
        ))}

        {status === 'loading' && (
          <CenterMessage>Loading your 15-word queue...</CenterMessage>
        )}

        {status === 'error' && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>Could not load the round</OverlayTitle>
              <OverlayText>Check your connection and try again.</OverlayText>
              <OverlayActions>
                <PrimaryButton type="button" onClick={restart}>
                  Try Again
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onExit}>
                  Back to Games
                </SecondaryButton>
              </OverlayActions>
            </OverlayCard>
          </Overlay>
        )}

        {isEnded && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>
                {status === 'gameover' ? 'Game Over' : 'Wave Cleared'}
              </OverlayTitle>
              <FinalScore>{hud.score}</FinalScore>
              <HighScoreLine>High Score: {highScore}</HighScoreLine>
              <StatsRow>
                <Stat $tone="correct">
                  <span>Correct</span>
                  <strong>{hud.correct}</strong>
                </Stat>
                <Stat $tone="failed">
                  <span>Failed</span>
                  <strong>{hud.failed}</strong>
                </Stat>
              </StatsRow>
              <OverlayActions>
                <PrimaryButton type="button" onClick={restart}>
                  Play Again (Next 15)
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onExit}>
                  Back to Games
                </SecondaryButton>
              </OverlayActions>
            </OverlayCard>
          </Overlay>
        )}
      </PlayArea>

      <InputBar>
        <AnswerInput
          ref={inputRef}
          type="text"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              submitAnswer();
            }
          }}
          placeholder={
            isMobile
              ? 'Type the English word...'
              : 'Type the English translation and press Enter...'
          }
          $error={inputError}
          disabled={!isPlaying}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <InputHint>Type the English meaning · Enter to destroy</InputHint>
      </InputBar>
    </GameShell>
  );
};
