import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  BackgroundGlow,
  Container,
  HeaderTitle,
  MainContent,
  SelectionSubtitle,
  SelectionTitle,
  Spacer,
  TopBar,
} from '../../components/StudyShared';
import type { LearningWord, ModuleProgress } from '../../types/learning';
import type { GrammarSummary } from '../grammar/progress';
import { PracticeGate } from './PracticeGate';
import { ROADMAP_PHASES, type RoadmapStep } from './roadmapConfig';
import { StudyPreview } from './StudyPreview';
import { useRoadmapProgress, type RoadmapStepState } from './useRoadmapProgress';
import {
  PhaseBlock,
  PhaseBody,
  PhaseDot,
  PhaseHeader,
  PhaseKicker,
  PhaseLine,
  PhaseRail,
  PhaseSubtitle,
  PhaseTitle,
  StateBadge,
  StepBody,
  StepCard,
  StepDescription,
  StepIcon,
  StepList,
  StepMastered,
  StepNumber,
  StepProgress,
  StepProgressHeader,
  StepProgressMasteredFill,
  StepProgressPracticedFill,
  StepProgressText,
  StepProgressTrack,
  StepTitle,
  StepTitleRow,
  Timeline,
} from './styles';

type RoadmapView = 'roadmap' | 'preview' | 'practice';

const stateLabel = (step: RoadmapStep, state: RoadmapStepState): string => {
  if (step.kind === 'comingSoon') return 'Coming Soon';
  if (state === 'completed') return 'Completed';
  if (state === 'in_progress') return 'In Progress';
  if (state === 'unlocked') return 'Ready';
  return 'Locked';
};

const StepStateIcon = ({ step, state }: { step: RoadmapStep; state: RoadmapStepState }) => {
  if (state === 'completed') return <CheckCircle2 size={20} />;
  if (step.kind === 'comingSoon' || state === 'locked') return <Lock size={18} />;
  if (state === 'in_progress') return <Clock size={18} />;
  if (step.kind === 'challenge') return <Sparkles size={18} />;
  return <Play size={18} />;
};

const StepProgressBar = ({
  progress,
  stepTitle,
}: {
  progress: ModuleProgress;
  stepTitle: string;
}) => {
  const practiced = progress.learning_count + progress.mastered_count;
  const total = progress.total_words;
  const practicedPercentage = total > 0 ? (practiced / total) * 100 : 0;
  const masteredPercentage = total > 0 ? (progress.mastered_count / total) * 100 : 0;

  return (
    <StepProgress>
      <StepProgressHeader>
        <StepProgressText>
          {practiced} / {total} words
        </StepProgressText>
        <StepMastered>{progress.mastered_count} mastered</StepMastered>
      </StepProgressHeader>
      <StepProgressTrack
        role="progressbar"
        aria-label={`${stepTitle} progress`}
        aria-valuemin={0}
        aria-valuemax={Math.max(total, 1)}
        aria-valuenow={practiced}
      >
        <StepProgressPracticedFill $percentage={practicedPercentage} />
        <StepProgressMasteredFill $percentage={masteredPercentage} />
      </StepProgressTrack>
    </StepProgress>
  );
};

const GrammarProgressBar = ({
  summary,
  stepTitle,
}: {
  summary: GrammarSummary;
  stepTitle: string;
}) => {
  const levelPercentage =
    summary.totalLevels > 0 ? (summary.levelsCompleted / summary.totalLevels) * 100 : 0;
  const topicPercentage =
    summary.totalTopics > 0 ? (summary.topicsCompleted / summary.totalTopics) * 100 : 0;

  return (
    <StepProgress>
      <StepProgressHeader>
        <StepProgressText>
          {summary.topicsCompleted} / {summary.totalTopics} topics
        </StepProgressText>
        <StepMastered>
          {summary.levelsCompleted} / {summary.totalLevels} levels
        </StepMastered>
      </StepProgressHeader>
      <StepProgressTrack
        role="progressbar"
        aria-label={`${stepTitle} progress`}
        aria-valuemin={0}
        aria-valuemax={Math.max(summary.totalLevels, 1)}
        aria-valuenow={summary.levelsCompleted}
      >
        <StepProgressPracticedFill $percentage={levelPercentage} />
        <StepProgressMasteredFill $percentage={topicPercentage} />
      </StepProgressTrack>
    </StepProgress>
  );
};

export const LearningRoadmap = () => {
  const navigate = useNavigate();
  const { stepStates, moduleProgress, grammarSummary, refetchProgress, markInProgress, markCompleted } =
    useRoadmapProgress();
  const [view, setView] = useState<RoadmapView>('roadmap');
  const [activeStep, setActiveStep] = useState<RoadmapStep | null>(null);
  const [sessionWords, setSessionWords] = useState<LearningWord[] | null>(null);

  const handleSessionLoaded = useCallback((words: LearningWord[]) => {
    setSessionWords(words);
  }, []);

  const backToRoadmap = () => {
    setView('roadmap');
    setActiveStep(null);
    setSessionWords(null);
    refetchProgress();
  };

  const handleStepClick = (step: RoadmapStep) => {
    const state = stepStates[step.id] ?? 'locked';
    if (step.kind === 'comingSoon' || state === 'locked') return;

    if (step.kind === 'challenge') {
      // El reto final cuenta como completado al abrir el arcade.
      markCompleted(step.id);
      navigate(step.targetPath ?? '/dashboard/games');
      return;
    }

    if (step.kind === 'grammar') {
      markInProgress(step.id);
      navigate(step.targetPath ?? '/dashboard/grammar');
      return;
    }

    if (!step.module) return;
    // Abrir el preview marca el paso como "in_progress" (práctica pendiente).
    markInProgress(step.id);
    setActiveStep(step);
    setSessionWords(null);
    setView('preview');
  };

  const handlePass = useCallback(
    (score: number) => {
      if (activeStep) {
        markCompleted(activeStep.id, score);
        refetchProgress();
      }
    },
    [activeStep, markCompleted, refetchProgress],
  );

  if (view === 'preview' && activeStep?.module) {
    return (
      <StudyPreview
        module={activeStep.module}
        verbType={activeStep.verbType}
        stepTitle={activeStep.title}
        initialWords={sessionWords}
        onSessionLoaded={handleSessionLoaded}
        onBack={backToRoadmap}
        onReady={() => setView('practice')}
      />
    );
  }

  if (view === 'practice' && activeStep?.module) {
    return (
      <PracticeGate
        module={activeStep.module}
        verbType={activeStep.verbType}
        stepTitle={activeStep.title}
        words={sessionWords ?? []}
        onPass={handlePass}
        onContinue={backToRoadmap}
        onReviewCards={() => setView('preview')}
        onBack={backToRoadmap}
      />
    );
  }

  return (
    <Container>
      <BackgroundGlow />

      <TopBar>
        <Spacer />
        <HeaderTitle>
          <BookOpen size={20} />
          Learning Roadmap
        </HeaderTitle>
        <Spacer />
      </TopBar>

      <MainContent>
        <SelectionTitle>Your Learning Roadmap</SelectionTitle>
        <SelectionSubtitle>
          Study the 15 cards first, then pass the 80% practice gate to unlock the next step.
        </SelectionSubtitle>

        <Timeline>
          {ROADMAP_PHASES.map((phase, phaseIndex) => {
            const phaseCompleted = phase.steps.every(
              (step) => step.kind === 'comingSoon' || stepStates[step.id] === 'completed',
            );
            return (
              <PhaseBlock key={phase.id}>
                <PhaseRail>
                  <PhaseDot $completed={phaseCompleted}>{phase.id}</PhaseDot>
                  {phaseIndex < ROADMAP_PHASES.length - 1 && <PhaseLine />}
                </PhaseRail>

                <PhaseBody>
                  <PhaseHeader>
                    <PhaseKicker>Phase {phase.id}</PhaseKicker>
                    <PhaseTitle>{phase.title}</PhaseTitle>
                    <PhaseSubtitle>{phase.subtitle}</PhaseSubtitle>
                  </PhaseHeader>

                  <StepList>
                    {phase.steps.map((step) => {
                      const state = stepStates[step.id] ?? 'locked';
                      const clickable = state !== 'locked' && step.kind !== 'comingSoon';
                      const progress =
                        step.kind === 'module' ? moduleProgress[step.id] : undefined;
                      return (
                        <StepCard
                          key={step.id}
                          type="button"
                          $state={state}
                          disabled={!clickable}
                          onClick={() => handleStepClick(step)}
                        >
                          <StepNumber $state={state}>{step.id}</StepNumber>
                          <StepBody>
                            <StepTitleRow>
                              <StepTitle>{step.title}</StepTitle>
                              <StateBadge $state={state}>{stateLabel(step, state)}</StateBadge>
                            </StepTitleRow>
                            <StepDescription>{step.description}</StepDescription>
                            {progress && <StepProgressBar progress={progress} stepTitle={step.title} />}
                            {step.kind === 'grammar' && grammarSummary && (
                              <GrammarProgressBar
                                summary={grammarSummary}
                                stepTitle={step.title}
                              />
                            )}
                          </StepBody>
                          <StepIcon $state={state}>
                            <StepStateIcon step={step} state={state} />
                          </StepIcon>
                        </StepCard>
                      );
                    })}
                  </StepList>
                </PhaseBody>
              </PhaseBlock>
            );
          })}
        </Timeline>
      </MainContent>
    </Container>
  );
};
