import { useState } from 'react';
import { ArrowLeft, Gamepad2, Play, Trophy } from 'lucide-react';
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
  GameIcon,
  GameTag,
  GameTitle,
  GameTitleRow,
  GamesPage,
  PageHeading,
  PageSubtitle,
  PageTitle,
  PlayButton,
  ScoreInfo,
  ScoreMeta,
  ScoreRow,
  ScoreValue,
  SetupBlock,
  SetupGrid,
  SetupLabel,
  TopBar,
} from './styles';

type GamesView = 'hub' | 'play';

export const GamesHub = () => {
  const [view, setView] = useState<GamesView>('hub');
  const [module, setModule] = useState<RainTypeModule>('vocabulary');
  const [difficulty, setDifficulty] = useState<RainTypeDifficulty>('normal');
  const [highScore, setHighScore] = useState(() => getHighScore('vocabulary'));

  const handleModuleSelect = (nextModule: RainTypeModule) => {
    setModule(nextModule);
    setHighScore(getHighScore(nextModule));
  };

  const handleExit = () => {
    setHighScore(getHighScore(module));
    setView('hub');
  };

  if (view === 'play') {
    return (
      <RainTypeGame
        module={module}
        difficulty={difficulty}
        onExit={handleExit}
      />
    );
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

          <PlayButton type="button" onClick={() => setView('play')}>
            <Play size={18} />
            Play
          </PlayButton>
        </GameCard>
      </Content>
    </GamesPage>
  );
};
