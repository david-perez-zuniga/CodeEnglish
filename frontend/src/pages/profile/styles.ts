import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { fadeIn } from '../../components/StudyShared';

export const PageContent = styled.div`
  width: 100%;
  max-width: 1080px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  animation: ${fadeIn} 0.6s ease-out;
`;

export const Section = styled.section`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const SectionTitle = styled.h2`
  margin: 0;
  color: white;
  font-size: 1.25rem;
  font-weight: 700;
`;

export const SectionSubtitle = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.5;
`;

export const ProfileCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.75rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);

  @media (max-width: 768px) {
    padding: 1.25rem;
  }
`;

export const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const Avatar = styled.div`
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(168, 85, 247, 0.35));
  border: 1px solid rgba(168, 85, 247, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c084fc;
`;

export const ProfileName = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;

  h3 {
    margin: 0;
    color: white;
    font-size: 1.2rem;
    font-weight: 700;
    word-break: break-word;
  }

  span {
    color: #a855f7;
    font-size: 0.85rem;
    font-weight: 600;
    word-break: break-word;
  }
`;

export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.9rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.85rem 1rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);

  svg {
    color: #a855f7;
    flex-shrink: 0;
  }

  div {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  span {
    color: #94a3b8;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  strong {
    color: white;
    font-size: 0.92rem;
    font-weight: 600;
    word-break: break-word;
  }
`;

export const ModuleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.25rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const ModuleCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.5rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: rgba(168, 85, 247, 0.08);
    border-color: rgba(168, 85, 247, 0.4);
    box-shadow: 0 14px 32px -18px rgba(168, 85, 247, 0.9);
  }
`;

export const ModuleTitle = styled.h3`
  margin: 0;
  color: white;
  font-size: 1.05rem;
  font-weight: 700;
`;

export const StatusText = styled.p`
  margin: 0;
  padding: 0.75rem 0;
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
`;

export const FormsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.25rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const FormCard = styled.div`
  padding: 1.75rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);

  @media (max-width: 768px) {
    padding: 1.25rem;
  }
`;

export const FormTitle = styled.h3`
  margin: 0 0 0.35rem;
  color: white;
  font-size: 1.1rem;
  font-weight: 700;
`;

export const FormSubtitle = styled.p`
  margin: 0 0 1.25rem;
  color: #94a3b8;
  font-size: 0.85rem;
  line-height: 1.5;
`;

export const PasswordWrapper = styled.div`
  position: relative;

  input {
    padding-right: 3rem;
  }
`;

export const ToggleButton = styled.button`
  position: absolute;
  top: 50%;
  right: 0.75rem;
  transform: translateY(-50%);
  padding: 0.25rem;
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #e2e8f0;
  }
`;

export const InlineMessage = styled.p<{ $tone: 'error' | 'success' }>`
  margin: 0 0 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ $tone }) => ($tone === 'error' ? '#f87171' : '#34d399')};
`;

export const RecordsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.25rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const RecordCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.5rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
`;

export const RecordHeader = styled.h3`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin: 0;
  color: white;
  font-size: 1rem;
  font-weight: 700;

  svg {
    color: #a855f7;
  }
`;

export const RecordRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0.75rem;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.04);

  span {
    color: #94a3b8;
    font-size: 0.82rem;
    font-weight: 600;
  }

  strong {
    color: white;
    font-size: 0.95rem;
    font-weight: 700;
    white-space: nowrap;
  }
`;

export const EmptyState = styled.p`
  margin: 0;
  padding: 1.5rem;
  border-radius: 16px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.03);
  border: 1px dashed rgba(255, 255, 255, 0.12);
`;

export const StateMessage = styled.p`
  margin: 0.5rem 0 0;
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.95rem;
`;


export const GrammarBarTrack = styled.div`
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
`;

export const GrammarBarFill = styled.div<{ $percentage: number }>`
  width: ${({ $percentage }) => `${Math.min(100, Math.max(0, $percentage))}%`};
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #6366f1, #a855f7);
  box-shadow: 0 0 14px -2px rgba(168, 85, 247, 0.9);
  transition: width 0.4s ease;
`;

export const GrammarStatsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.65);
`;

export const GrammarStatHighlight = styled.strong`
  color: #c084fc;
  font-weight: 800;
`;

export const DifficultyStats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

export const DifficultyPill = styled.span<{ $done: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ $done }) => ($done ? '#6ee7b7' : 'rgba(255, 255, 255, 0.7)')};
  background: ${({ $done }) =>
    $done ? 'rgba(52, 211, 153, 0.12)' : 'rgba(168, 85, 247, 0.12)'};
  border: 1px solid
    ${({ $done }) => ($done ? 'rgba(52, 211, 153, 0.35)' : 'rgba(168, 85, 247, 0.25)')};
`;

export const GrammarOpenLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  align-self: flex-start;
  margin-top: 0.25rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #c084fc;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    color: white;
    transform: translateX(2px);
  }
`;
