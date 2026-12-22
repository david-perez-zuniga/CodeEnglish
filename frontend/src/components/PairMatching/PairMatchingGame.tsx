import { Layers, Sparkles } from 'lucide-react';
import { PAIR_MATCHING_MODULE_LABELS } from './constants';
import { formatPairMatchingTime } from './format';
import { usePairMatchingGame } from './usePairMatchingGame';
import {
  BackButton,
  Badge,
  Badges,
  Board,
  Card,
  CardHint,
  CardText,
  CenterMessage,
  FinalScore,
  GameHeader,
  GameShell,
  HeaderInfo,
  HighScoreLine,
  HudBar,
  HudBlock,
  HudLabel,
  HudValue,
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
import type { PairMatchingModule } from './types';

export interface PairMatchingGameProps {
  module: PairMatchingModule;
  onExit: () => void;
}

export const PairMatchingGame = ({ module, onExit }: PairMatchingGameProps) => {
  const {
    status,
    cards,
    selectedId,
    matchedIds,
    mismatchIds,
    score,
    combo,
    errors,
    elapsedMs,
    pairsMatched,
    totalPairs,
    bestScore,
    bestTime,
    selectCard,
    restart,
  } = usePairMatchingGame(module);

  const isPlaying = status === 'playing';

  return (
    <GameShell>
      <GameHeader>
        <BackButton type="button" onClick={onExit}>
          Back to Games
        </BackButton>

        <HeaderInfo>
          <Title>
            <Layers size={22} />
            Pair Matching
          </Title>
          <Badges>
            <Badge>{PAIR_MATCHING_MODULE_LABELS[module]}</Badge>
            <Badge $accent>Speed Match</Badge>
          </Badges>
        </HeaderInfo>
      </GameHeader>

      <HudBar>
        <HudBlock>
          <HudLabel>Score</HudLabel>
          <HudValue>{score}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Combo</HudLabel>
          <HudValue $accent>x{Math.max(1, combo)}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Time</HudLabel>
          <HudValue>{formatPairMatchingTime(elapsedMs)}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Pairs</HudLabel>
          <HudValue>
            {pairsMatched}/{totalPairs}
          </HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Best Score</HudLabel>
          <HudValue $good>{bestScore}</HudValue>
        </HudBlock>
        <HudBlock>
          <HudLabel>Best Time</HudLabel>
          <HudValue $good>
            {bestTime === null ? '—' : formatPairMatchingTime(bestTime)}
          </HudValue>
        </HudBlock>
      </HudBar>

      <PlayArea>
        {status === 'loading' && (
          <CenterMessage>Loading your 8-pair board...</CenterMessage>
        )}

        {status === 'error' && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>Could not load the board</OverlayTitle>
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

        {cards.length > 0 && (
          <Board>
            {cards.map((card) => {
              const isMatched = matchedIds.includes(card.id);
              const isMismatch = mismatchIds.includes(card.id);
              return (
                <Card
                  key={card.id}
                  type="button"
                  $selected={selectedId === card.id}
                  $matched={isMatched}
                  $mismatch={isMismatch}
                  $meaning={card.side === 'meaning'}
                  disabled={isMatched || isMismatch || !isPlaying}
                  onClick={() => selectCard(card.id)}
                >
                  <CardText>{card.text}</CardText>
                  {card.hint && <CardHint>{card.hint}</CardHint>}
                </Card>
              );
            })}
          </Board>
        )}

        {status === 'cleared' && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>
                <Sparkles size={20} />
                Board Cleared
              </OverlayTitle>
              <FinalScore>{score}</FinalScore>
              <HighScoreLine>Best Score: {bestScore}</HighScoreLine>
              <StatsRow>
                <Stat>
                  <span>Time</span>
                  <strong>{formatPairMatchingTime(elapsedMs)}</strong>
                </Stat>
                <Stat $tone="bad">
                  <span>Errors</span>
                  <strong>{errors}</strong>
                </Stat>
              </StatsRow>
              <OverlayActions>
                <PrimaryButton type="button" onClick={restart}>
                  Next 8 Pairs
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onExit}>
                  Back to Games
                </SecondaryButton>
              </OverlayActions>
            </OverlayCard>
          </Overlay>
        )}
      </PlayArea>
    </GameShell>
  );
};
