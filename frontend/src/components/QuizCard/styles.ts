import styled from 'styled-components';

export const QuizContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
`;

export const PromptLabel = styled.p`
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.55);
  margin: 0 0 8px;
`;

export const OptionsGrid = styled.div`
  display: grid;
  gap: 12px;
  width: 100%;
  margin-top: 22px;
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
`;

export const FeedbackText = styled.p<{ $correct: boolean }>`
  margin: 18px 0 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ $correct }) => ($correct ? '#86efac' : '#fca5a5')};
`;

export const NextButton = styled.button`
  margin-top: 16px;
  padding: 12px 26px;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
`;

export const TimerContainer = styled.div`
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  margin-bottom: 1rem;
  overflow: hidden;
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
