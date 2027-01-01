import styled from 'styled-components';
import { CardContainer, MainWord, PhaseBadge } from '../StudyShared';

export const QuizContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;

  @media (max-width: 768px) {
    max-width: 100%;
  }
`;

export const CompactPhaseBadge = styled(PhaseBadge)`
  @media (max-width: 768px) {
    margin-bottom: 0.55rem;
    padding: 0.32rem 0.7rem;
    font-size: 0.72rem;
  }
`;

export const CompactCard = styled(CardContainer)`
  @media (max-width: 768px) {
    padding: 1.05rem 1rem;
    border-radius: 18px;
    min-height: 90px;
    justify-content: center;
  }
`;

export const CompactMainWord = styled(MainWord)`
  @media (max-width: 768px) {
    font-size: 1.9rem;
    line-height: 1.15;
    margin-bottom: 0;
  }
`;

export const PromptLabel = styled.p`
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.55);
  margin: 0 0 8px;

  @media (max-width: 768px) {
    font-size: 0.72rem;
    margin: 0 0 4px;
  }
`;

export const OptionsGrid = styled.div`
  display: grid;
  gap: 12px;
  width: 100%;
  margin-top: 22px;

  @media (max-width: 768px) {
    gap: 8px;
    margin-top: 10px;
  }
`;

export const OptionButton = styled.button<{ $state: 'idle' | 'correct' | 'wrong' | 'dim' }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 1.05rem;
  font-weight: 600;
  text-align: left;
  cursor: ${({ disabled }) => (disabled ? 'default' : 'pointer')};
  transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
  color: #fff;
  border: 1px solid
    ${({ $state }) =>
      $state === 'correct'
        ? 'rgba(34, 197, 94, 0.9)'
        : $state === 'wrong'
          ? 'rgba(239, 68, 68, 0.9)'
          : 'rgba(255, 255, 255, 0.18)'};
  background: ${({ $state }) =>
    $state === 'correct'
      ? 'rgba(34, 197, 94, 0.22)'
      : $state === 'wrong'
        ? 'rgba(239, 68, 68, 0.22)'
        : $state === 'dim'
          ? 'rgba(255, 255, 255, 0.04)'
          : 'rgba(255, 255, 255, 0.08)'};
  opacity: ${({ $state }) => ($state === 'dim' ? 0.5 : 1)};

  ${({ disabled }) => !disabled && `&:hover { transform: translateY(-2px); border-color: rgba(99, 102, 241, 0.8); }`}

  @media (max-width: 768px) {
    padding: 11px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
  }
`;

export const ResultSlot = styled.div<{ $visible: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 96px;
  margin-top: 6px;
  visibility: ${({ $visible }) => ($visible ? 'visible' : 'hidden')};
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  transition: opacity 0.15s ease;

  @media (max-width: 768px) {
    min-height: 104px;
    margin-top: 2px;
  }
`;

export const FeedbackText = styled.p<{ $correct: boolean }>`
  margin: 18px 0 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ $correct }) => ($correct ? '#86efac' : '#fca5a5')};

  @media (max-width: 768px) {
    margin: 8px 0 0;
    font-size: 0.9rem;
  }
`;

export const NextButton = styled.button`
  margin-top: 12px;
  padding: 12px 26px;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  box-shadow: 0 8px 20px -8px rgba(99, 102, 241, 0.8);
  transition: transform 0.15s ease, box-shadow 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 12px 26px -8px rgba(168, 85, 247, 0.95);
  }

  &:disabled {
    cursor: default;
  }

  @media (max-width: 768px) {
    width: 100%;
    min-height: 54px;
    margin-top: 6px;
    padding: 0.95rem 1.25rem;
    border-radius: 16px;
    font-size: 1.08rem;
    font-weight: 800;
    letter-spacing: 0.01em;
  }
`;

export const QuizTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-bottom: 1rem;

  @media (max-width: 768px) {
    gap: 8px;
    margin-bottom: 0.55rem;
  }
`;

export const ProgressCounter = styled.span`
  flex-shrink: 0;
  min-width: 52px;
  text-align: right;
  font-size: 0.88rem;
  font-weight: 800;
  color: #f5d0fe;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
`;

export const TimerContainer = styled.div`
  flex: 1;
  min-width: 0;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;

  @media (max-width: 768px) {
    height: 5px;
  }
`;

export const TimerBar = styled.div<{ $percentage: number; $isWarning: boolean }>`
  height: 100%;
  width: ${({ $percentage }) => $percentage}%;
  background: ${({ $isWarning }) =>
    $isWarning
      ? 'linear-gradient(90deg, #ef4444, #f97316)'
      : 'linear-gradient(90deg, #6366f1, #a855f7)'};
  border-radius: 3px;
  transition: width 0.1s linear, background 0.3s ease;
`;
