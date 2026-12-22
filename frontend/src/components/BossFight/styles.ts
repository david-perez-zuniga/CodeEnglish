import styled, { css, keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

// shake: container reaction when the boss counterattacks.
const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-9px) rotate(-0.4deg); }
  30% { transform: translateX(8px) rotate(0.4deg); }
  45% { transform: translateX(-7px); }
  60% { transform: translateX(6px); }
  75% { transform: translateX(-4px); }
`;

// flash-hit: brief flash over the boss health bar on a correct hit.
const flashHit = keyframes`
  0% { opacity: 0.85; }
  100% { opacity: 0; }
`;

// damage-float: floating damage number rising from the boss health bar.
const damageFloat = keyframes`
  0% { opacity: 0; transform: translateY(8px) scale(0.85); }
  25% { opacity: 1; transform: translateY(-4px) scale(1.05); }
  100% { opacity: 0; transform: translateY(-42px) scale(1); }
`;

const criticalPop = keyframes`
  0% { opacity: 0; transform: translate(-50%, 10px) scale(0.7) rotate(-3deg); }
  35% { opacity: 1; transform: translate(-50%, -4px) scale(1.12) rotate(2deg); }
  100% { opacity: 0; transform: translate(-50%, -26px) scale(1) rotate(0deg); }
`;

const pulseGlow = keyframes`
  0%, 100% { opacity: 0.75; }
  50% { opacity: 1; }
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
    radial-gradient(circle at 50% 0%, rgba(168, 85, 247, 0.22), transparent 55%),
    radial-gradient(circle at 15% 85%, rgba(239, 68, 68, 0.12), transparent 45%),
    linear-gradient(135deg, #0f0f1a 0%, #171227 55%, #0f0f1a 100%);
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
  text-shadow: 0 0 24px rgba(236, 72, 153, 0.45);

  svg {
    color: #f472b6;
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
`;

export const Stage = styled.div<{ $shaking: boolean }>`
  position: relative;
  flex: 1;
  min-height: 540px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  box-sizing: border-box;
  border-radius: 24px;
  border: 1px solid rgba(168, 85, 247, 0.26);
  background:
    radial-gradient(circle at 50% 0%, rgba(239, 68, 68, 0.12), transparent 48%),
    radial-gradient(circle at 50% 110%, rgba(168, 85, 247, 0.22), transparent 55%),
    linear-gradient(180deg, rgba(15, 15, 26, 0.86), rgba(20, 18, 40, 0.96));
  box-shadow: inset 0 0 80px rgba(0, 0, 0, 0.42);
  overflow: hidden;
  animation: ${({ $shaking }) =>
    $shaking ? css`${shake} 0.42s ease-in-out` : 'none'};

  @media (max-width: 768px) {
    min-height: 500px;
    padding: 0.85rem;
    border-radius: 18px;
  }
`;

export const CenterMessage = styled.p`
  margin: auto;
  padding: 1rem;
  color: #94a3b8;
  font-size: 0.98rem;
  font-weight: 600;
  text-align: center;
`;

export const ErrorCard = styled.div`
  margin: auto;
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

export const BossPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem 1.15rem;
  border-radius: 18px;
  background: linear-gradient(160deg, rgba(239, 68, 68, 0.1), rgba(24, 22, 46, 0.82));
  border: 1px solid rgba(244, 114, 182, 0.28);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.32);
`;

export const BossNameRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const BossName = styled.h2`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: clamp(1.05rem, 2.4vw, 1.35rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  color: #fdf2f8;
  text-shadow: 0 0 20px rgba(244, 114, 182, 0.5);

  svg {
    color: #f472b6;
  }
`;

export const BossHpText = styled.strong`
  font-size: 1.05rem;
  font-weight: 900;
  color: #fda4af;
  white-space: nowrap;
`;

export const BossBarTrack = styled.div`
  position: relative;
  height: 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.55);
`;

export const BossBarFill = styled.div<{ $hp: number }>`
  height: 100%;
  width: ${({ $hp }) => `${Math.max(0, Math.min(100, $hp))}%`};
  border-radius: 999px;
  background: linear-gradient(90deg, #be123c, #ec4899 55%, #c084fc);
  box-shadow:
    0 0 16px rgba(236, 72, 153, 0.65),
    0 0 30px rgba(168, 85, 247, 0.4);
  transition: width 0.32s ease;
  animation: ${pulseGlow} 2.4s ease-in-out infinite;
`;

export const BossHitFlash = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.85), rgba(253, 164, 175, 0.75));
  pointer-events: none;
  animation: ${flashHit} 0.32s ease-out forwards;
`;

export const DamageFloat = styled.span`
  position: absolute;
  top: -20px;
  right: 10px;
  font-size: 0.86rem;
  font-weight: 900;
  color: #fecdd3;
  text-shadow: 0 0 14px rgba(244, 63, 94, 0.9);
  pointer-events: none;
  animation: ${damageFloat} 0.7s ease-out forwards;
`;

export const PlayerBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.7rem 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(12px);
`;

export const PlayerStat = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  min-width: 70px;
`;

export const PlayerLabel = styled.span`
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;
  white-space: nowrap;
`;

export const PlayerValue = styled.strong<{ $accent?: boolean }>`
  font-size: 1.15rem;
  font-weight: 900;
  line-height: 1.1;
  color: ${({ $accent }) => ($accent ? '#c084fc' : '#f8fafc')};
`;

export const HeartsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  height: 1.35rem;
`;

export const PromptPanel = styled.section`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  padding: 1.4rem 1rem;
  border-radius: 20px;
  background: linear-gradient(170deg, rgba(99, 102, 241, 0.12), rgba(24, 22, 46, 0.86));
  border: 1px solid rgba(168, 85, 247, 0.24);
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.35);
  text-align: center;
`;

export const PhaseChips = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  flex-wrap: wrap;
`;

export const PhaseChip = styled.span<{ $active: boolean }>`
  padding: 0.32rem 0.75rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition: all 0.2s ease;
  color: ${({ $active }) => ($active ? 'white' : '#94a3b8')};
  background: ${({ $active }) =>
    $active ? 'linear-gradient(135deg, #ec4899, #8b5cf6)' : 'rgba(255, 255, 255, 0.04)'};
  border: 1px solid
    ${({ $active }) =>
      $active ? 'rgba(253, 164, 175, 0.7)' : 'rgba(255, 255, 255, 0.08)'};
  box-shadow: ${({ $active }) =>
    $active ? '0 0 20px rgba(236, 72, 153, 0.4)' : 'none'};
`;

export const PromptMeaning = styled.div`
  font-size: clamp(2rem, 6vw, 3rem);
  font-weight: 900;
  line-height: 1.05;
  background: linear-gradient(135deg, #f8fafc, #c4b5fd 60%, #f9a8d4);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

export const PromptInstruction = styled.p`
  margin: 0;
  color: #cbd5e1;
  font-size: 0.95rem;
  font-weight: 700;
`;

export const PromptContext = styled.span`
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #a5b4fc;
  font-size: 0.78rem;
  font-weight: 700;
`;

export const RevealBox = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.9rem;
  border-radius: 12px;
  background: rgba(244, 63, 94, 0.14);
  border: 1px solid rgba(244, 63, 94, 0.42);
  color: #fecdd3;
  animation: ${fadeIn} 0.2s ease-out;

  span {
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #fda4af;
  }

  strong {
    font-size: 1.05rem;
    font-weight: 900;
    color: #fff1f2;
  }
`;

export const CriticalBurst = styled.div`
  position: absolute;
  top: 34%;
  left: 50%;
  z-index: 15;
  transform: translateX(-50%);
  font-size: clamp(1.6rem, 4.5vw, 2.6rem);
  font-weight: 900;
  letter-spacing: 0.04em;
  color: #fde68a;
  text-shadow:
    0 0 18px rgba(250, 204, 21, 0.85),
    0 0 38px rgba(236, 72, 153, 0.75);
  white-space: nowrap;
  pointer-events: none;
  animation: ${criticalPop} 0.6s ease-out forwards;
`;

export const InputBar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
`;

export const AnswerInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 0.95rem 1.1rem;
  border-radius: 14px;
  background: rgba(15, 15, 26, 0.82);
  border: 1px solid rgba(168, 85, 247, 0.4);
  color: #f8fafc;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  outline: none;
  transition: all 0.18s ease;

  &::placeholder {
    color: #64748b;
    font-weight: 600;
  }

  &:focus {
    border-color: #c084fc;
    box-shadow:
      0 0 0 2px rgba(192, 132, 252, 0.35),
      0 0 24px rgba(168, 85, 247, 0.35);
  }

  &:disabled {
    opacity: 0.62;
    cursor: not-allowed;
  }
`;

export const InputHint = styled.span`
  font-size: 0.76rem;
  font-weight: 600;
  color: #94a3b8;
  text-align: center;
`;

export const Overlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(9, 9, 18, 0.74);
  backdrop-filter: blur(8px);
  z-index: 20;
  animation: ${fadeIn} 0.25s ease-out;
`;

export const OverlayCard = styled.div`
  width: min(480px, 100%);
  max-height: calc(100% - 0.5rem);
  overflow-y: auto;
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

  @media (max-width: 520px) {
    padding: 1.25rem;
  }
`;

export const OverlayTitle = styled.h2`
  margin: 0;
  font-size: clamp(1.5rem, 5vw, 1.9rem);
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #f5f3ff;
`;

export const FlawlessBadge = styled.span`
  padding: 0.28rem 0.8rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #fef9c3;
  background: rgba(250, 204, 21, 0.16);
  border: 1px solid rgba(250, 204, 21, 0.55);
  box-shadow: 0 0 22px rgba(250, 204, 21, 0.35);
`;

export const OverlayText = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.92rem;
`;

export const StatsRow = styled.div<{ $columns?: number }>`
  display: grid;
  grid-template-columns: repeat(
    ${({ $columns }) => $columns ?? 2},
    minmax(0, 1fr)
  );
  gap: 0.7rem;
  width: 100%;
  margin: 0.4rem 0 0.2rem;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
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
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #94a3b8;
  }

  strong {
    font-size: 1.25rem;
    font-weight: 900;
    color: ${({ $tone }) => {
      if ($tone === 'good') return '#5eead4';
      if ($tone === 'bad') return '#fb7185';
      return '#f8fafc';
    }};
  }
`;

export const FailedSection = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  text-align: left;
`;

export const FailedHeading = styled.span`
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;
`;

export const FailedList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-height: 190px;
  overflow-y: auto;
  padding-right: 0.15rem;
`;

export const FailedItem = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.4rem;
  padding: 0.55rem 0.65rem;
  border-radius: 12px;
  background: rgba(244, 63, 94, 0.08);
  border: 1px solid rgba(244, 63, 94, 0.24);
`;

export const FailedForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;

  em {
    font-style: normal;
    font-size: 0.6rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #94a3b8;
  }

  strong {
    font-size: 0.82rem;
    font-weight: 800;
    color: #fecdd3;
    overflow-wrap: anywhere;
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
