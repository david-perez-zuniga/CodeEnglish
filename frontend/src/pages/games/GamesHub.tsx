import { useState } from 'react';
import { ArrowLeft, Gamepad2, Layers, Play, Swords, Timer, Trophy } from 'lucide-react';
import { BossFightGame } from '../../components/BossFight/BossFightGame';
import {
  BOSS_FIGHT_MODULE_LABELS,
  BOSS_FIGHT_VERB_TYPES,
  BOSS_FIGHT_VERB_TYPE_LABELS,
} from '../../components/BossFight/constants';
import type { BossFightVerbType } from '../../components/BossFight/types';
import { getHighScore as getBossFightHighScore } from '../../components/BossFight/storage';
import { PairMatchingGame } from '../../components/PairMatching/PairMatchingGame';
import {
  PAIR_MATCHING_MODULE_LABELS,
  PAIR_MATCHING_MODULES,
} from '../../components/PairMatching/constants';
import { formatPairMatchingTime } from '../../components/PairMatching/format';
import {
  getBestScore as getPairMatchingBestScore,
  getBestTime as getPairMatchingBestTime,
} from '../../components/PairMatching/storage';
import type { PairMatchingModule } from '../../components/PairMatching/types';
import { RainTypeGame } from '../../components/RainType/RainTypeGame';
import {
  DIFFICULTY_LABELS,
  MODULE_LABELS,
  RAIN_TYPE_DIFFICULTIES,
  RAIN_TYPE_MODULES,
} from '../../components/RainType/constants';
import { getHighScore } from '../../components/RainType/storage';
import type { RainTypeDifficulty, RainTypeModule } from '../../components/RainType/types';
import {
  CardCopy,
  CardTop,
  ChoiceButton,
  ChoiceRow,
  Content,
  DashboardLink,
  GameCard,
  GameDescription,
  GameGrid,
  GameIcon,
  GameTag,
  GameTitle,
  GameTitleRow,
  GamesPage,
  PageHeading,
  PageSubtitle,
  PageTitle,
  PlayButton,
  ScoreDivider,
  ScoreGroup,
  ScoreInfo,
  ScoreMeta,
  ScoreRow,
  ScoreValue,
  SetupBlock,
  SetupGrid,
  SetupLabel,
  TopBar,
} from './styles';

type GamesView = 'hub' | 'rainType' | 'pairMatching' | 'bossFight';

export const GamesHub = () => {
  const [view, setView] = useState<GamesView>('hub');
  const [module, setModule] = useState<RainTypeModule>('vocabulary');
  const [difficulty, setDifficulty] = useState<RainTypeDifficulty>('normal');
  const [highScore, setHighScore] = useState(() => getHighScore('vocabulary'));

  const [pairModule, setPairModule] = useState<PairMatchingModule>('synonyms');
  const [pairBestScore, setPairBestScore] = useState(() =>
    getPairMatchingBestScore('synonyms'),
  );
  const [pairBestTime, setPairBestTime] = useState<number | null>(() =>
    getPairMatchingBestTime('synonyms'),
  );

  const [bossHighScore, setBossHighScore] = useState(() => getBossFightHighScore('verbs'));
  const [bossVerbType, setBossVerbType] = useState<BossFightVerbType>('irregular');

  const handleModuleSelect = (nextModule: RainTypeModule) => {
    setModule(nextModule);
    setHighScore(getHighScore(nextModule));
  };

  const handleExit = () => {
    setHighScore(getHighScore(module));
    setView('hub');
  };

  const handlePairModuleSelect = (nextModule: PairMatchingModule) => {
    setPairModule(nextModule);
    setPairBestScore(getPairMatchingBestScore(nextModule));
    setPairBestTime(getPairMatchingBestTime(nextModule));
  };

  const handlePairExit = () => {
    setPairBestScore(getPairMatchingBestScore(pairModule));
    setPairBestTime(getPairMatchingBestTime(pairModule));
    setView('hub');
  };

  const handleBossExit = () => {
    setBossHighScore(getBossFightHighScore('verbs'));
    setView('hub');
  };

  if (view === 'rainType') {
    return (
      <RainTypeGame
        module={module}
        difficulty={difficulty}
        onExit={handleExit}
      />
    );
  }

  if (view === 'pairMatching') {
    return <PairMatchingGame module={pairModule} onExit={handlePairExit} />;
  }

  if (view === 'bossFight') {
    return <BossFightGame module="verbs" verbType={bossVerbType} onExit={handleBossExit} />;
  }

  return (
    <GamesPage>
      <Content>
        <TopBar>
          <DashboardLink to="/dashboard">
            <ArrowLeft size={18} />
            Dashboard
          </DashboardLink>
        </TopBar>

        <PageHeading>
          <PageTitle>
            <span>Games</span>
          </PageTitle>
          <PageSubtitle>
            Practice your learning queue as arcade minigames. Pick a module, choose
            your pace, and beat your best score.
          </PageSubtitle>
        </PageHeading>

        <GameGrid>
          <GameCard>
            <CardTop>
              <GameIcon>
                <Gamepad2 size={26} />
              </GameIcon>
              <CardCopy>
                <GameTitleRow>
                  <GameTitle>Rain Type</GameTitle>
                  <GameTag>Arcade</GameTag>
                </GameTitleRow>
                <GameDescription>
                  Spanish words rain toward the neon baseline. Type the English
                  translation and press Enter to blast them away. Build combos, keep
                  your three lives alive, and clear the full 15-word wave.
                </GameDescription>
              </CardCopy>
            </CardTop>

            <SetupGrid>
              <SetupBlock>
                <SetupLabel>Module</SetupLabel>
                <ChoiceRow>
                  {RAIN_TYPE_MODULES.map((moduleKey) => (
                    <ChoiceButton
                      key={moduleKey}
                      type="button"
                      $active={moduleKey === module}
                      onClick={() => handleModuleSelect(moduleKey)}
                    >
                      {MODULE_LABELS[moduleKey]}
                    </ChoiceButton>
                  ))}
                </ChoiceRow>
              </SetupBlock>

              <SetupBlock>
                <SetupLabel>Difficulty</SetupLabel>
                <ChoiceRow>
                  {RAIN_TYPE_DIFFICULTIES.map((difficultyKey) => (
                    <ChoiceButton
                      key={difficultyKey}
                      type="button"
                      $active={difficultyKey === difficulty}
                      onClick={() => setDifficulty(difficultyKey)}
                    >
                      {DIFFICULTY_LABELS[difficultyKey]}
                    </ChoiceButton>
                  ))}
                </ChoiceRow>
              </SetupBlock>
            </SetupGrid>

            <ScoreRow>
              <ScoreMeta>
                <Trophy size={22} />
                <ScoreInfo>
                  <span>High Score</span>
                  <strong>{MODULE_LABELS[module]}</strong>
                </ScoreInfo>
              </ScoreMeta>
              <ScoreValue>{highScore}</ScoreValue>
            </ScoreRow>

            <PlayButton type="button" onClick={() => setView('rainType')}>
              <Play size={18} />
              Play
            </PlayButton>
          </GameCard>

          <GameCard>
            <CardTop>
              <GameIcon>
                <Layers size={26} />
              </GameIcon>
              <CardCopy>
                <GameTitleRow>
                  <GameTitle>Pair Matching</GameTitle>
                  <GameTag>Speed Match</GameTag>
                </GameTitleRow>
                <GameDescription>
                  Match every English word with its translation on a face-up 4x4
                  board. Tap pairs fast, chain combos for bigger points, and clear
                  all 8 pairs in record time.
                </GameDescription>
              </CardCopy>
            </CardTop>

            <SetupBlock>
              <SetupLabel>Module</SetupLabel>
              <ChoiceRow>
                {PAIR_MATCHING_MODULES.map((moduleKey) => (
                  <ChoiceButton
                    key={moduleKey}
                    type="button"
                    $active={moduleKey === pairModule}
                    onClick={() => handlePairModuleSelect(moduleKey)}
                  >
                    {PAIR_MATCHING_MODULE_LABELS[moduleKey]}
                  </ChoiceButton>
                ))}
              </ChoiceRow>
            </SetupBlock>

            <ScoreRow>
              <ScoreGroup>
                <ScoreMeta>
                  <Trophy size={22} />
                  <ScoreInfo>
                    <span>Best Score</span>
                    <strong>{PAIR_MATCHING_MODULE_LABELS[pairModule]}</strong>
                  </ScoreInfo>
                </ScoreMeta>
                <ScoreValue>{pairBestScore}</ScoreValue>
              </ScoreGroup>
              <ScoreDivider />
              <ScoreGroup>
                <ScoreMeta>
                  <Timer size={22} />
                  <ScoreInfo>
                    <span>Best Time</span>
                    <strong>{PAIR_MATCHING_MODULE_LABELS[pairModule]}</strong>
                  </ScoreInfo>
                </ScoreMeta>
                <ScoreValue>
                  {pairBestTime === null ? '—' : formatPairMatchingTime(pairBestTime)}
                </ScoreValue>
              </ScoreGroup>
            </ScoreRow>

            <PlayButton type="button" onClick={() => setView('pairMatching')}>
              <Play size={18} />
              Play
            </PlayButton>
          </GameCard>

          <GameCard>
            <CardTop>
              <GameIcon>
                <Swords size={26} />
              </GameIcon>
              <CardCopy>
                <GameTitleRow>
                  <GameTitle>Boss Fight</GameTitle>
                  <GameTag>Verb Boss</GameTag>
                </GameTitleRow>
                <GameDescription>
                  Face the Irregular Overlord in a fast 3-phase duel: base form,
                  simple past, and past participle. Land combos, protect your
                  shields, and drain the boss bar before it knocks you out.
                </GameDescription>
              </CardCopy>
            </CardTop>

            <SetupBlock>
              <SetupLabel>Verbs Pool</SetupLabel>
              <ChoiceRow>
                {BOSS_FIGHT_VERB_TYPES.map((typeKey) => (
                  <ChoiceButton
                    key={typeKey}
                    type="button"
                    $active={typeKey === bossVerbType}
                    onClick={() => setBossVerbType(typeKey)}
                  >
                    {BOSS_FIGHT_VERB_TYPE_LABELS[typeKey]}
                  </ChoiceButton>
                ))}
              </ChoiceRow>
            </SetupBlock>

            <ScoreRow>
              <ScoreMeta>
                <Trophy size={22} />
                <ScoreInfo>
                  <span>High Score</span>
                  <strong>
                    {BOSS_FIGHT_MODULE_LABELS.verbs} · {BOSS_FIGHT_VERB_TYPE_LABELS[bossVerbType]}
                  </strong>
                </ScoreInfo>
              </ScoreMeta>
              <ScoreValue>{bossHighScore}</ScoreValue>
            </ScoreRow>

            <PlayButton type="button" onClick={() => setView('bossFight')}>
              <Play size={18} />
              Play
            </PlayButton>
          </GameCard>
        </GameGrid>
      </Content>
    </GamesPage>
  );
};
