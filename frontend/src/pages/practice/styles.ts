import styled, { css } from 'styled-components';
import { Link } from 'react-router-dom';
import { fadeIn } from '../../components/StudyShared';

export const PageContent = styled.div`
  width: 100%;
  max-width: 1080px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const ExamBanner = styled(Link)`
  width: 100%;
  margin-bottom: 1.5rem;
  padding: 1.5rem 1.75rem;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  text-decoration: none;
  color: inherit;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(168, 85, 247, 0.12));
  border: 1px solid rgba(168, 85, 247, 0.4);
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 40px -24px rgba(168, 85, 247, 0.9);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  animation: ${fadeIn} 0.6s ease-out;

  &:hover {
    border-color: rgba(168, 85, 247, 0.75);
    transform: translateY(-3px);
    box-shadow: 0 22px 48px -20px rgba(168, 85, 247, 1);
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 1.35rem 1.25rem;
  }
`;

export const ExamBannerIcon = styled.div`
  flex: 0 0 auto;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(168, 85, 247, 0.35));
  border: 1px solid rgba(168, 85, 247, 0.45);
  color: #d8b4fe;
  box-shadow: 0 0 24px -8px rgba(168, 85, 247, 0.9);
`;

export const ExamBannerText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
`;

export const ExamBannerTitle = styled.span`
  color: white;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.01em;
`;

export const ExamBannerDesc = styled.span`
  color: #cbd5e1;
  font-size: 0.9rem;
  line-height: 1.45;
`;

export const ExamBannerAction = styled.span`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: white;
  font-size: 0.9rem;
  font-weight: 700;
  box-shadow: 0 8px 20px -8px rgba(124, 58, 237, 0.9);
  transition: all 0.25s ease;

  ${ExamBanner}:hover & {
    box-shadow: 0 10px 26px -6px rgba(168, 85, 247, 1);
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
`;

export const ModuleGrid = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.25rem;
  animation: ${fadeIn} 0.7s ease-out;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const cardBase = css`
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
`;

export const ModuleCard = styled(Link)`
  ${cardBase}
  text-decoration: none;
  color: inherit;

  &:hover {
    background: rgba(168, 85, 247, 0.08);
    border-color: rgba(168, 85, 247, 0.45);
    transform: translateY(-4px);
    box-shadow: 0 14px 32px -16px rgba(168, 85, 247, 0.9);
  }
`;

export const ModuleCardStatic = styled.div`
  ${cardBase}
  opacity: 0.6;
`;

export const ModuleTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

export const ModuleIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(99, 102, 241, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    color: #a855f7;
  }
`;

export const ComingSoonBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.65);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

export const ModuleTitle = styled.h3`
  color: white;
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0 0 0.4rem;
`;

export const ModuleDesc = styled.p`
  color: #94a3b8;
  font-size: 0.85rem;
  line-height: 1.5;
  margin: 0 0 1.25rem;
`;

export const ModuleFooter = styled.div`
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
`;

export const StatusText = styled.p`
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.55);
  text-align: center;
`;

export const CardAction = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.65rem 1.2rem;
  border-radius: 10px;
  background: #6366f1;
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  transition: all 0.25s;

  ${ModuleCard}:hover & {
    background: #7c3aed;
    box-shadow: 0 8px 18px -6px rgba(124, 58, 237, 0.8);
  }
`;
