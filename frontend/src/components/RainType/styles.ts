import styled, { css, keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const explode = keyframes`
  0% {
    opacity: 1;
    transform: scale(1);
    filter: drop-shadow(0 0 10px rgba(168, 85, 247, 0.9));
  }
  55% {
    opacity: 0.9;
    transform: scale(1.22);
    filter: drop-shadow(0 0 28px rgba(236, 72, 153, 1));
  }
  100% {
    opacity: 0;
    transform: scale(0.35);
    filter: drop-shadow(0 0 44px rgba(168, 85, 247, 0));
  }
`;

const lockPulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 0 1px rgba(168, 85, 247, 0.75), 0 0 18px rgba(168, 85, 247, 0.4);
  }
  50% {
    box-shadow: 0 0 0 2px rgba(236, 72, 153, 0.95), 0 0 28px rgba(236, 72, 153, 0.6);
  }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
`;

const glowShift = keyframes`
  0%, 100% { opacity: 0.75; }
  50% { opacity: 1; }
`;

export const GameShell = styled.div`
  height: var(--rain-vh, 100dvh);
  min-height: 0;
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
    /* Descuenta la barra superior y las pestañas inferiores de la app para
       caber exactamente en el área visible (incluso con el teclado abierto). */
    height: calc(
      var(--rain-vh, 100dvh) - 118px - env(safe-area-inset-top) - env(safe-area-inset-bottom)
    );
    padding: 0.35rem 0.55rem 0.4rem;
    gap: 0.3rem;
  }
`;

export const GameHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    justify-content: space-between;
    gap: 0.55rem;
  }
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

  .back-short {
    display: none;
  }

  @media (max-width: 768px) {
    flex-shrink: 0;
    gap: 0.25rem;
    padding: 0.3rem 0.5rem;
    border-radius: 10px;
    font-size: 0.74rem;

    .back-full {
      display: none;
    }

    .back-short {
      display: inline;
    }
  }
`;

export const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
  min-width: 190px;

  @media (max-width: 768px) {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 0.3rem;
    min-width: 0;
  }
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
    gap: 0.35rem;
    font-size: 1.02rem;
    white-space: nowrap;

    svg {
      width: 17px;
      height: 17px;
    }
  }
`;

export const Badges = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  flex-wrap: wrap;

  /* En móvil el encabezado queda solo con Back, título y Best */
  @media (max-width: 768px) {
    display: none;
  }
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

  @media (max-width: 768px) {
    padding: 0.1rem 0.38rem;
    font-size: 0.58rem;
    white-space: nowrap;
  }
`;

export const HighScorePill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 0.85rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fde68a;
  font-size: 0.82rem;
  font-weight: 800;
  white-space: nowrap;

  svg {
    color: #facc15;
  }

  @media (max-width: 768px) {
    flex-shrink: 0;
    gap: 0.22rem;
    padding: 0.3rem 0.45rem;
    border-radius: 10px;
    font-size: 0.68rem;

    svg {
      width: 13px;
      height: 13px;
    }
  }
`;

export const HudBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 0.75rem;
  padding: 0.7rem 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(12px);

  @media (max-width: 768px) {
    flex-shrink: 0;
    gap: 0.3rem;
    padding: 0.28rem 0.45rem;
    border-radius: 12px;
  }
`;

export const HudBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  min-width: 64px;

  @media (max-width: 768px) {
    gap: 0.05rem;
    min-width: 0;
    flex: 1;
  }
`;

export const HudLabel = styled.span`
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;

  @media (max-width: 768px) {
    font-size: 0.55rem;
    letter-spacing: 0.05em;
  }
`;

export const HudValue = styled.strong<{ $accent?: boolean }>`
  font-size: 1.12rem;
  font-weight: 800;
  color: ${({ $accent }) => ($accent ? '#c084fc' : '#f8fafc')};
  line-height: 1.1;

  @media (max-width: 768px) {
    font-size: 0.9rem;
  }
`;

export const LivesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.2rem;
  height: 1.3rem;

  @media (max-width: 768px) {
    gap: 0.1rem;
    height: 0.95rem;

    svg {
      width: 13px;
      height: 13px;
    }
  }
`;

export const PlayArea = styled.div`
  position: relative;
  flex: 1;
  min-height: 360px;
  border-radius: 22px;
  border: 1px solid rgba(99, 102, 241, 0.2);
  background:
    radial-gradient(circle at 50% 105%, rgba(168, 85, 247, 0.18), transparent 55%),
    linear-gradient(180deg, rgba(15, 15, 26, 0.82), rgba(20, 18, 40, 0.94));
  box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.4);
  overflow: hidden;

  @media (max-width: 768px) {
    flex: 1 1 0;
    min-height: 0;
    border-radius: 16px;
  }
`;

export const Baseline = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 90%;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, #ef4444, #a855f7, #ef4444);
  box-shadow:
    0 0 16px rgba(239, 68, 68, 0.75),
    0 0 36px rgba(168, 85, 247, 0.65);
  animation: ${glowShift} 2.2s ease-in-out infinite;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 120px;
    background: linear-gradient(180deg, transparent, rgba(168, 85, 247, 0.12));
    pointer-events: none;

    @media (max-width: 768px) {
      height: 48px;
    }
  }
`;

export const FallingWord = styled.div<{
  $x: number;
  $y: number;
  $destroyed: boolean;
  $locked: boolean;
}>`
  position: absolute;
  left: ${({ $x }) => `${$x}%`};
  top: ${({ $y }) => `${$y}%`};
  padding: 0.38rem 0.78rem;
  border-radius: 12px;
  background: rgba(20, 20, 36, 0.88);
  border: 1px solid
    ${({ $locked }) => ($locked ? 'rgba(244, 114, 182, 0.95)' : 'rgba(168, 85, 247, 0.4)')};
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.38);
  color: #f8fafc;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
  will-change: top, transform;
  z-index: 4;

  animation: ${({ $destroyed, $locked }) => {
    if ($destroyed) {
      return css`${explode} 0.34s ease-out forwards`;
    }
    if ($locked) {
      return css`${lockPulse} 0.9s ease-in-out infinite`;
    }
    return 'none';
  }};

  ${({ $destroyed }) =>
    $destroyed &&
    css`
      border-color: #f472b6;
      background: rgba(168, 85, 247, 0.4);
      z-index: 8;
    `}

  @media (max-width: 768px) {
    padding: 0.22rem 0.5rem;
    border-radius: 9px;
    font-size: 0.82rem;
  }
`;

export const CenterMessage = styled.p`
  position: absolute;
  top: 46%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  color: #94a3b8;
  font-size: 0.98rem;
  font-weight: 600;
  text-align: center;
  pointer-events: none;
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
  max-height: 100%;
  overflow-y: auto;
  background: linear-gradient(160deg, rgba(29, 28, 54, 0.98), rgba(16, 15, 30, 0.98));
  border: 1px solid rgba(168, 85, 247, 0.38);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.55),
    0 0 42px rgba(168, 85, 247, 0.18);
  text-align: center;
  box-sizing: border-box;
`;

export const OverlayTitle = styled.h2`
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  color: #f5f3ff;

  @media (max-width: 768px) {
    font-size: 1.25rem;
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

export const Stat = styled.div<{ $tone: 'correct' | 'failed' }>`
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
    color: ${({ $tone }) => ($tone === 'correct' ? '#34d399' : '#fb7185')};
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

export const InputBar = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;

  @media (max-width: 768px) {
    flex-shrink: 0;
    gap: 0.15rem;
  }
`;

export const AnswerInput = styled.input<{ $error: boolean }>`
  width: 100%;
  max-width: 620px;
  padding: 0.85rem 1.1rem;
  border-radius: 14px;
  border: 1px solid
    ${({ $error }) => ($error ? 'rgba(251, 113, 133, 0.9)' : 'rgba(168, 85, 247, 0.38)')};
  background: rgba(20, 20, 35, 0.88);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
  outline: none;
  box-sizing: border-box;
  box-shadow: ${({ $error }) =>
    $error ? '0 0 0 3px rgba(251, 113, 133, 0.18)' : '0 0 24px rgba(99, 102, 241, 0.14)'};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: #64748b;
    font-weight: 500;
  }

  &:focus {
    border-color: ${({ $error }) => ($error ? '#fb7185' : '#a855f7')};
    box-shadow: ${({ $error }) =>
      $error
        ? '0 0 0 3px rgba(251, 113, 133, 0.22)'
        : '0 0 0 3px rgba(168, 85, 247, 0.18), 0 0 28px rgba(168, 85, 247, 0.25)'};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  animation: ${({ $error }) => ($error ? css`${shake} 0.25s ease` : 'none')};

  @media (max-width: 768px) {
    padding: 0.58rem 0.7rem;
    border-radius: 12px;
    font-size: 16px;
  }
`;

export const InputHint = styled.span`
  font-size: 0.78rem;
  color: #64748b;
  text-align: center;

  @media (max-width: 768px) {
    display: none;
  }
`;
