import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2 } from 'lucide-react';
import {
  BackButton,
  BackgroundGlow,
  Container,
  HeaderTitle,
  MainContent,
  SelectionSubtitle,
  SelectionTitle,
  Spacer,
} from '../../components/StudyShared';
import { subscribeSession } from '../../utils/auth';
import { PrimaryButton, SecondaryButton } from '../learning/styles';
import { getGrammarTopic, getTopicsByDifficulty } from './data';
import {
  completeGrammarLevel,
  getGrammarLevel,
  getGrammarSummary,
  GRAMMAR_MAX_LEVEL,
  readGrammarProgress,
  subscribeGrammarProgress,
  type GrammarProgressData,
} from './progress';
import { FreeProductionLevel } from './FreeProductionLevel';
import { SyntaxCardsLevel } from './SyntaxCardsLevel';
import { TranslationLevel } from './TranslationLevel';
import {
  GRAMMAR_DIFFICULTIES,
  GRAMMAR_LEVEL_NAMES,
  type GrammarDifficulty,
  type GrammarTopic,
} from './types';
import { validateEnglishTranslation, validateSpanishMeaning } from './validate';
import * as S from './styles';

const DIFFICULTY_LEVEL_LABEL: Record<GrammarDifficulty, string> = {
  basic: 'Level 1',
  intermediate: 'Level 2',
  advanced: 'Level 3',
};

export const GrammarModule = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<GrammarProgressData>(() => readGrammarProgress());
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [activeLevel, setActiveLevel] = useState(1);
  const [reviewing, setReviewing] = useState(false);

  useEffect(
    () =>
      subscribeGrammarProgress(() => {
        setProgress(readGrammarProgress());
      }),
    [],
  );

  useEffect(
    () =>
      subscribeSession(() => {
        setProgress(readGrammarProgress());
        setActiveTopicId(null);
        setReviewing(false);
        setActiveLevel(1);
      }),
    [],
  );

  const summary = getGrammarSummary(progress);
  const activeTopic = activeTopicId ? getGrammarTopic(activeTopicId) : undefined;

  const openTopic = (topic: GrammarTopic) => {
    const completed = getGrammarLevel(progress, topic.id);
    const done = completed >= GRAMMAR_MAX_LEVEL;
    setActiveTopicId(topic.id);
    setReviewing(false);
    setActiveLevel(done ? 1 : completed + 1);
  };

  const closeTopic = () => {
    setActiveTopicId(null);
    setReviewing(false);
    setActiveLevel(1);
  };

  const handleLevelComplete = (topicId: string, level: number) => {
    const next = completeGrammarLevel(topicId, level, progress);
    setProgress(next);
    if (level < GRAMMAR_MAX_LEVEL) {
      setActiveLevel(level + 1);
    } else {
      setReviewing(false);
    }
  };

  if (!activeTopic) {
    return (
      <Container>
        <BackgroundGlow />

        <S.GrammarHubTopBar>
          <BackButton type="button" onClick={() => navigate('/dashboard/learning')}>
            <ArrowLeft size={18} />
            Roadmap
          </BackButton>
          <HeaderTitle>
            <BookOpen size={20} />
            <span>Grammar</span>
          </HeaderTitle>
          <Spacer />
        </S.GrammarHubTopBar>

        <MainContent>
          <SelectionTitle>Grammar</SelectionTitle>
          <SelectionSubtitle>
            Learn each structure step by step: syntax cards, translations and free production.{' '}
            {summary.topicsCompleted} / {summary.totalTopics} topics completed.
          </SelectionSubtitle>

          <S.GrammarContent>
            {GRAMMAR_DIFFICULTIES.map((difficulty) => {
              const topics = getTopicsByDifficulty(difficulty.id);
              return (
                <S.DifficultySection key={difficulty.id}>
                  <S.DifficultyHeader>
                    <S.DifficultyBadge $difficulty={difficulty.id}>
                      {DIFFICULTY_LEVEL_LABEL[difficulty.id]}
                    </S.DifficultyBadge>
                    <S.DifficultyTitle>{difficulty.label}</S.DifficultyTitle>
                    <S.DifficultySubtitle>{difficulty.subtitle}</S.DifficultySubtitle>
                  </S.DifficultyHeader>

                  <S.TopicGrid>
                    {topics.map((topic) => {
                      const completed = getGrammarLevel(progress, topic.id);
                      const done = completed >= GRAMMAR_MAX_LEVEL;
                      return (
                        <S.TopicCard
                          key={topic.id}
                          type="button"
                          onClick={() => openTopic(topic)}
                        >
                          <S.TopicCardTop>
                            <S.TopicCardTitle>{topic.title}</S.TopicCardTitle>
                            {done && (
                              <S.TopicDoneBadge>
                                <CheckCircle2 size={12} />
                                Completed
                              </S.TopicDoneBadge>
                            )}
                          </S.TopicCardTop>
                          <S.TopicCardSubtitle>{topic.subtitle}</S.TopicCardSubtitle>
                          <S.LevelDots aria-hidden="true">
                            {[1, 2, 3, 4].map((level) => (
                              <S.LevelDot key={level} $done={level <= completed} />
                            ))}
                          </S.LevelDots>
                          <S.TopicMeta>
                            {completed} / {GRAMMAR_MAX_LEVEL} levels completed
                          </S.TopicMeta>
                        </S.TopicCard>
                      );
                    })}
                  </S.TopicGrid>
                </S.DifficultySection>
              );
            })}
          </S.GrammarContent>
        </MainContent>
      </Container>
    );
  }

  const completedLevels = getGrammarLevel(progress, activeTopic.id);
  const topicDone = completedLevels >= GRAMMAR_MAX_LEVEL;

  if (topicDone && !reviewing) {
    return (
      <Container>
        <BackgroundGlow />

        <S.GrammarHubTopBar>
          <BackButton type="button" onClick={closeTopic}>
            <ArrowLeft size={18} />
            Grammar
          </BackButton>
          <HeaderTitle>
            <BookOpen size={20} />
            <span>{activeTopic.title}</span>
          </HeaderTitle>
          <Spacer />
        </S.GrammarHubTopBar>

        <MainContent>
          <S.GrammarContent>
            <S.CompletionCard>
              <S.CompletionIcon>
                <CheckCircle2 size={36} />
              </S.CompletionIcon>
              <S.CompletionTitle>{activeTopic.title} completed!</S.CompletionTitle>
              <S.CompletionText>
                You finished all 4 levels of this topic. Your Grammar progress is saved and
                reflected in the Learning Roadmap.
              </S.CompletionText>
              <S.ActionsRow>
                <PrimaryButton type="button" onClick={closeTopic}>
                  Back to Grammar
                </PrimaryButton>
                <SecondaryButton
                  type="button"
                  onClick={() => {
                    setReviewing(true);
                    setActiveLevel(1);
                  }}
                >
                  Review levels
                </SecondaryButton>
              </S.ActionsRow>
            </S.CompletionCard>
          </S.GrammarContent>
        </MainContent>
      </Container>
    );
  }

  const maxUnlocked = Math.min(completedLevels + 1, GRAMMAR_MAX_LEVEL);

  const renderLevel = () => {
    const topic = activeTopic;

    if (activeLevel === 1) {
      return (
        <SyntaxCardsLevel
          key={`${topic.id}-1`}
          topic={topic}
          reviewMode={reviewing}
          onComplete={() => handleLevelComplete(topic.id, 1)}
        />
      );
    }

    if (activeLevel === 2) {
      return (
        <TranslationLevel
          key={`${topic.id}-2`}
          title="Translate into English"
          instruction="Write the English translation applying the structure of this topic. If you fail, the correct answer is shown and the next sentence will be different."
          promptLabel="Spanish sentence"
          inputLabel="Your English translation"
          placeholder="Type the sentence in English..."
          showContractionHint
          items={topic.esEn.map((item) => ({
            id: item.id,
            prompt: item.es,
            reference: item.answers[0],
            validate: (value: string) => validateEnglishTranslation(value, item.answers),
          }))}
          onComplete={() => handleLevelComplete(topic.id, 2)}
        />
      );
    }

    if (activeLevel === 3) {
      return (
        <TranslationLevel
          key={`${topic.id}-3`}
          title="Translate into Spanish"
          instruction="Read the English sentence and write its meaning in Spanish. The reference translation is shown after you answer; if you fail, the next sentence will be different."
          promptLabel="English sentence"
          inputLabel="Your Spanish translation"
          placeholder="Escribe la oración en español..."
          items={topic.enEs.map((item) => ({
            id: item.id,
            prompt: item.en,
            reference: item.reference,
            validate: (value: string) => validateSpanishMeaning(value, item.keywords),
          }))}
          onComplete={() => handleLevelComplete(topic.id, 3)}
        />
      );
    }

    return (
      <FreeProductionLevel
        key={`${topic.id}-4`}
        topic={topic}
        onComplete={() => handleLevelComplete(topic.id, 4)}
      />
    );
  };

  return (
    <Container>
      <BackgroundGlow />

      <S.GrammarTopBar>
        <BackButton type="button" onClick={closeTopic}>
          <ArrowLeft size={18} />
          Grammar
        </BackButton>
        <HeaderTitle>
          <BookOpen size={20} />
          <span>{activeTopic.title}</span>
        </HeaderTitle>
        <Spacer />
      </S.GrammarTopBar>

      <MainContent>
        <S.GrammarContent>
          <S.TopicHeaderCard>
            <S.DifficultyBadge $difficulty={activeTopic.difficulty}>
              {DIFFICULTY_LEVEL_LABEL[activeTopic.difficulty]} ·{' '}
              {GRAMMAR_DIFFICULTIES.find((item) => item.id === activeTopic.difficulty)?.label}
            </S.DifficultyBadge>
            <S.TopicHeaderTitle>{activeTopic.title}</S.TopicHeaderTitle>
            <S.TopicHeaderSubtitle>{activeTopic.subtitle}</S.TopicHeaderSubtitle>
          </S.TopicHeaderCard>

          <S.LevelStepper aria-label="Topic levels">
            {[1, 2, 3, 4].map((level) => {
              const done = level <= completedLevels;
              const allowed = reviewing || level <= maxUnlocked;
              const status = done ? 'Completed' : allowed ? 'Open' : 'Locked';
              return (
                <S.LevelStepButton
                  key={level}
                  type="button"
                  $active={level === activeLevel}
                  $done={done}
                  $locked={!allowed}
                  disabled={!allowed}
                  onClick={() => setActiveLevel(level)}
                >
                  <S.LevelStepNumber $done={done}>
                    {done ? <CheckCircle2 size={15} /> : level}
                  </S.LevelStepNumber>
                  <S.LevelStepText>
                    <strong>{GRAMMAR_LEVEL_NAMES[level]}</strong>
                    <span>{status}</span>
                  </S.LevelStepText>
                </S.LevelStepButton>
              );
            })}
          </S.LevelStepper>

          {renderLevel()}
        </S.GrammarContent>
      </MainContent>
    </Container>
  );
};
