import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { getTopicsByDifficulty } from '../../features/grammar/data';
import {
  getGrammarSummary,
  GRAMMAR_MAX_LEVEL,
  readGrammarProgress,
  subscribeGrammarProgress,
  type GrammarSummary,
} from '../../features/grammar/progress';
import { GRAMMAR_DIFFICULTIES } from '../../features/grammar/types';
import {
  DifficultyPill,
  DifficultyStats,
  GrammarBarFill,
  GrammarBarTrack,
  GrammarOpenLink,
  GrammarStatHighlight,
  GrammarStatsRow,
  ModuleCard,
  ModuleTitle,
} from './styles';

// Progreso del módulo Grammar (se guarda por usuario en localStorage).
export const GrammarProgressCard = () => {
  const [summary, setSummary] = useState<GrammarSummary>(() =>
    getGrammarSummary(readGrammarProgress()),
  );

  useEffect(
    () =>
      subscribeGrammarProgress(() => {
        setSummary(getGrammarSummary(readGrammarProgress()));
      }),
    [],
  );

  const levelPercentage =
    summary.totalLevels > 0 ? (summary.levelsCompleted / summary.totalLevels) * 100 : 0;

  return (
    <ModuleCard>
      <ModuleTitle>Grammar</ModuleTitle>
      <GrammarBarTrack
        role="progressbar"
        aria-label="Grammar progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(summary.totalLevels, 1)}
        aria-valuenow={summary.levelsCompleted}
      >
        <GrammarBarFill $percentage={levelPercentage} />
      </GrammarBarTrack>
      <GrammarStatsRow>
        <span>
          <GrammarStatHighlight>{summary.topicsCompleted}</GrammarStatHighlight> /{' '}
          {summary.totalTopics} topics completed
        </span>
        <span>
          <GrammarStatHighlight>{summary.levelsCompleted}</GrammarStatHighlight> /{' '}
          {summary.totalLevels} levels
        </span>
      </GrammarStatsRow>
      <DifficultyStats>
        {GRAMMAR_DIFFICULTIES.map((difficulty) => {
          const topics = getTopicsByDifficulty(difficulty.id);
          const completed = topics.filter(
            (topic) => (summary.topicLevels[topic.id] ?? 0) >= GRAMMAR_MAX_LEVEL,
          ).length;
          const allDone = topics.length > 0 && completed === topics.length;
          return (
            <DifficultyPill key={difficulty.id} $done={allDone}>
              {allDone && <CheckCircle2 size={12} />}
              {difficulty.label}: {completed} / {topics.length}
            </DifficultyPill>
          );
        })}
      </DifficultyStats>
      <GrammarOpenLink to="/dashboard/grammar">
        Open Grammar
        <ArrowRight size={16} />
      </GrammarOpenLink>
    </ModuleCard>
  );
};
