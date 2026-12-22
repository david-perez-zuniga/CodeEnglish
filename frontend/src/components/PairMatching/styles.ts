import styled, { css, keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const selectionGlow = keyframes`
  0%, 100% {
    box-shadow:
      0 0 0 2px rgba(192, 132, 252, 0.95),
      0 0 24px rgba(168, 85, 247, 0.65);
  }
  50% {
    box-shadow:
      0 0 0 3px rgba(216, 180, 254, 1),
      0 0 36px rgba(168, 85, 247, 0.88);
  }
`;

const matchGlow = keyframes`
  0% {
    opacity: 1;
    transform: scale(1.04);
    box-shadow:
      0 0 0 2px rgba(52, 211, 153, 0.95),
      0 0 30px rgba(34, 211, 238, 0.78);
  }
  55% {
    opacity: 1;
    transform: scale(1);
    box-shadow:
      0 0 0 2px rgba(34, 211, 238, 0.95),
      0 0 42px rgba(34, 211, 238, 0.85);
  }
  100% {
    opacity: 0.45;
    transform: scale(1);
    box-shadow:
      0 0 0 2px rgba(52, 211, 153, 0.58),
      0 0 18px rgba(34, 211, 238, 0.35);
  }
`;

const mismatchShake = keyframes`
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-7px); }
  40% { transform: translateX(7px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
`;

export const GameShell = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.25rem 1.5rem 1.5rem;
  box-sizing: border-box;
  color: white;
  background:
    radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.18), transparent 55%),
    linear-gradient(135deg, #0f0f1a 0%, #15142a 55%, #0f0f1a 100%);
  overflow: hidden;

  @media (max-width: 768px) {
    padding: 0.85rem;
  }
`;

export const GameHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.14);
  border: 1px solid rgba(168, 85, 247, 0.32);
  color: #d8b4fe;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.25);
    color: white;
    transform: translateX(-2px);
  }
`;

export const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
  min-width: 190px;
`;

export const Title = styled.h1`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #f8fafc;
  text-shadow: 0 0 24px rgba(168, 85, 247, 0.45);

  svg {
    color: #c084fc;
  }

  @media (max-width: 768px) {
    font-size: 1.15rem;
  }
`;

export const Badges = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

export const Badge = styled.span<{ $accent?: boolean }>`
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  background: ${({ $accent }) =>
    $accent ? 'rgba(236, 72, 153, 0.16)' : 'rgba(99, 102, 241, 0.16)'};
  border: 1px solid
    ${({ $accent }) =>
      $accent ? 'rgba(236, 72, 153, 0.4)' : 'rgba(168, 85, 247, 0.32)'};
  color: ${({ $accent }) => ($accent ? '#f9a8d4' : '#c4b5fd')};
`;

export const HudBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.7rem 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(12px);
`;

export const HudBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  min-width: 64px;
`;

export const HudLabel = styled.span`
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;
  white-space: nowrap;
`;

export const HudValue = styled.strong<{ $accent?: boolean; $good?: boolean }>`
  font-size: 1.12rem;
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
  color: ${({ $accent, $good }) => {
    if ($good) return '#5eead4';
    if ($accent) return '#c084fc';
    return '#f8fafc';
  }};
`;

export const PlayArea = styled.div`
  position: relative;
  flex: 1;
  min-height: 440px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 22px;
  border: 1px solid rgba(99, 102, 241, 0.2);
  background:
    radial-gradient(circle at 50% 105%, rgba(168, 85, 247, 0.18), transparent 55%),
    linear-gradient(180deg, rgba(15, 15, 26, 0.82), rgba(20, 18, 40, 0.94));
  box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.4);
  overflow: hidden;
`;

export const Board = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 0.75rem;
  box-sizing: border-box;

  @media (max-width: 640px) {
    gap: 0.5rem;
    padding: 0.45rem;
  }
`;

export const Card = styled.button<{
  $selected: boolean;
  $matched: boolean;
  $mismatch: boolean;
  $meaning: boolean;
}>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  width: 100%;
  min-height: 92px;
  padding: 0.75rem 0.6rem;
  border-radius: 16px;
  box-sizing: border-box;
  text-align: center;
  color: #f8fafc;
  cursor: pointer;
  user-select: none;
  background: ${({ $meaning }) =>
    $meaning
      ? 'linear-gradient(160deg, rgba(34, 211, 238, 0.12), rgba(30, 27, 58, 0.9))'
      : 'linear-gradient(160deg, rgba(99, 102, 241, 0.16), rgba(24, 22, 46, 0.92))'};
  border: 1px solid
    ${({ $meaning }) =>
      $meaning ? 'rgba(34, 211, 238, 0.34)' : 'rgba(168, 85, 247, 0.34)'};
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease,
    background 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: rgba(168, 85, 247, 0.7);
    box-shadow:
      0 10px 26px rgba(0, 0, 0, 0.4),
      0 0 22px rgba(168, 85, 247, 0.25);
  }

  &:focus-visible {
    outline: 2px solid #c084fc;
    outline-offset: 2px;
  }

  &:disabled {
    cursor: default;
  }

  ${({ $selected }) =>
    $selected &&
    css`
      border-color: #c084fc;
      background: linear-gradient(160deg, rgba(168, 85, 247, 0.34), rgba(99, 102, 241, 0.2));
      animation: ${selectionGlow} 1.1s ease-in-out infinite;
      z-index: 3;
    `}

  ${({ $matched }) =>
    $matched &&
    css`
      border-color: rgba(52, 211, 153, 0.9);
      background: linear-gradient(160deg, rgba(16, 185, 129, 0.24), rgba(34, 211, 238, 0.18));
      animation: ${matchGlow} 0.55s ease-out forwards;
      cursor: default;
      pointer-events: none;
    `}

  ${({ $mismatch }) =>
    $mismatch &&
    css`
      border-color: #f87171;
      background: linear-gradient(160deg, rgba(248, 113, 113, 0.22), rgba(239, 68, 68, 0.12));
      box-shadow:
        0 0 0 2px rgba(248, 113, 113, 0.65),
        0 0 22px rgba(239, 68, 68, 0.45);
      animation: ${mismatchShake} 0.42s ease-in-out;
      cursor: default;
    `}

  @media (max-width: 640px) {
    min-height: 78px;
    padding: 0.55rem 0.4rem;
    border-radius: 12px;
  }
`;

export const CardText = styled.span`
  font-size: clamp(0.78rem, 1.6vw, 0.98rem);
  font-weight: 800;
  line-height: 1.25;
  overflow-wrap: anywhere;
`;

export const CardHint = styled.span`
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #67e8f9;
`;

export const CenterMessage = styled.p`
  margin: 0;
  padding: 1rem;
  color: #94a3b8;
  font-size: 0.98rem;
  font-weight: 600;
  text-align: center;
`;

export const Overlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(9, 9, 18, 0.72);
  backdrop-filter: blur(8px);
  z-index: 20;
  animation: ${fadeIn} 0.25s ease-out;
`;

export const OverlayCard = styled.div`
  width: min(430px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  padding: 1.75rem;
  border-radius: 22px;
  background: linear-gradient(160deg, rgba(29, 28, 54, 0.98), rgba(16, 15, 30, 0.98));
  border: 1px solid rgba(168, 85, 247, 0.38);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.55),
    0 0 42px rgba(168, 85, 247, 0.18);
  text-align: center;
  box-sizing: border-box;
`;

export const OverlayTitle = styled.h2`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  color: #f5f3ff;

  svg {
    color: #c084fc;
  }
`;

export const OverlayText = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.92rem;
`;

export const FinalScore = styled.div`
  font-size: 3rem;
  font-weight: 900;
  line-height: 1;
  background: linear-gradient(135deg, #818cf8, #c084fc, #f472b6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

export const HighScoreLine = styled.div`
  color: #c4b5fd;
  font-size: 0.92rem;
  font-weight: 700;
`;

export const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
  width: 100%;
  margin: 0.4rem 0 0.5rem;
`;

export const Stat = styled.div<{ $tone?: 'good' | 'bad' }>`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.65rem 0.5rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);

  span {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #94a3b8;
  }

  strong {
    font-size: 1.25rem;
    font-weight: 800;
    color: ${({ $tone }) => {
      if ($tone === 'good') return '#5eead4';
      if ($tone === 'bad') return '#fb7185';
      return '#f8fafc';
    }};
  }
`;

export const OverlayActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  flex-wrap: wrap;
  width: 100%;
  margin-top: 0.4rem;
`;

export const PrimaryButton = styled.button`
  padding: 0.8rem 1.2rem;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: white;
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(168, 85, 247, 0.45);
  }
`;

export const SecondaryButton = styled.button`
  padding: 0.8rem 1.2rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.14);
  border: 1px solid rgba(168, 85, 247, 0.35);
  color: #d8b4fe;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.25);
    color: white;
    transform: translateY(-2px);
  }
`;
