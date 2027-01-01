import { BookOpen, PenTool, Play, Shuffle } from 'lucide-react';
import {
  Container,
  BackgroundGlow,
  MainContent,
  BackButton,
  HeaderTitle,
  SelectionTitle,
  SelectionSubtitle,
  ModeSelector,
  ModeButton,
  StartButton,
} from '../StudyShared';
import { GlobalProgressBar } from '../GlobalProgressBar';
import { WritingMode } from '../WritingMode';
import { QuizCard } from '../QuizCard';
import type { LearningModuleName } from '../../types/learning';
import {
  CorrectItem,
  EmptyReviewText,
  FailedItem,
  FailedList,
  ReviewGroupTitle,
} from '../../features/learning/styles';
import { STUDY_MODES, useLearningFlow } from './hooks';
import {
  EntryActions,
  LearningFlowTopBar,
  SessionReview,
  StateMessage,
  SummaryResult,
  SummaryActions,
  SecondaryButton,
  TopBarSpacer,
} from './styles';

export interface LearningFlowProps {
  module: LearningModuleName;
  headerTitle: string;
  selectionTitle: string;
}

export const LearningFlow = ({ module, headerTitle, selectionTitle }: LearningFlowProps) => {
  const {
    view,
    studyMode,
    progress,
    progressLoading,
    progressError,
    loadingSession,
    currentWordIndex,
    totalWords,
    currentWord,
    answer,
    prompt,
    promptLabel,
    quiz,
    correctCount,
    incorrectCount,
    sessionAnswers,
    handleBack,
    handleBackToModule,
    startSession,
    handleNextWord,
    handleWritingAnswer,
    recordAnswer,
    setStudyMode,
  } = useLearningFlow(module);

  const title = view === 'entry'
    ? headerTitle
    : view === 'summary'
      ? 'Session Summary'
      : `Mode: ${studyMode.toUpperCase()}`;

  const correctWords = sessionAnswers.filter((item) => item.isCorrect);
  const incorrectWords = sessionAnswers.filter((item) => !item.isCorrect);

  return (
    <Container>
      <BackgroundGlow />

      <LearningFlowTopBar>
        {view === 'entry' ? (
          <TopBarSpacer />
        ) : (
          <BackButton type="button" onClick={handleBack}>
            <BookOpen size={18} />
            Back
          </BackButton>
        )}

        <HeaderTitle>
          <BookOpen size={20} />
          <span>{title}</span>
        </HeaderTitle>

        <TopBarSpacer />
      </LearningFlowTopBar>

      <MainContent>
        {loadingSession ? (
          <StateMessage>Loading...</StateMessage>
        ) : view === 'entry' ? (
          <>
            <SelectionTitle>{selectionTitle}</SelectionTitle>
            <SelectionSubtitle>Practice 15 words from your personalized queue</SelectionSubtitle>

            {progressLoading ? (
              <StateMessage>Loading progress...</StateMessage>
            ) : progress ? (
              <GlobalProgressBar
                totalWords={progress.total_words}
                masteredCount={progress.mastered_count}
                learningCount={progress.learning_count}
                learningPercentage={progress.learning_percentage}
                masteredPercentage={progress.mastered_percentage}
              />
            ) : (
              <StateMessage>
                {progressError ? 'Unable to load your progress right now.' : 'No progress available yet.'}
              </StateMessage>
            )}

            <EntryActions>
              <ModeSelector>
                {STUDY_MODES.map((mode) => (
                  <ModeButton
                    key={mode}
                    type="button"
                    $active={studyMode === mode}
                    onClick={() => setStudyMode(mode)}
                  >
                    {mode === 'flashcards' ? <Shuffle size={16} /> : <PenTool size={16} />}
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </ModeButton>
                ))}
              </ModeSelector>

              <StartButton type="button" onClick={() => void startSession()}>
                <Play size={18} />
                Play Next Session (15 words)
              </StartButton>
            </EntryActions>
          </>
        ) : view === 'study' ? (
          totalWords === 0 ? (
            <StateMessage>No words available for this session.</StateMessage>
          ) : studyMode === 'writing' && currentWord ? (
            <WritingMode
              key={currentWordIndex}
              word={currentWord.word}
              meaning={currentWord.translation}
              answer={answer}
              timeLimit={5}
              onAnswer={handleWritingAnswer}
              currentIndex={currentWordIndex}
              totalWords={totalWords}
            />
          ) : studyMode === 'flashcards' && currentWord && quiz ? (
            <QuizCard
              prompt={prompt}
              promptLabel={promptLabel}
              options={quiz.options}
              correctId={quiz.correctId}
              timeLimit={5}
              onNext={handleNextWord}
              onAnswer={recordAnswer}
              currentIndex={currentWordIndex}
              totalWords={totalWords}
            />
          ) : null
        ) : (
          <>
            <SelectionTitle>Session complete</SelectionTitle>
            <SummaryResult>
              {correctCount} correct / {incorrectCount} incorrect
            </SummaryResult>
            <SessionReview>
              <ReviewGroupTitle $tone="correct">
                Correct words ({correctWords.length})
              </ReviewGroupTitle>
              {correctWords.length === 0 ? (
                <EmptyReviewText>No correct words in this session.</EmptyReviewText>
              ) : (
                <FailedList>
                  {correctWords.map((item) => (
                    <CorrectItem key={item.id}>
                      <span>{item.word}</span>
                      <strong>{item.translation}</strong>
                    </CorrectItem>
                  ))}
                </FailedList>
              )}
              <ReviewGroupTitle $tone="wrong">
                Incorrect words ({incorrectWords.length})
              </ReviewGroupTitle>
              {incorrectWords.length === 0 ? (
                <EmptyReviewText>No incorrect words. Great job!</EmptyReviewText>
              ) : (
                <FailedList>
                  {incorrectWords.map((item) => (
                    <FailedItem key={item.id}>
                      <span>{item.word}</span>
                      <strong>{item.translation}</strong>
                    </FailedItem>
                  ))}
                </FailedList>
              )}
            </SessionReview>
            <SummaryActions>
              <SecondaryButton type="button" onClick={handleBackToModule}>
                Back to Module
              </SecondaryButton>
              <StartButton type="button" onClick={() => void startSession()}>
                <Play size={18} />
                Next 15 Words
              </StartButton>
            </SummaryActions>
          </>
        )}
      </MainContent>
    </Container>
  );
};
