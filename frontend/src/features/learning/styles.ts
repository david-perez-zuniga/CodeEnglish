import styled, { css, keyframes } from 'styled-components';
import { TopBar } from '../../components/StudyShared';
import type { RoadmapStepState } from './useRoadmapProgress';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

/* ---------- Mensajes de estado ---------- */
export const StateMessage = styled.p`
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  margin: 2rem 0;
  max-width: 520px;
`;

/* ---------- Botones ---------- */
export const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.85rem 1.6rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: white;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
  transition: all 0.25s ease;
  text-align: center;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 26px rgba(168, 85, 247, 0.5);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
  }
`;

export const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.85rem 1.4rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.15);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #c084fc;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover:not(:disabled) {
    background: rgba(168, 85, 247, 0.25);
    color: white;
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    transform: none;
  }
`;

/* ---------- Stage A: StudyPreview ---------- */
export const PreviewTopBar = styled(TopBar)`
  @media (max-width: 768px) {
    padding: 0.5rem 0.85rem 0.25rem;
    gap: 0.5rem;

    /* Oculta el Spacer de 100px para dar todo el ancho al título */
    > div:last-child {
      display: none;
    }

    > div {
      flex: 1;
      min-width: 0;
      gap: 0.35rem;
      font-size: 1rem;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;

      svg {
        flex-shrink: 0;
        width: 18px;
        height: 18px;
      }

      span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    > button {
      flex-shrink: 0;
      padding: 0.4rem 0.6rem;
      font-size: 0.82rem;
    }
  }
`;

export const PreviewCard = styled.div`
  position: relative;
  width: 100%;
  max-width: 600px;
  padding: 3rem 2.5rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(168, 85, 247, 0.25);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: ${fadeIn} 0.5s ease-out;
  box-shadow: 0 0 40px -18px rgba(168, 85, 247, 0.7);

  @media (max-width: 768px) {
    padding: 1.5rem 1rem;
    border-radius: 20px;
  }
`;

export const AudioButton = styled.button`
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(99, 102, 241, 0.2);
  border: 1px solid rgba(99, 102, 241, 0.35);
  color: #a855f7;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(99, 102, 241, 0.35);
    transform: scale(1.08);
  }
`;

export const WordTitle = styled.h2`
  font-size: 2.8rem;
  font-weight: 800;
  color: white;
  margin: 0 0 0.5rem;
  line-height: 1.15;
  padding: 0 2.5rem;

  @media (max-width: 768px) {
    font-size: 1.7rem;
    padding: 0 2rem;
    margin-bottom: 0.35rem;
  }
`;

export const MeaningText = styled.p`
  font-size: 1.25rem;
  font-weight: 600;
  color: #c084fc;
  margin: 0;

  @media (max-width: 768px) {
    font-size: 1.05rem;
  }
`;

export const VerbForms = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1.5rem;

  @media (max-width: 768px) {
    gap: 0.45rem;
    margin-top: 0.85rem;
  }
`;

export const VerbForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.6rem 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);

  span {
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 700;
  }

  strong {
    font-size: 1rem;
    color: white;
  }

  @media (max-width: 768px) {
    padding: 0.4rem 0.65rem;
    border-radius: 10px;

    span {
      font-size: 0.6rem;
    }

    strong {
      font-size: 0.88rem;
    }
  }
`;

export const PreviewControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 1.5rem;

  @media (max-width: 768px) {
    width: 100%;
    max-width: 420px;
    /* La acción principal (Next / Ready to Practice) primero y a ancho completo */
    flex-direction: column-reverse;
    align-items: stretch;
    gap: 0.55rem;
    margin-top: 1rem;
    padding-bottom: calc(1.75rem + env(safe-area-inset-bottom));

    > button {
      width: 100%;
      min-height: 48px;
    }
  }
`;

/* ---------- Stage B: PracticeGate results ---------- */
export const ResultCard = styled.div`
  width: 100%;
  max-width: 620px;
  padding: 2.5rem 2rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: ${fadeIn} 0.5s ease-out;
`;

export const ResultIcon = styled.div<{ $tone: 'success' | 'error' }>`
  width: 76px;
  height: 76px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;

  ${({ $tone }) =>
    $tone === 'success'
      ? css`
          background: rgba(52, 211, 153, 0.15);
          border: 1px solid rgba(52, 211, 153, 0.4);
          color: #34d399;
          box-shadow: 0 0 30px -8px rgba(52, 211, 153, 0.6);
        `
      : css`
          background: rgba(248, 113, 113, 0.15);
          border: 1px solid rgba(248, 113, 113, 0.4);
          color: #f87171;
        `}
`;

export const ResultTitle = styled.h2`
  font-size: 1.9rem;
  font-weight: 800;
  color: white;
  margin: 0 0 0.5rem;
`;

export const ResultScore = styled.p`
  font-size: 1.1rem;
  font-weight: 700;
  color: #c084fc;
  margin: 0 0 0.5rem;
`;

export const ResultHint = styled.p`
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.65);
  margin: 0 0 1.5rem;
  line-height: 1.5;
`;

export const ResultActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const FailedList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 1.75rem;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const FailedListTitle = styled.p`
  margin: 0 0 0.25rem;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 700;
`;

export const FailedItem = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 1rem;
  border-radius: 12px;
  background: rgba(248, 113, 113, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.2);

  span {
    color: white;
    font-weight: 600;
  }

  strong {
    color: #f87171;
    font-weight: 700;
    text-align: right;
  }
`;

export const ReviewGroupTitle = styled.p<{ $tone?: 'correct' | 'wrong' }>`
  margin: 0 0 0.5rem;
  width: 100%;
  text-align: left;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ $tone }) => ($tone === 'correct' ? '#6ee7b7' : '#fca5a5')};
  font-weight: 700;
`;

/* ---------- Practice Gate: layout y espaciado seguro ---------- */
export const GateTopBar = styled(TopBar)`
  @media (max-width: 768px) {
    padding: 0.5rem 0.8rem 0.25rem;
    gap: 0.5rem;

    /* En móvil no se reserva el Spacer de 100px: el título usa todo el ancho */
    > div:last-child {
      display: none;
    }

    > div {
      font-size: 0.95rem;
      min-width: 0;
    }

    > button {
      padding: 0.45rem 0.65rem;
      font-size: 0.82rem;
    }
  }
`;

export const GateContent = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.25rem 0 1rem;

  @media (max-width: 768px) {
    padding: 0.4rem 0 1rem;
  }
`;

export const GateTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.5rem;
  text-align: center;

  @media (max-width: 768px) {
    font-size: 1.3rem;
    margin: 0 0 0.2rem;
  }
`;

export const GateSubtitle = styled.p`
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 1.5rem;
  text-align: center;
  max-width: 520px;
  line-height: 1.45;

  @media (max-width: 768px) {
    font-size: 0.8rem;
    margin: 0 0 0.75rem;
    line-height: 1.35;
  }
`;

/* ---------- Practice Gate: conjugación de verbos ---------- */
export const VerbCard = styled.div`
  width: 100%;
  max-width: 620px;
  padding: 2rem 1.75rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(168, 85, 247, 0.3);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  box-shadow: 0 0 40px -20px rgba(168, 85, 247, 0.8);
  animation: ${fadeIn} 0.35s ease-out;

  @media (max-width: 768px) {
    padding: 0.95rem 0.9rem;
    border-radius: 18px;
    gap: 0.5rem;
  }
`;

export const VerbCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    gap: 0.4rem;
  }
`;

export const VerbTypeBadge = styled.span<{ $irregular: boolean }>`
  padding: 0.28rem 0.75rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: white;
  background: ${({ $irregular }) =>
    $irregular
      ? 'linear-gradient(135deg, #f97316, #e11d48)'
      : 'linear-gradient(135deg, #6366f1, #a855f7)'};

  @media (max-width: 768px) {
    padding: 0.2rem 0.55rem;
    font-size: 0.64rem;
  }
`;

export const VerbProgressLabel = styled.span`
  font-size: 0.82rem;
  font-weight: 700;
  color: #c084fc;

  @media (max-width: 768px) {
    font-size: 0.74rem;
  }
`;

export const VerbPromptLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);

  @media (max-width: 768px) {
    font-size: 0.64rem;
  }
`;

export const VerbPrompt = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 800;
  color: white;
  line-height: 1.15;

  @media (max-width: 768px) {
    font-size: 1.35rem;
    line-height: 1.1;
  }
`;

export const VerbFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;

  @media (max-width: 768px) {
    gap: 0.45rem;
  }
`;

export const VerbField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;

  @media (max-width: 768px) {
    gap: 0.18rem;
  }
`;

export const VerbFieldLabel = styled.label`
  font-size: 0.82rem;
  font-weight: 700;
  color: #e9d5ff;

  @media (max-width: 768px) {
    font-size: 0.75rem;
  }
`;

export const VerbInput = styled.input<{ $status: 'idle' | 'correct' | 'wrong' }>`
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  font-family: inherit;
  color: white;
  background: rgba(15, 15, 26, 0.7);
  border: 1px solid
    ${({ $status }) =>
      $status === 'correct'
        ? 'rgba(52, 211, 153, 0.85)'
        : $status === 'wrong'
          ? 'rgba(248, 113, 113, 0.85)'
          : 'rgba(168, 85, 247, 0.4)'};
  box-shadow: ${({ $status }) =>
    $status === 'correct'
      ? '0 0 0 3px rgba(52, 211, 153, 0.16)'
      : $status === 'wrong'
        ? '0 0 0 3px rgba(248, 113, 113, 0.16)'
        : 'none'};
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    outline: none;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.22);
  }

  @media (max-width: 768px) {
    padding: 0.55rem 0.7rem;
    border-radius: 10px;
    font-size: 16px;
  }
`;

export const VerbCorrectAnswer = styled.span`
  font-size: 0.84rem;
  font-weight: 700;
  color: #6ee7b7;

  @media (max-width: 768px) {
    font-size: 0.76rem;
  }
`;

export const VerbActions = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 0.25rem;

  @media (max-width: 768px) {
    width: 100%;
    margin-top: 0.15rem;

    > button {
      width: 100%;
      min-height: 48px;
    }
  }
`;

export const EmptyReviewText = styled.p`
  width: 100%;
  text-align: left;
  margin: 0 0 1.25rem;
  font-size: 0.88rem;
  color: rgba(255, 255, 255, 0.55);
`;

export const CorrectItem = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 1rem;
  border-radius: 12px;
  background: rgba(52, 211, 153, 0.08);
  border: 1px solid rgba(52, 211, 153, 0.25);

  span {
    color: white;
    font-weight: 600;
  }

  strong {
    color: #6ee7b7;
    font-weight: 700;
    text-align: right;
  }
`;

/* ---------- Roadmap ---------- */
export const Timeline = styled.div`
  width: 100%;
  max-width: 760px;
  display: flex;
  flex-direction: column;
  animation: ${fadeIn} 0.6s ease-out;
`;

export const PhaseBlock = styled.section`
  display: flex;
  align-items: stretch;
  gap: 1.25rem;
`;

export const PhaseRail = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 36px;
  flex-shrink: 0;
  padding-top: 0.35rem;
`;

export const PhaseDot = styled.div<{ $completed: boolean }>`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 800;
  color: white;
  flex-shrink: 0;
  background: ${({ $completed }) =>
    $completed ? 'linear-gradient(135deg, #22d3ee, #34d399)' : 'rgba(99, 102, 241, 0.25)'};
  border: 2px solid ${({ $completed }) => ($completed ? '#34d399' : '#6366f1')};
  box-shadow: ${({ $completed }) =>
    $completed ? '0 0 18px rgba(52, 211, 153, 0.5)' : '0 0 18px rgba(99, 102, 241, 0.35)'};
`;

export const PhaseLine = styled.div`
  flex: 1;
  width: 2px;
  margin: 0.4rem 0;
  border-radius: 2px;
  background: linear-gradient(180deg, rgba(168, 85, 247, 0.65), rgba(99, 102, 241, 0.15));
`;

export const PhaseBody = styled.div`
  flex: 1;
  padding-bottom: 2.25rem;
`;

export const PhaseHeader = styled.header`
  margin-bottom: 0.9rem;
`;

export const PhaseKicker = styled.span`
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #a855f7;
  margin-bottom: 0.2rem;
`;

export const PhaseTitle = styled.h2`
  font-size: 1.4rem;
  font-weight: 800;
  color: white;
  margin: 0;
`;

export const PhaseSubtitle = styled.p`
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.55);
  margin: 0.2rem 0 0;
`;

export const StepList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const stepBase = css`
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 1rem 1.15rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  text-align: left;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  font-family: inherit;

  @media (max-width: 768px) {
    gap: 0.6rem;
    padding: 0.8rem 0.85rem;
  }
`;

export const StepCard = styled.button<{ $state: RoadmapStepState }>`
  ${stepBase}
  border: 2px solid transparent;
  cursor: pointer;

  ${({ $state }) =>
    $state === 'unlocked'
      ? css`
          border-color: #a855f7;
          background: rgba(168, 85, 247, 0.1);
          box-shadow: 0 0 22px -10px rgba(168, 85, 247, 0.9);

          &:hover {
            background: rgba(168, 85, 247, 0.18);
            transform: translateY(-2px);
            box-shadow: 0 0 28px -8px rgba(168, 85, 247, 1);
          }
        `
      : $state === 'in_progress'
        ? css`
            border-color: #f59e0b;
            background: rgba(245, 158, 11, 0.08);
            box-shadow: 0 0 22px -12px rgba(245, 158, 11, 0.9);

            &:hover {
              background: rgba(245, 158, 11, 0.14);
              transform: translateY(-2px);
            }
          `
        : $state === 'completed'
          ? css`
              border-color: #22d3ee;
              background: rgba(34, 211, 238, 0.08);

              &:hover {
                background: rgba(34, 211, 238, 0.14);
                transform: translateY(-2px);
              }
            `
          : css`
              border-color: rgba(255, 255, 255, 0.06);
              opacity: 0.55;
              cursor: not-allowed;
            `}
`;

export const StepNumber = styled.span<{ $state: RoadmapStepState }>`
  width: 34px;
  height: 34px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 800;
  color: white;
  background: ${({ $state }) => {
    if ($state === 'completed') return 'rgba(52, 211, 153, 0.2)';
    if ($state === 'in_progress') return 'rgba(245, 158, 11, 0.2)';
    if ($state === 'unlocked') return 'rgba(168, 85, 247, 0.25)';
    return 'rgba(255, 255, 255, 0.06)';
  }};
`;

export const StepBody = styled.div`
  flex: 1;
  min-width: 0;
`;

export const StepTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  /* La etiqueta de estado siempre va en la misma fila que el título */
  flex-wrap: nowrap;
  min-width: 0;
  width: 100%;

  @media (max-width: 768px) {
    gap: 0.4rem;
  }
`;

export const StepTitle = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: white;
  line-height: 1.25;
  overflow-wrap: break-word;

  @media (max-width: 768px) {
    font-size: 0.95rem;
    line-height: 1.2;
  }
`;

export const StateBadge = styled.span<{ $state: RoadmapStepState }>`
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  border: 1px solid transparent;
  color: ${({ $state }) => {
    if ($state === 'completed') return '#34d399';
    if ($state === 'in_progress') return '#fbbf24';
    if ($state === 'unlocked') return '#c084fc';
    return 'rgba(255, 255, 255, 0.5)';
  }};
  background: ${({ $state }) => {
    if ($state === 'completed') return 'rgba(52, 211, 153, 0.12)';
    if ($state === 'in_progress') return 'rgba(245, 158, 11, 0.12)';
    if ($state === 'unlocked') return 'rgba(168, 85, 247, 0.14)';
    return 'rgba(255, 255, 255, 0.04)';
  }};
  border-color: ${({ $state }) => {
    if ($state === 'completed') return 'rgba(52, 211, 153, 0.35)';
    if ($state === 'in_progress') return 'rgba(245, 158, 11, 0.35)';
    if ($state === 'unlocked') return 'rgba(168, 85, 247, 0.4)';
    return 'rgba(255, 255, 255, 0.08)';
  }};

  @media (max-width: 768px) {
    font-size: 0.6rem;
    letter-spacing: 0.05em;
    padding: 0.16rem 0.42rem;
  }
`;

export const StepDescription = styled.p`
  margin: 0.3rem 0 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.6);
`;

export const StepProgress = styled.div`
  margin-top: 0.6rem;
  max-width: 340px;
`;

export const StepProgressHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.3rem;
`;

export const StepProgressText = styled.span`
  font-size: 0.74rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.78);
`;

export const StepMastered = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  color: #c084fc;
`;

export const StepProgressTrack = styled.div`
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
`;

export const StepProgressPracticedFill = styled.div<{ $percentage: number }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: ${({ $percentage }) => Math.min(100, Math.max(0, $percentage))}%;
  border-radius: 999px;
  background: linear-gradient(90deg, #6366f1, #a855f7);
  transition: width 0.4s ease;
`;

export const StepProgressMasteredFill = styled.div<{ $percentage: number }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: ${({ $percentage }) => Math.min(100, Math.max(0, $percentage))}%;
  border-radius: 999px;
  background: linear-gradient(90deg, #22d3ee, #34d399);
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.6);
  transition: width 0.4s ease;
`;

export const StepIcon = styled.span<{ $state: RoadmapStepState }>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: ${({ $state }) => {
    if ($state === 'completed') return '#34d399';
    if ($state === 'in_progress') return '#fbbf24';
    if ($state === 'unlocked') return '#c084fc';
    return 'rgba(255, 255, 255, 0.35)';
  }};
`;
