import styled, { css } from 'styled-components';
import { Button } from '../../components/Button';
import { fadeIn, Spacer } from '../../components/StudyShared';

const cardBase = css`
  width: 100%;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(168, 85, 247, 0.18);
  backdrop-filter: blur(12px);
  animation: ${fadeIn} 0.5s ease-out;
`;

export const ResponsiveSpacer = styled(Spacer)`
  @media (max-width: 768px) {
    display: none;
  }
`;

export const ExamContent = styled.div`
  width: 100%;
  max-width: 860px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
`;

export const ExamCard = styled.section`
  ${cardBase}
  max-width: 720px;
  padding: 2.5rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;

  @media (max-width: 768px) {
    padding: 1.75rem 1.25rem;
  }
`;

export const ExamIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25));
  border: 1px solid rgba(168, 85, 247, 0.4);
  box-shadow: 0 0 28px -8px rgba(168, 85, 247, 0.8);
  color: #c084fc;
  margin-bottom: 0.5rem;
`;

export const ErrorIcon = styled(ExamIcon)`
  background: rgba(248, 113, 113, 0.12);
  border-color: rgba(248, 113, 113, 0.4);
  box-shadow: 0 0 28px -8px rgba(248, 113, 113, 0.6);
  color: #f87171;
`;

export const ExamCardTitle = styled.h1`
  margin: 0;
  font-size: 1.9rem;
  font-weight: 700;
  color: white;

  @media (max-width: 768px) {
    font-size: 1.55rem;
  }
`;

export const ExamCardSubtitle = styled.p`
  margin: 0;
  max-width: 540px;
  color: #94a3b8;
  font-size: 0.95rem;
  line-height: 1.6;
`;

export const StructureList = styled.ul`
  list-style: none;
  margin: 1rem 0 0.5rem;
  padding: 0;
  width: 100%;
  display: grid;
  gap: 0.75rem;
  text-align: left;
`;

export const StructureItem = styled.li`
  padding: 1rem 1.1rem;
  border-radius: 16px;
  background: rgba(99, 102, 241, 0.07);
  border: 1px solid rgba(168, 85, 247, 0.16);
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem 0.75rem;
`;

export const StructureBlock = styled.span`
  color: white;
  font-weight: 700;
  font-size: 0.95rem;
`;

export const StructureRange = styled.span`
  color: #c084fc;
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const StructureDesc = styled.span`
  grid-column: 1 / -1;
  color: #94a3b8;
  font-size: 0.85rem;
  line-height: 1.5;
`;

export const PassNote = styled.p`
  margin: 0.5rem 0 0.75rem;
  color: #e9d5ff;
  font-size: 0.9rem;
  font-weight: 600;
`;

export const PrimaryButton = styled(Button)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

export const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.5rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #e9d5ff;
  font-size: 0.95rem;
  font-weight: 600;
  transition: all 0.25s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.15);
    border-color: rgba(168, 85, 247, 0.55);
    color: white;
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const DangerButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.5rem;
  border-radius: 12px;
  background: rgba(248, 113, 113, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.45);
  color: #fca5a5;
  font-size: 0.95rem;
  font-weight: 700;
  transition: all 0.25s ease;

  &:hover {
    background: rgba(248, 113, 113, 0.28);
    color: white;
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const LoadingText = styled.p`
  margin: 0;
  color: #c084fc;
  font-size: 0.95rem;
  font-weight: 600;
  animation: ${fadeIn} 1s ease-in-out infinite alternate;
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
`;

export const ProgressFill = styled.div<{ $percent: number }>`
  height: 100%;
  width: ${({ $percent }) => Math.max(0, Math.min(100, $percent))}%;
  border-radius: 999px;
  background: linear-gradient(90deg, #6366f1, #a855f7);
  box-shadow: 0 0 16px rgba(168, 85, 247, 0.8);
  transition: width 0.3s ease;
`;

export const QuestionMeta = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

export const QuestionCounter = styled.span`
  color: white;
  font-size: 1rem;
  font-weight: 700;
`;

export const MetaBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.14);
  border: 1px solid rgba(168, 85, 247, 0.28);
  color: #d8b4fe;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
`;

export const QuestionCard = styled.section`
  ${cardBase}
  padding: 2rem;

  @media (max-width: 768px) {
    padding: 1.5rem 1.25rem;
  }
`;

export const PromptLabel = styled.p`
  margin: 0 0 0.5rem;
  color: #a855f7;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

export const PromptText = styled.h2`
  margin: 0 0 1.5rem;
  color: white;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.3;

  @media (max-width: 768px) {
    font-size: 1.4rem;
  }
`;

export const QuestionForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const OptionsList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const OptionButton = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 1rem;
  border-radius: 14px;
  text-align: left;
  background: ${({ $selected }) =>
    $selected ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255, 255, 255, 0.04)'};
  border: 1px solid
    ${({ $selected }) => ($selected ? '#a855f7' : 'rgba(255, 255, 255, 0.1)')};
  color: ${({ $selected }) => ($selected ? 'white' : '#cbd5e1')};
  font-size: 0.95rem;
  font-weight: ${({ $selected }) => ($selected ? '700' : '500')};
  transition: all 0.2s ease;
  cursor: pointer;
  box-shadow: ${({ $selected }) =>
    $selected ? '0 0 22px -6px rgba(168, 85, 247, 0.9)' : 'none'};

  &:hover {
    background: rgba(168, 85, 247, 0.12);
    border-color: rgba(168, 85, 247, 0.5);
    color: white;
  }
`;

export const OptionLetter = styled.span<{ $selected: boolean }>`
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 800;
  background: ${({ $selected }) =>
    $selected ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255, 255, 255, 0.08)'};
  color: ${({ $selected }) => ($selected ? 'white' : '#94a3b8')};
`;

export const OptionText = styled.span`
  line-height: 1.4;
`;

export const FieldsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const QuestionActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;

export const ExitExamButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.65rem 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    background: rgba(248, 113, 113, 0.16);
    border-color: rgba(248, 113, 113, 0.45);
    color: #fca5a5;
  }
`;

export const DialogOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: rgba(5, 5, 12, 0.75);
  backdrop-filter: blur(6px);
`;

export const DialogCard = styled.div`
  width: 100%;
  max-width: 420px;
  padding: 1.75rem;
  border-radius: 22px;
  background: linear-gradient(135deg, #1a1a2e 0%, #141422 100%);
  border: 1px solid rgba(168, 85, 247, 0.35);
  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  animation: ${fadeIn} 0.25s ease-out;
`;

export const DialogIcon = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(251, 191, 36, 0.14);
  border: 1px solid rgba(251, 191, 36, 0.4);
  color: #fbbf24;
`;

export const DialogTitle = styled.h2`
  margin: 0;
  color: white;
  font-size: 1.25rem;
  font-weight: 700;
`;

export const DialogText = styled.p`
  margin: 0;
  color: #cbd5e1;
  font-size: 0.92rem;
  line-height: 1.55;
`;

export const DialogActions = styled.div`
  display: flex;
  gap: 0.75rem;
  width: 100%;
  margin-top: 0.5rem;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

export const ResultsContent = styled.div`
  width: 100%;
  max-width: 860px;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const ResultCard = styled.section`
  ${cardBase}
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.4rem;
`;

export const ResultIcon = styled.div<{ $approved: boolean }>`
  width: 60px;
  height: 60px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $approved }) =>
    $approved ? 'rgba(52, 211, 153, 0.14)' : 'rgba(251, 191, 36, 0.14)'};
  border: 1px solid
    ${({ $approved }) =>
      $approved ? 'rgba(52, 211, 153, 0.45)' : 'rgba(251, 191, 36, 0.45)'};
  color: ${({ $approved }) => ($approved ? '#34d399' : '#fbbf24')};
  box-shadow: 0 0 28px -10px
    ${({ $approved }) =>
      $approved ? 'rgba(52, 211, 153, 0.8)' : 'rgba(251, 191, 36, 0.7)'};
`;

export const ResultStatus = styled.h1<{ $approved: boolean }>`
  margin: 0.5rem 0 0;
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: ${({ $approved }) => ($approved ? '#34d399' : '#fbbf24')};
`;

export const ResultScore = styled.p`
  margin: 0;
  font-size: 2.4rem;
  font-weight: 800;
  color: white;
`;

export const ResultPercentage = styled.p`
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #c084fc;
`;

export const ResultPassHint = styled.p`
  margin: 0.25rem 0 0;
  color: #94a3b8;
  font-size: 0.85rem;
`;

export const SectionCard = styled.section`
  ${cardBase}
  padding: 1.5rem;
`;

export const SectionHeading = styled.h2`
  margin: 0 0 1rem;
  color: white;
  font-size: 1.1rem;
  font-weight: 700;
`;

export const ModuleResultsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.85rem;
`;

export const ModuleResultCard = styled.div<{ $weak: boolean }>`
  padding: 1rem;
  border-radius: 16px;
  background: ${({ $weak }) =>
    $weak ? 'rgba(251, 191, 36, 0.1)' : 'rgba(255, 255, 255, 0.04)'};
  border: 1px solid
    ${({ $weak }) => ($weak ? 'rgba(251, 191, 36, 0.45)' : 'rgba(255, 255, 255, 0.08)')};
`;

export const ModuleResultTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.5rem;
`;

export const ModuleResultName = styled.span`
  color: white;
  font-size: 0.9rem;
  font-weight: 700;
`;

export const WeakBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.18rem 0.45rem;
  border-radius: 999px;
  background: rgba(251, 191, 36, 0.18);
  color: #fbbf24;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const ModuleResultScore = styled.p`
  margin: 0;
  color: white;
  font-size: 1.25rem;
  font-weight: 800;
`;

export const ModuleResultPercent = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.82rem;
  font-weight: 600;
`;

export const ToggleErrorsButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.15rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.12);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #d8b4fe;
  font-size: 0.9rem;
  font-weight: 700;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    background: rgba(168, 85, 247, 0.22);
    color: white;
  }
`;

export const EmptyReview = styled.p`
  margin: 1rem 0 0;
  color: #34d399;
  font-size: 0.9rem;
  font-weight: 600;
`;

export const FailedList = styled.ul`
  list-style: none;
  margin: 1rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

export const ReviewGroupHeading = styled.h3<{ $correct?: boolean }>`
  margin: 1.35rem 0 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.95rem;
  font-weight: 800;
  color: ${({ $correct }) => ($correct ? '#6ee7b7' : '#fca5a5')};
`;

export const FailedItem = styled.li<{ $correct?: boolean }>`
  padding: 1rem;
  border-radius: 16px;
  background: ${({ $correct }) =>
    $correct ? 'rgba(52, 211, 153, 0.07)' : 'rgba(248, 113, 113, 0.06)'};
  border: 1px solid
    ${({ $correct }) =>
      $correct ? 'rgba(52, 211, 153, 0.25)' : 'rgba(248, 113, 113, 0.22)'};
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const FailedMeta = styled.span<{ $correct?: boolean }>`
  color: ${({ $correct }) => ($correct ? '#6ee7b7' : '#fca5a5')};
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
`;

export const FailedPrompt = styled.p`
  margin: 0;
  color: white;
  font-size: 1rem;
  font-weight: 700;
`;

export const FailedAnswerRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.88rem;
`;

export const FailedLabel = styled.span`
  color: #94a3b8;
  font-weight: 600;
`;

export const FailedUserAnswer = styled.span`
  color: #fca5a5;
  font-weight: 600;
  text-decoration: line-through;
  text-decoration-color: rgba(248, 113, 113, 0.6);
`;

export const FailedCorrectAnswer = styled.span`
  color: #6ee7b7;
  font-weight: 700;
`;

export const ResultActions = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-bottom: 0.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    width: 100%;
  }
`;
