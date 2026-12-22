import { useNavigate } from 'react-router-dom';
import { BookOpen, Home, PenTool, Play, Shuffle } from 'lucide-react';
import {
  Container,
  BackgroundGlow,
  MainContent,
  TopBar,
  BackButton,
  DashboardButton,
  HeaderTitle,
  Spacer,
  SelectionTitle,
  SelectionSubtitle,
  ModeSelector,
  ModeButton,
  StartButton,
} from '../../components/StudyShared';
import { GlobalProgressBar } from '../../components/GlobalProgressBar';
import { WritingMode } from '../../components/WritingMode';
import { QuizCard } from '../../components/QuizCard';
import { useVocabularyStudy } from './hooks';
import { STUDY_MODES } from './constants';
import {
  EntryActions,
  StateMessage,
  SummaryResult,
  SummaryActions,
  SecondaryButton,
} from './styles';

export const VocabularyStudy = () => {
  const navigate = useNavigate();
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
    handleBack,
    handleBackToModule,
    startSession,
    handleNextWord,
    handleWritingAnswer,
    recordAnswer,
    setStudyMode,
  } = useVocabularyStudy();

  const headerTitle = view === 'entry'
    ? 'Vocabulary'
    : view === 'summary'
      ? 'Session Summary'
      : `Mode: ${studyMode.toUpperCase()}`;

  return (
    <Container>
      <BackgroundGlow />

      <TopBar>
        {view === 'entry' ? (
          <DashboardButton onClick={() => navigate('/dashboard')}>
            <Home size={18} />
            Dashboard
          </DashboardButton>
        ) : (
          <BackButton onClick={handleBack}>
            <BookOpen size={18} />
            Back
          </BackButton>
        )}

        <HeaderTitle>
          <BookOpen size={20} />
          {headerTitle}
        </HeaderTitle>

        <Spacer />
      </TopBar>

      <MainContent>
        {loadingSession ? (
          <StateMessage>Loading...</StateMessage>
        ) : view === 'entry' ? (
          <>
            <SelectionTitle>Vocabulary</SelectionTitle>
            <SelectionSubtitle>Practice 15 words from your personalized queue</SelectionSubtitle>

            {progressLoading ? (
              <StateMessage>Loading progress...</StateMessage>
            ) : progress ? (
              <GlobalProgressBar
                totalWords={progress.total_words}
                masteredCount={progress.mastered_count}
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
