import { useNavigate } from 'react-router-dom';
import { 
  Globe,
  BookOpen,
  CheckCircle2, 
  Play, 
  Mic, 
  PenTool, 
  Shuffle,
  Volume2,
  X,
  Check,
  Home
} from 'lucide-react';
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
  CardsGrid,
  PageCard,
  PageTitle,
  PageSubtitle,
  CheckIconWrapper,
  FloatingActionBar,
  ModeSelector,
  ModeButton,
  SelectionInfo,
  SelectionCountLabel,
  SelectionNumber,
  StartButton,
  CardContainer,
  SpeakerButton,
  MainWord,
  TapHint,
  ControlsContainer,
  ControlButton,
  PhaseBadge,
  ProgressInfo
} from '../../components/StudyShared';
import { WritingMode } from '../../components/WritingMode';
import { QuizCard } from '../../components/QuizCard';
import { useCountriesStudy } from './hooks';
import { STUDY_MODES } from './constants';
import { DetailsGrid, DetailItem, DetailLabel, DetailValue, EmptyState } from './styles';

export const CountriesStudy = () => {
  const navigate = useNavigate();
  const {
    view, selectedPages, studyMode, revealed, currentIndex,
    totalItems, currentCountry, writingAnswer, handleBack,
    togglePageSelection, handleStartStudy, handleReveal, handleNext,
    handleWritingAnswer, setStudyMode, pagesData, loadingPages,
    prompt, promptLabel, quiz, selectedOptionId, handleSelectOption
  } = useCountriesStudy();

  return (
    <Container>
      <BackgroundGlow />
      
      <TopBar>
        {view === 'study' ? (
          <BackButton onClick={handleBack}>
            <BookOpen size={18} />
            Back
          </BackButton>
        ) : (
          <DashboardButton onClick={() => navigate('/dashboard')}>
            <Home size={18} />
            Dashboard
          </DashboardButton>
        )}
        
        <HeaderTitle>
          <Globe size={20} />
          {view === 'selection' ? 'Select your Country Pages' : `Mode: ${studyMode.toUpperCase()}`}
        </HeaderTitle>
        
        <Spacer />
      </TopBar>

      <MainContent>
        {view === 'selection' ? (
          <>
            <SelectionTitle>Select your Country Pages</SelectionTitle>
            <SelectionSubtitle>Choose the pages you want to study today</SelectionSubtitle>
            
            {loadingPages ? (
              <EmptyState>Loading...</EmptyState>
            ) : pagesData.length === 0 ? (
              <EmptyState>No country pages available yet.</EmptyState>
            ) : (
              <CardsGrid>
                {pagesData.map((page) => (
                  <PageCard
                    key={page.id}
                    $selected={selectedPages.includes(page.id)}
                    onClick={() => togglePageSelection(page.id)}
                  >
                    <CheckIconWrapper $selected={selectedPages.includes(page.id)}>
                      {selectedPages.includes(page.id) && <CheckCircle2 size={14} />}
                    </CheckIconWrapper>
                    <PageTitle>Page {page.pageNumber}</PageTitle>
                    <PageSubtitle>{page.subtitle}</PageSubtitle>
                  </PageCard>
                ))}
              </CardsGrid>
            )}
          </>
        ) : totalItems === 0 ? (
          <EmptyState>No countries available for the selected pages.</EmptyState>
        ) : view === 'study' && studyMode === 'writing' && currentCountry ? (
          <WritingMode
            word={currentCountry.country}
            meaning={`${currentCountry.adjective} / ${currentCountry.person}`}
            answer={writingAnswer}
            timeLimit={5}
            onAnswer={handleWritingAnswer}
            currentIndex={currentIndex}
            totalWords={totalItems}
          />
        ) : view === 'study' && studyMode === 'flashcards' && currentCountry && quiz ? (
          <QuizCard
            prompt={prompt}
            promptLabel={promptLabel}
            options={quiz.options}
            correctId={quiz.correctId}
            selectedId={selectedOptionId}
            onSelect={handleSelectOption}
            onNext={handleNext}
            currentIndex={currentIndex}
            totalWords={totalItems}
          />
        ) : (
          <>
            <PhaseBadge>
              <Globe size={14} />
              Phase: Nationality Reveal
            </PhaseBadge>

            <CardContainer $revealed={revealed} onClick={!revealed ? handleReveal : undefined}>
              <SpeakerButton onClick={(e) => e.stopPropagation()}>
                <Volume2 size={22} />
              </SpeakerButton>
              
              <MainWord>{currentCountry?.country}</MainWord>
              
              {!revealed && (
                <TapHint>Tap to reveal nationality</TapHint>
              )}
              
              {revealed && currentCountry && (
                <DetailsGrid>
                  <DetailItem>
                    <DetailLabel>Nationality</DetailLabel>
                    <DetailValue>{currentCountry.adjective}</DetailValue>
                  </DetailItem>
                  <DetailItem>
                    <DetailLabel>Person</DetailLabel>
                    <DetailValue>{currentCountry.person}</DetailValue>
                  </DetailItem>
                </DetailsGrid>
              )}
            </CardContainer>

            {revealed && (
              <ControlsContainer>
                <ControlButton $variant="reject" onClick={handleNext}>
                  <X size={28} />
                </ControlButton>
                <ControlButton $variant="approve" onClick={handleNext}>
                  <Check size={28} />
                </ControlButton>
              </ControlsContainer>
            )}

            <ProgressInfo>
              {currentIndex + 1} / {totalItems} countries
            </ProgressInfo>
          </>
        )}
      </MainContent>

      <FloatingActionBar $isVisible={view === 'selection' && selectedPages.length > 0}>
        <ModeSelector>
          {STUDY_MODES.map((mode) => (
            <ModeButton 
              key={mode}
              $active={studyMode === mode} 
              onClick={() => setStudyMode(mode)}
            >
              {mode === 'flashcards' && <Shuffle size={16} />}
              {mode === 'speaking' && <Mic size={16} />}
              {mode === 'writing' && <PenTool size={16} />}
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </ModeButton>
          ))}
        </ModeSelector>
        
        <SelectionInfo>
          <SelectionCountLabel>Pages Selected</SelectionCountLabel>
          <SelectionNumber>{selectedPages.length}</SelectionNumber>
        </SelectionInfo>
        
        <StartButton onClick={handleStartStudy}>
          <Play size={18} />
          Start Study
        </StartButton>
      </FloatingActionBar>
    </Container>
  );
};