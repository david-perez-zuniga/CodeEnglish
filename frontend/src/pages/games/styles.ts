import styled, { keyframes } from 'styled-components';
import { Link } from 'react-router-dom';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const GamesPage = styled.div`
  min-height: 100vh;
  width: 100%;
  position: relative;
  overflow-x: hidden;
  box-sizing: border-box;
  padding: 2rem 1.5rem 3rem;
  color: white;
  background:
    radial-gradient(circle at 15% 10%, rgba(99, 102, 241, 0.14), transparent 42%),
    radial-gradient(circle at 85% 80%, rgba(168, 85, 247, 0.14), transparent 46%),
    #0f0f1a;

  @media (max-width: 768px) {
    padding: 1.25rem 1rem 2.5rem;
  }
`;

export const Content = styled.main`
  max-width: 1180px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  position: relative;
  z-index: 1;
  animation: ${fadeIn} 0.55s ease-out;
`;

export const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const DashboardLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  border-radius: 12px;
  background: rgba(99, 102, 241, 0.14);
  border: 1px solid rgba(99, 102, 241, 0.32);
  color: #a5b4fc;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(99, 102, 241, 0.25);
    color: white;
    transform: translateX(-2px);
  }
`;

export const PageHeading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

export const PageTitle = styled.h1`
  margin: 0;
  font-size: clamp(1.8rem, 4vw, 2.4rem);
  font-weight: 800;
  line-height: 1.1;
  color: #f8fafc;

  span {
    background: linear-gradient(135deg, #818cf8, #c084fc, #f472b6);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
`;

export const PageSubtitle = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.98rem;
  line-height: 1.5;
`;

export const GameGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.4rem;
  align-items: start;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

export const GameCard = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.6rem;
  border-radius: 24px;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(168, 85, 247, 0.28);
  box-shadow:
    0 20px 55px rgba(0, 0, 0, 0.35),
    0 0 40px rgba(168, 85, 247, 0.08);
  backdrop-filter: blur(14px);

  @media (max-width: 768px) {
    padding: 1.2rem;
  }
`;

export const CardTop = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
`;

export const GameIcon = styled.div`
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(168, 85, 247, 0.3));
  border: 1px solid rgba(168, 85, 247, 0.4);
  box-shadow: 0 0 24px rgba(168, 85, 247, 0.25);

  svg {
    color: #d8b4fe;
  }
`;

export const CardCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const GameTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

export const GameTitle = styled.h2`
  margin: 0;
  font-size: 1.45rem;
  font-weight: 800;
  color: #f8fafc;
`;

export const GameTag = styled.span`
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f0abfc;
  background: rgba(236, 72, 153, 0.14);
  border: 1px solid rgba(236, 72, 153, 0.35);
`;

export const GameDescription = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.55;
`;

export const SetupGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 1rem;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const SetupBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
`;

export const SetupLabel = styled.span`
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;
`;

export const ChoiceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

export const ChoiceButton = styled.button<{ $active: boolean }>`
  padding: 0.5rem 0.85rem;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  color: ${({ $active }) => ($active ? 'white' : '#cbd5e1')};
  background: ${({ $active }) =>
    $active ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255, 255, 255, 0.04)'};
  border: 1px solid
    ${({ $active }) => ($active ? 'rgba(196, 181, 253, 0.65)' : 'rgba(255, 255, 255, 0.08)')};
  box-shadow: ${({ $active }) =>
    $active ? '0 8px 20px rgba(99, 102, 241, 0.32)' : 'none'};

  &:hover {
    color: white;
    border-color: rgba(168, 85, 247, 0.55);
  }
`;

export const PoolChip = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 0.85rem;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  color: white;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  border: 1px solid rgba(196, 181, 253, 0.65);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.32);
`;

export const ScoreRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.95rem 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.07);
`;

export const ScoreMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;

  svg {
    color: #facc15;
  }
`;

export const ScoreInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;

  span {
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #94a3b8;
  }

  strong {
    font-size: 0.88rem;
    color: #e2e8f0;
  }
`;

export const ScoreGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const ScoreDivider = styled.span`
  width: 1px;
  height: 34px;
  background: rgba(255, 255, 255, 0.08);

  @media (max-width: 700px) {
    display: none;
  }
`;

export const ScoreValue = styled.strong`
  font-size: 1.65rem;
  font-weight: 900;
  line-height: 1;
  background: linear-gradient(135deg, #fde68a, #f472b6, #c084fc);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

export const PlayButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  align-self: flex-start;
  padding: 0.85rem 1.6rem;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: white;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(99, 102, 241, 0.38);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 34px rgba(168, 85, 247, 0.48);
  }

  @media (max-width: 700px) {
    width: 100%;
  }
`;
