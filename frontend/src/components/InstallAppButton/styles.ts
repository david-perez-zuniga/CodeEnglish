import styled, { keyframes } from 'styled-components';

const dialogFadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

export const SidebarInstallButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  margin: 0 1rem 0.75rem 1rem;
  padding: 0.75rem 0.9rem;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(168, 85, 247, 0.22));
  border: 1px solid rgba(168, 85, 247, 0.45);
  color: #f5d0fe;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.38), rgba(168, 85, 247, 0.38));
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 10px 24px -12px rgba(168, 85, 247, 0.9);
  }

  @media (max-width: 1024px) {
    margin: 0 0.75rem 0.6rem 0.75rem;
    padding: 0.65rem 0.75rem;
    font-size: 0.82rem;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

export const TabInstallButton = styled.button`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  padding: 0.45rem 0.2rem;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.5);
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.24), rgba(168, 85, 247, 0.24));
  color: #f5d0fe;
  font-size: 0.64rem;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.96);
  }
`;

export const InstallOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 340;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(5, 5, 12, 0.72);
  backdrop-filter: blur(6px);
`;

export const InstallCard = styled.div`
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.7rem;
  padding: 1.75rem 1.5rem;
  border-radius: 22px;
  background: #15151f;
  border: 1px solid rgba(168, 85, 247, 0.35);
  box-shadow: 0 24px 60px -20px rgba(168, 85, 247, 0.6);
  animation: ${dialogFadeIn} 0.2s ease-out;
`;

export const InstallIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #d8b4fe;
  background: rgba(168, 85, 247, 0.14);
  border: 1px solid rgba(168, 85, 247, 0.4);
`;

export const InstallTitle = styled.h2`
  margin: 0;
  font-size: 1.3rem;
  font-weight: 800;
  color: white;
`;

export const InstallText = styled.p`
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
`;

export const InstallList = styled.ul`
  margin: 0;
  padding-left: 1.1rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.85rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.72);
`;

export const InstallActions = styled.div`
  width: 100%;
  margin-top: 0.5rem;
`;

export const InstallCloseButton = styled.button`
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.35);
  background: rgba(168, 85, 247, 0.18);
  color: #e9d5ff;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.3);
    color: white;
  }
`;
