import { Shield, Skull, Swords, Trophy } from 'lucide-react';
import {
  BOSS_FIGHT_MODULE_LABELS,
  BOSS_NAME,
  PHASE_LABELS,
  PHASE_PROMPTS,
} from './constants';
import { useBossFightGame } from './useBossFightGame';
import {
  AnswerInput,
  BackButton,
  Badge,
  Badges,
  BossBarFill,
  BossBarTrack,
  BossHitFlash,
  BossHpText,
  BossName,
  BossNameRow,
  BossPanel,
  CenterMessage,
  CriticalBurst,
  DamageFloat,
  ErrorCard,
  FailedForm,
  FailedHeading,
  FailedItem,
  FailedList,
  FailedSection,
  FlawlessBadge,
  GameHeader,
  GameShell,
  HeaderInfo,
  HeartsRow,
  HighScorePill,
  InputBar,
  InputHint,
  Overlay,
  OverlayActions,
  OverlayCard,
  OverlayText,
  OverlayTitle,
  PhaseChip,
  PhaseChips,
  PlayerBar,
  PlayerLabel,
  PlayerStat,
  PlayerValue,
  PrimaryButton,
  PromptContext,
  PromptInstruction,
  PromptMeaning,
  PromptPanel,
  RevealBox,
  SecondaryButton,
  Stage,
  Stat,
  StatsRow,
  Title,
} from './styles';
import type { BossFightModule, BossFightVerbType } from './types';

export interface BossFightGameProps {
  module?: BossFightModule;
  verbType?: BossFightVerbType;
  onExit: () => void;
}

export const BossFightGame = ({
  module = 'verbs',
  verbType = 'irregular',
  onExit,
}: BossFightGameProps) => {
  const {
    status,
    currentVerb,
    phase,
    totalPhases,
    bossHp,
    lives,
    combo,
    score,
    highScore,
    defeatedCount,
    failedVerbs,
    typed,
    revealAnswer,
    isShaking,
    hitToken,
    criticalToken,
    inputRef,
    setTyped,
    submitAnswer,
    restart,
    focusInput,
  } = useBossFightGame(module, verbType);

  const isPlaying = status === 'playing';
  const isEnded = status === 'victory' || status === 'defeat';
  const showArena = (isPlaying || isEnded) && currentVerb !== null;
  const damagePerHit = totalPhases > 0 ? 100 / totalPhases : 0;

  const placeholder = !isPlaying
    ? '...'
    : revealAnswer !== null
      ? 'Counterattack incoming...'
      : phase === 0
        ? 'Type the base form...'
        : phase === 1
          ? 'Type the simple past...'
          : 'Type the past participle...';

  return (
    <GameShell>
      <GameHeader>
        <BackButton type="button" onClick={onExit}>
          Back to Games
        </BackButton>

        <HeaderInfo>
          <Title>
            <Swords size={22} />
            Boss Fight
          </Title>
          <Badges>
            <Badge>{BOSS_FIGHT_MODULE_LABELS[module]}</Badge>
            <Badge $accent>Verb Boss</Badge>
          </Badges>
        </HeaderInfo>

        <HighScorePill>
          <Trophy size={16} />
          Best {highScore}
        </HighScorePill>
      </GameHeader>

      <Stage $shaking={isShaking}>
        {status === 'loading' && (
          <CenterMessage>Summoning the {BOSS_NAME}...</CenterMessage>
        )}

        {status === 'error' && (
          <ErrorCard>
            <OverlayTitle>Could not summon the boss</OverlayTitle>
            <OverlayText>Check your connection and try again.</OverlayText>
            <OverlayActions>
              <PrimaryButton type="button" onClick={restart}>
                Try Again
              </PrimaryButton>
              <SecondaryButton type="button" onClick={onExit}>
                Back to Games
              </SecondaryButton>
            </OverlayActions>
          </ErrorCard>
        )}

        {showArena && currentVerb && (
          <>
            <BossPanel>
              <BossNameRow>
                <BossName>
                  <Skull size={22} />
                  {BOSS_NAME}
                </BossName>
                <BossHpText>{Math.round(bossHp)}% HP</BossHpText>
              </BossNameRow>
              <BossBarTrack>
                <BossBarFill $hp={bossHp} />
                {hitToken > 0 && <BossHitFlash key={`flash-${hitToken}`} />}
                {hitToken > 0 && (
                  <DamageFloat key={`damage-${hitToken}`}>
                    -{damagePerHit.toFixed(1)}%
                  </DamageFloat>
                )}
              </BossBarTrack>
            </BossPanel>

            <PlayerBar>
              <PlayerStat>
                <PlayerLabel>Shield</PlayerLabel>
                <HeartsRow>
                  {[0, 1, 2].map((slot) => (
                    <Shield
                      key={slot}
                      size={20}
                      color={slot < lives ? '#f472b6' : 'rgba(255, 255, 255, 0.18)'}
                      fill={slot < lives ? 'rgba(244, 114, 182, 0.35)' : 'transparent'}
                    />
                  ))}
                </HeartsRow>
              </PlayerStat>
              <PlayerStat>
                <PlayerLabel>Combo</PlayerLabel>
                <PlayerValue $accent>x{Math.max(1, combo)}</PlayerValue>
              </PlayerStat>
              <PlayerStat>
                <PlayerLabel>Score</PlayerLabel>
                <PlayerValue>{score}</PlayerValue>
              </PlayerStat>
            </PlayerBar>

            <PromptPanel onPointerDown={focusInput}>
              <PhaseChips>
                {PHASE_LABELS.map((label, index) => (
                  <PhaseChip key={label} $active={index === phase}>
                    {label}
                  </PhaseChip>
                ))}
              </PhaseChips>

              <PromptMeaning>{currentVerb.meaning}</PromptMeaning>
              <PromptInstruction>{PHASE_PROMPTS[phase]}</PromptInstruction>
              {phase > 0 && (
                <PromptContext>Base form: {currentVerb.word}</PromptContext>
              )}

              {revealAnswer !== null && (
                <RevealBox>
                  <span>Correct answer</span>
                  <strong>{revealAnswer}</strong>
                </RevealBox>
              )}

              {criticalToken > 0 && (
                <CriticalBurst key={`critical-${criticalToken}`}>
                  CRITICAL HIT!
                </CriticalBurst>
              )}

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
                    } else if (event.key === 'Tab') {
                      event.preventDefault();
                      focusInput();
                    }
                  }}
                  placeholder={placeholder}
                  disabled={!isPlaying || revealAnswer !== null}
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                <InputHint>Enter to strike · Tab keeps focus on the input</InputHint>
              </InputBar>
            </PromptPanel>
          </>
        )}

        {status === 'victory' && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>VICTORY</OverlayTitle>
              {lives === 3 && <FlawlessBadge>FLAWLESS</FlawlessBadge>}
              <StatsRow $columns={3}>
                <Stat $tone="good">
                  <span>Score</span>
                  <strong>{score}</strong>
                </Stat>
                <Stat>
                  <span>High Score</span>
                  <strong>{highScore}</strong>
                </Stat>
                <Stat>
                  <span>Verbs Defeated</span>
                  <strong>{defeatedCount}</strong>
                </Stat>
              </StatsRow>
              <OverlayActions>
                <PrimaryButton type="button" onClick={restart}>
                  Next Boss (New Verbs)
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onExit}>
                  Back to Games
                </SecondaryButton>
              </OverlayActions>
            </OverlayCard>
          </Overlay>
        )}

        {status === 'defeat' && (
          <Overlay>
            <OverlayCard>
              <OverlayTitle>DEFEAT</OverlayTitle>
              <StatsRow $columns={1}>
                <Stat $tone="bad">
                  <span>Boss HP Remaining</span>
                  <strong>{Math.round(bossHp)}%</strong>
                </Stat>
              </StatsRow>

              {failedVerbs.length > 0 && (
                <FailedSection>
                  <FailedHeading>Failed Verbs</FailedHeading>
                  <FailedList>
                    {failedVerbs.map((verb) => (
                      <FailedItem key={verb.id}>
                        <FailedForm>
                          <em>Base</em>
                          <strong>{verb.word}</strong>
                        </FailedForm>
                        <FailedForm>
                          <em>Simple Past</em>
                          <strong>{verb.simplePast}</strong>
                        </FailedForm>
                        <FailedForm>
                          <em>Participle</em>
                          <strong>{verb.pastPart}</strong>
                        </FailedForm>
                      </FailedItem>
                    ))}
                  </FailedList>
                </FailedSection>
              )}

              <OverlayActions>
                <PrimaryButton type="button" onClick={restart}>
                  Retry
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onExit}>
                  Back to Games
                </SecondaryButton>
              </OverlayActions>
            </OverlayCard>
          </Overlay>
        )}

      </Stage>
    </GameShell>
  );
};
