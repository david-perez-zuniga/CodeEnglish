import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Play,
  RotateCcw,
} from 'lucide-react';
import { FormGroup, Input, Label } from '../../components/Input';
import {
  BackButton,
  BackgroundGlow,
  Container,
  HeaderTitle,
  MainContent,
  TopBar,
} from '../../components/StudyShared';
import { getModuleLabel, gradeExam } from '../../features/exam/grade';
import type {
  ExamQuestion,
  ExamResponse,
  ExamResult,
  UserAnswer,
} from '../../features/exam/types';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import {
  DangerButton,
  DialogActions,
  DialogCard,
  DialogIcon,
  DialogOverlay,
  DialogText,
  DialogTitle,
  EmptyReview,
  ErrorIcon,
  ExamCard,
  ExamCardSubtitle,
  ExamCardTitle,
  ExamContent,
  ExamIcon,
  ExitExamButton,
  FailedAnswerRow,
  FailedCorrectAnswer,
  FailedItem,
  FailedLabel,
  FailedList,
  FailedMeta,
  FailedPrompt,
  FailedUserAnswer,
  FieldsGrid,
  LoadingText,
  MetaBadge,
  ModuleResultCard,
  ModuleResultName,
  ModuleResultPercent,
  ModuleResultScore,
  ModuleResultsGrid,
  ModuleResultTop,
  OptionButton,
  OptionLetter,
  OptionsList,
  OptionText,
  PassNote,
  PrimaryButton,
  ProgressFill,
  ProgressTrack,
  PromptLabel,
  PromptText,
  QuestionActions,
  QuestionCard,
  QuestionCounter,
  QuestionForm,
  QuestionMeta,
  ResultActions,
  ResultCard,
  ResultIcon,
  ReviewGroupHeading,
  ResultPassHint,
  ResultPercentage,
  ResultScore,
  ResultStatus,
  ResultsContent,
  ResponsiveSpacer,
  SecondaryButton,
  SectionCard,
  SectionHeading,
  StructureBlock,
  StructureDesc,
  StructureItem,
  StructureList,
  StructureRange,
  WeakBadge,
} from './styles';

type Phase = 'start' | 'loading' | 'error' | 'exam' | 'results';

const EXAM_STRUCTURE = [
  {
    block: 1,
    title: 'Recognition',
    range: 'Questions 1–20',
    description: 'Multiple choice: recognize the correct translation or answer.',
  },
  {
    block: 2,
    title: 'Writing & Precision',
    range: 'Questions 21–35',
    description: 'Write the exact translation or answer.',
  },
  {
    block: 3,
    title: 'Mastery',
    range: 'Questions 36–50',
    description: 'Verb conjugation and saying meanings.',
  },
];

const BLOCK_TITLES: Record<number, string> = {
  1: 'Recognition',
  2: 'Writing & Precision',
  3: 'Mastery',
};

const isAnswerReady = (
  question: ExamQuestion,
  answer: UserAnswer | undefined,
): boolean => {
  if (question.kind === 'multiple_choice') {
    return answer?.kind === 'multiple_choice' && answer.option.trim() !== '';
  }
  if (question.kind === 'conjugation') {
    if (answer?.kind !== 'conjugation') return false;
    const fields = question.fields ?? [];
    return (
      fields.length > 0 &&
      fields.every((field) => (answer.fields[field.key] ?? '').trim() !== '')
    );
  }
  return true;
};

export const ExamPage = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('start');
  const [exam, setExam] = useState<ExamResponse | null>(null);
  const [answers, setAnswers] = useState<Record<number, UserAnswer>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const pendingNavigationRef = useRef<string | null>(null);
  const backNavigationRef = useRef(false);
  const leavingRef = useRef(false);

  const cancelExit = useCallback(() => {
    pendingNavigationRef.current = null;
    if (backNavigationRef.current) {
      // Re-arma el centinela del historial para seguir bloqueando el botón atrás.
      backNavigationRef.current = false;
      window.history.pushState(null, '', window.location.href);
    }
    setExitOpen(false);
  }, []);

  const requestExit = useCallback((target?: string) => {
    pendingNavigationRef.current = target ?? null;
    setExitOpen(true);
  }, []);

  // Mientras el examen está en curso, bloquear navegación (sidebar, links,
  // botón atrás y recarga) y pedir confirmación antes de perder el intento.
  useEffect(() => {
    if (phase !== 'exam') return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      requestExit(`${url.pathname}${url.search}`);
    };

    const handlePopState = () => {
      if (leavingRef.current) return;
      if (backNavigationRef.current) {
        window.history.pushState(null, '', window.location.href);
        return;
      }
      backNavigationRef.current = true;
      requestExit();
    };

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);
    window.history.pushState(null, '', window.location.href);

    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [phase, requestExit]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!exitOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') cancelExit();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exitOpen, cancelExit]);

  const startExam = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setPhase('loading');
    setLoadError(null);
    setExam(null);
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setExitOpen(false);

    try {
      const response = await authorizedFetch(API.exam.detail, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Exam request failed with status ${response.status}`);
      }
      const data = (await response.json()) as ExamResponse;
      if (controller.signal.aborted) return;
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('The exam has no questions right now.');
      }
      setExam(data);
      setPhase('exam');
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error('Error fetching exam:', error);
      setLoadError(error instanceof Error ? error.message : 'Could not load the final exam.');
      setPhase('error');
    }
  }, []);

  const updateChoiceAnswer = (questionNumber: number, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionNumber]: { kind: 'multiple_choice', option },
    }));
  };

  const updateTextAnswer = (questionNumber: number, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionNumber]: { kind: 'text', text },
    }));
  };

  const updateConjugationField = (
    questionNumber: number,
    fieldKey: string,
    value: string,
  ) => {
    setAnswers((prev) => {
      const existing = prev[questionNumber];
      const fields = existing?.kind === 'conjugation' ? existing.fields : {};
      return {
        ...prev,
        [questionNumber]: {
          kind: 'conjugation',
          fields: { ...fields, [fieldKey]: value },
        },
      };
    });
  };

  const total = exam ? exam.questions.length : 0;
  const currentQuestion =
    phase === 'exam' && exam ? exam.questions[currentIndex] : undefined;
  const currentAnswer = currentQuestion ? answers[currentQuestion.number] : undefined;

  const handleNext = () => {
    if (!exam || !currentQuestion) return;
    if (!isAnswerReady(currentQuestion, currentAnswer)) return;

    if (currentIndex >= exam.questions.length - 1) {
      setResult(gradeExam(exam, answers));
      setPhase('results');
      return;
    }
    setCurrentIndex((index) => index + 1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleNext();
  };

  const handleFormKeyDown = (event: ReactKeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handleNext();
  };

  const handleLeaveExam = () => {
    const target = pendingNavigationRef.current;
    const wasBack = backNavigationRef.current;
    pendingNavigationRef.current = null;
    backNavigationRef.current = false;
    setExitOpen(false);
    if (target) {
      navigate(target);
      return;
    }
    if (wasBack) {
      // Confirmar el atrás vuelve a la ruta anterior real.
      leavingRef.current = true;
      window.history.back();
      return;
    }
    navigate('/dashboard/practice');
  };

  const currentSection =
    exam && currentQuestion
      ? exam.sections?.find((section) => section.block === currentQuestion.block)
      : undefined;
  const currentBlockTitle = currentQuestion
    ? currentSection?.title ??
      BLOCK_TITLES[currentQuestion.block] ??
      `Block ${currentQuestion.block}`
    : '';
  const progressPercent =
    total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  return (
    <Container>
      <BackgroundGlow />

      <TopBar>
        {phase === 'start' || phase === 'loading' || phase === 'error' ? (
          <>
            <BackButton type="button" onClick={() => navigate('/dashboard/practice')}>
              <ArrowLeft size={16} />
              Back to Practice
            </BackButton>
            <HeaderTitle>
              <GraduationCap size={20} />
              Final Exam
            </HeaderTitle>
            <ResponsiveSpacer />
          </>
        ) : phase === 'exam' ? (
          <>
            <ResponsiveSpacer />
            <HeaderTitle>
              <GraduationCap size={20} />
              Final Exam
            </HeaderTitle>
            <ExitExamButton type="button" onClick={() => requestExit('/dashboard/practice')}>
              <LogOut size={16} />
              Exit exam
            </ExitExamButton>
          </>
        ) : (
          <>
            <ResponsiveSpacer />
            <HeaderTitle>
              <GraduationCap size={20} />
              Final Exam
            </HeaderTitle>
            <ResponsiveSpacer />
          </>
        )}
      </TopBar>

      <MainContent>
        {phase === 'start' && (
          <ExamContent>
            <ExamCard>
              <ExamIcon>
                <GraduationCap size={30} />
              </ExamIcon>
              <ExamCardTitle>Final Exam</ExamCardTitle>
              <ExamCardSubtitle>
                50 questions across all modules · 80% to approve
              </ExamCardSubtitle>

              <StructureList>
                {EXAM_STRUCTURE.map((item) => (
                  <StructureItem key={item.block}>
                    <StructureBlock>
                      Block {item.block} · {item.title}
                    </StructureBlock>
                    <StructureRange>{item.range}</StructureRange>
                    <StructureDesc>{item.description}</StructureDesc>
                  </StructureItem>
                ))}
              </StructureList>

              <PassNote>50 questions · Pass at 80% = 40 / 50</PassNote>

              <PrimaryButton type="button" onClick={() => void startExam()}>
                <Play size={18} />
                Start Exam
              </PrimaryButton>
            </ExamCard>
          </ExamContent>
        )}

        {phase === 'loading' && (
          <ExamContent>
            <ExamCard>
              <ExamIcon>
                <GraduationCap size={30} />
              </ExamIcon>
              <ExamCardTitle>Final Exam</ExamCardTitle>
              <ExamCardSubtitle>Preparing your 50-question exam...</ExamCardSubtitle>
              <LoadingText>Loading exam...</LoadingText>
            </ExamCard>
          </ExamContent>
        )}

        {phase === 'error' && (
          <ExamContent>
            <ExamCard>
              <ErrorIcon>
                <AlertTriangle size={30} />
              </ErrorIcon>
              <ExamCardTitle>Could not load the exam</ExamCardTitle>
              <ExamCardSubtitle>
                {loadError ?? 'Something went wrong while preparing the exam.'}
              </ExamCardSubtitle>
              <ResultActions>
                <PrimaryButton type="button" onClick={() => void startExam()}>
                  <RotateCcw size={18} />
                  Try again
                </PrimaryButton>
                <SecondaryButton
                  type="button"
                  onClick={() => navigate('/dashboard/practice')}
                >
                  Back to Practice
                </SecondaryButton>
              </ResultActions>
            </ExamCard>
          </ExamContent>
        )}

        {phase === 'exam' && exam && currentQuestion && (
          <ExamContent>
            <ProgressTrack aria-hidden="true">
              <ProgressFill $percent={progressPercent} />
            </ProgressTrack>

            <QuestionMeta>
              <QuestionCounter>
                Question {currentIndex + 1} / {total}
              </QuestionCounter>
              <MetaBadge>
                Block {currentQuestion.block} · {currentBlockTitle}
              </MetaBadge>
              <MetaBadge>{getModuleLabel(currentQuestion.module)}</MetaBadge>
            </QuestionMeta>

            <QuestionCard>
              <PromptLabel>{currentQuestion.prompt_label}</PromptLabel>
              <PromptText>{currentQuestion.prompt}</PromptText>

              <QuestionForm
                key={currentQuestion.number}
                onSubmit={handleSubmit}
                onKeyDown={handleFormKeyDown}
              >
                {currentQuestion.kind === 'multiple_choice' && (
                  <OptionsList role="group" aria-label="Answer options">
                    {(currentQuestion.options ?? []).map((option, index) => {
                      const selected =
                        currentAnswer?.kind === 'multiple_choice' &&
                        currentAnswer.option === option;
                      return (
                        <OptionButton
                          key={`${currentQuestion.number}-${index}-${option}`}
                          type="button"
                          $selected={selected}
                          aria-pressed={selected}
                          onClick={() =>
                            updateChoiceAnswer(currentQuestion.number, option)
                          }
                        >
                          <OptionLetter $selected={selected}>
                            {String.fromCharCode(65 + index)}
                          </OptionLetter>
                          <OptionText>{option}</OptionText>
                        </OptionButton>
                      );
                    })}
                  </OptionsList>
                )}

                {(currentQuestion.kind === 'writing' ||
                  currentQuestion.kind === 'saying_meaning') && (
                  <FormGroup>
                    <Label htmlFor={`exam-answer-${currentQuestion.number}`}>
                      Your answer
                    </Label>
                    <Input
                      id={`exam-answer-${currentQuestion.number}`}
                      type="text"
                      autoFocus
                      autoComplete="off"
                      value={currentAnswer?.kind === 'text' ? currentAnswer.text : ''}
                      onChange={(event) =>
                        updateTextAnswer(currentQuestion.number, event.target.value)
                      }
                    />
                  </FormGroup>
                )}

                {currentQuestion.kind === 'conjugation' && (
                  <FieldsGrid>
                    {(currentQuestion.fields ?? []).map((field, index) => {
                      const fieldValue =
                        currentAnswer?.kind === 'conjugation'
                          ? currentAnswer.fields[field.key] ?? ''
                          : '';
                      return (
                        <FormGroup key={field.key}>
                          <Label
                            htmlFor={`exam-field-${currentQuestion.number}-${field.key}`}
                          >
                            {field.label}
                          </Label>
                          <Input
                            id={`exam-field-${currentQuestion.number}-${field.key}`}
                            type="text"
                            autoFocus={index === 0}
                            autoComplete="off"
                            value={fieldValue}
                            onChange={(event) =>
                              updateConjugationField(
                                currentQuestion.number,
                                field.key,
                                event.target.value,
                              )
                            }
                          />
                        </FormGroup>
                      );
                    })}
                  </FieldsGrid>
                )}

                <QuestionActions>
                  <PrimaryButton
                    type="submit"
                    disabled={!isAnswerReady(currentQuestion, currentAnswer)}
                  >
                    Next
                    <ArrowRight size={18} />
                  </PrimaryButton>
                </QuestionActions>
              </QuestionForm>
            </QuestionCard>
          </ExamContent>
        )}

        {phase === 'results' && result && (
          <ResultsContent>
            <ResultCard>
              <ResultIcon $approved={result.approved}>
                {result.approved ? (
                  <CheckCircle2 size={30} />
                ) : (
                  <AlertTriangle size={30} />
                )}
              </ResultIcon>
              <ResultStatus $approved={result.approved}>
                {result.approved ? 'APPROVED' : 'RETRY NEEDED'}
              </ResultStatus>
              <ResultScore>
                {result.correct} / {result.total}
              </ResultScore>
              <ResultPercentage>{result.percentage}%</ResultPercentage>
              <ResultPassHint>
                Pass at 80% · {result.passScore} / {result.total}
              </ResultPassHint>
            </ResultCard>

            <SectionCard>
              <SectionHeading>Per-module breakdown</SectionHeading>
              <ModuleResultsGrid>
                {result.modules.map((module) => (
                  <ModuleResultCard key={module.module} $weak={module.weak}>
                    <ModuleResultTop>
                      <ModuleResultName>{module.label}</ModuleResultName>
                      {module.weak && (
                        <WeakBadge>
                          <AlertTriangle size={12} />
                          Needs review
                        </WeakBadge>
                      )}
                    </ModuleResultTop>
                    <ModuleResultScore>
                      {module.correct} / {module.total}
                    </ModuleResultScore>
                    <ModuleResultPercent>{module.percentage}%</ModuleResultPercent>
                  </ModuleResultCard>
                ))}
              </ModuleResultsGrid>
            </SectionCard>

            <SectionCard>
              <SectionHeading>Review your answers</SectionHeading>

              <ReviewGroupHeading $correct>
                <CheckCircle2 size={16} />
                Correct answers ({result.correctAnswers.length})
              </ReviewGroupHeading>
              {result.correctAnswers.length === 0 ? (
                <EmptyReview>No correct answers in this attempt.</EmptyReview>
              ) : (
                <FailedList>
                  {result.correctAnswers.map((item) => (
                    <FailedItem key={item.question.number} $correct>
                      <FailedMeta $correct>
                        Question {item.question.number} ·{' '}
                        {getModuleLabel(item.question.module)}
                      </FailedMeta>
                      <FailedPrompt>{item.question.prompt}</FailedPrompt>
                      <FailedAnswerRow>
                        <FailedLabel>Your answer:</FailedLabel>
                        <FailedCorrectAnswer>{item.userDisplay}</FailedCorrectAnswer>
                      </FailedAnswerRow>
                      <FailedAnswerRow>
                        <FailedLabel>Correct answer:</FailedLabel>
                        <FailedCorrectAnswer>
                          {item.question.correct_display}
                        </FailedCorrectAnswer>
                      </FailedAnswerRow>
                    </FailedItem>
                  ))}
                </FailedList>
              )}

              <ReviewGroupHeading>
                <AlertTriangle size={16} />
                Incorrect answers ({result.failed.length})
              </ReviewGroupHeading>
              {result.failed.length === 0 ? (
                <EmptyReview>No failed questions. Every answer was correct.</EmptyReview>
              ) : (
                <FailedList>
                  {result.failed.map((item) => (
                    <FailedItem key={item.question.number}>
                      <FailedMeta>
                        Question {item.question.number} ·{' '}
                        {getModuleLabel(item.question.module)}
                      </FailedMeta>
                      <FailedPrompt>{item.question.prompt}</FailedPrompt>
                      <FailedAnswerRow>
                        <FailedLabel>Your answer:</FailedLabel>
                        <FailedUserAnswer>{item.userDisplay}</FailedUserAnswer>
                      </FailedAnswerRow>
                      <FailedAnswerRow>
                        <FailedLabel>Correct answer:</FailedLabel>
                        <FailedCorrectAnswer>
                          {item.question.correct_display}
                        </FailedCorrectAnswer>
                      </FailedAnswerRow>
                    </FailedItem>
                  ))}
                </FailedList>
              )}
            </SectionCard>

            <ResultActions>
              <PrimaryButton type="button" onClick={() => void startExam()}>
                <RotateCcw size={18} />
                Retry Exam
              </PrimaryButton>
              <SecondaryButton
                type="button"
                onClick={() => navigate('/dashboard/learning')}
              >
                Back to Dashboard / Roadmap
              </SecondaryButton>
            </ResultActions>
          </ResultsContent>
        )}
      </MainContent>

      {exitOpen && (
        <DialogOverlay role="presentation" onClick={cancelExit}>
          <DialogCard
            role="dialog"
            aria-modal="true"
            aria-labelledby="exam-exit-title"
            onClick={(event) => event.stopPropagation()}
          >
            <DialogIcon>
              <AlertTriangle size={26} />
            </DialogIcon>
            <DialogTitle id="exam-exit-title">Leave the exam?</DialogTitle>
            <DialogText>
              If you leave now you will lose this attempt.
            </DialogText>
            <DialogActions>
              <SecondaryButton
                type="button"
                autoFocus
                onClick={cancelExit}
              >
                Cancel
              </SecondaryButton>
              <DangerButton type="button" onClick={handleLeaveExam}>
                Leave exam
              </DangerButton>
            </DialogActions>
          </DialogCard>
        </DialogOverlay>
      )}
    </Container>
  );
};
