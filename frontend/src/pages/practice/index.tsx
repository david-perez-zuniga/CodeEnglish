import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Dumbbell,
  Globe,
  GraduationCap,
  Layers,
  MessageCircle,
  PencilLine,
  Quote,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { GlobalProgressBar } from '../../components/GlobalProgressBar';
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
import {
  getGrammarSummary,
  readGrammarProgress,
  subscribeGrammarProgress,
  type GrammarSummary,
} from '../../features/grammar/progress';
import type { LearningModuleName, ModuleProgress } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import {
  CardAction,
  ExamBanner,
  ExamBannerAction,
  ExamBannerDesc,
  ExamBannerIcon,
  ExamBannerText,
  ExamBannerTitle,
  ModuleCard,
  ModuleDesc,
  ModuleFooter,
  ModuleGrid,
  ModuleIcon,
  ModuleTitle,
  ModuleTop,
  PageContent,
  StatusText,
} from './styles';

interface PracticeModuleConfig {
  key: string;
  label: string;
  description: string;
  icon: LucideIcon;
  path: string;
  module: LearningModuleName | null;
}

const PRACTICE_MODULES: PracticeModuleConfig[] = [
  {
    key: 'vocabulary',
    label: 'Vocabulary',
    description: 'Build a solid foundation with the essential words of each unit.',
    icon: BookOpen,
    path: '/dashboard/vocabulary',
    module: 'vocabulary',
  },
  {
    key: 'idioms',
    label: 'Idioms',
    description: 'Understand real English through the most common idiomatic expressions.',
    icon: MessageCircle,
    path: '/dashboard/idioms',
    module: 'idioms',
  },
  {
    key: 'grammar',
    label: 'Grammar',
    description: 'Syntax cards, translations and free production across 11 topics.',
    icon: PencilLine,
    path: '/dashboard/grammar',
    module: null,
  },
  {
    key: 'verbs',
    label: 'Regular & Irregular Verbs',
    description: 'Practice and memorize key verb conjugations for fluency.',
    icon: Zap,
    path: '/dashboard/verbs',
    module: 'verbs',
  },
  {
    key: 'sayings',
    label: 'Sayings',
    description: 'Connect with the language culture through popular sayings and proverbs.',
    icon: Quote,
    path: '/dashboard/sayings',
    module: 'sayings',
  },
  {
    key: 'countries',
    label: 'Countries & Nationalities',
    description: 'Explore countries, origins and nationalities.',
    icon: Globe,
    path: '/dashboard/countries',
    module: 'countries',
  },
  {
    key: 'synonyms',
    label: 'Synonyms',
    description: 'Enrich your lexicon with word alternatives and nuances.',
    icon: Layers,
    path: '/dashboard/synonyms',
    module: 'synonyms',
  },
];

type ProgressStatus = 'loading' | 'ready' | 'error';

const ModuleProgressSummary = ({ module }: { module: LearningModuleName }) => {
  const [progress, setProgress] = useState<ModuleProgress | null>(null);
  const [status, setStatus] = useState<ProgressStatus>('loading');

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const response = await authorizedFetch(API.learning.progress(module));
        if (!response.ok) {
          throw new Error(`Progress request failed with status ${response.status}`);
        }
        const data: ModuleProgress = await response.json();
        if (cancelled) return;
        setProgress(data);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        console.error(`Error fetching ${module} progress:`, error);
        setProgress(null);
        setStatus('error');
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [module]);

  if (status === 'loading') return <StatusText>Loading progress...</StatusText>;
  if (status === 'error' || !progress) return <StatusText>Progress unavailable right now.</StatusText>;
  if (progress.total_words === 0) return <StatusText>No words available yet.</StatusText>;

  return (
    <GlobalProgressBar
      totalWords={progress.total_words}
      masteredCount={progress.mastered_count}
      learningCount={progress.learning_count}
      learningPercentage={progress.learning_percentage}
      masteredPercentage={progress.mastered_percentage}
    />
  );
};

const GrammarProgressSummary = () => {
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

  return (
    <StatusText>
      {summary.topicsCompleted} / {summary.totalTopics} topics · {summary.levelsCompleted} /{' '}
      {summary.totalLevels} levels
    </StatusText>
  );
};

export const PracticeHub = () => {
  return (
    <Container>
      <BackgroundGlow />

      <TopBar>
        <Spacer />
        <HeaderTitle>
          <Dumbbell size={20} />
          Practice
        </HeaderTitle>
        <Spacer />
      </TopBar>

      <MainContent>
        <PageContent>
          <SelectionTitle>Practice Modules</SelectionTitle>
          <SelectionSubtitle>
            Jump straight into any module. Flashcards and Writing modes are available inside each one.
          </SelectionSubtitle>

          <ExamBanner to="/dashboard/exam">
            <ExamBannerIcon>
              <GraduationCap size={26} />
            </ExamBannerIcon>
            <ExamBannerText>
              <ExamBannerTitle>Final Exam</ExamBannerTitle>
              <ExamBannerDesc>
                50 questions across all modules · 80% to approve
              </ExamBannerDesc>
            </ExamBannerText>
            <ExamBannerAction>
              Start Exam
              <ArrowRight size={18} />
            </ExamBannerAction>
          </ExamBanner>

          <ModuleGrid>
            {PRACTICE_MODULES.map((item) => {
              const Icon = item.icon;
              const body = (
                <>
                  <ModuleTop>
                    <ModuleIcon>
                      <Icon size={20} />
                    </ModuleIcon>
                  </ModuleTop>

                  <ModuleTitle>{item.label}</ModuleTitle>
                  <ModuleDesc>{item.description}</ModuleDesc>

                  <ModuleFooter>
                    {item.module !== null ? (
                      <ModuleProgressSummary module={item.module} />
                    ) : (
                      <GrammarProgressSummary />
                    )}
                    <CardAction>
                      Open Module
                      <ArrowRight size={16} />
                    </CardAction>
                  </ModuleFooter>
                </>
              );

              return (
                <ModuleCard key={item.key} to={item.path}>
                  {body}
                </ModuleCard>
              );
            })}
          </ModuleGrid>
        </PageContent>
      </MainContent>
    </Container>
  );
};
