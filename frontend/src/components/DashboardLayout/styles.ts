import styled, { keyframes } from 'styled-components';
import { Link, NavLink } from 'react-router-dom';

export const LayoutRoot = styled.div`
  --sidebar-width: 240px;
  width: 100%;
  height: 100vh;
  display: flex;
  position: relative;
  overflow: hidden;
  background: #0f0f1a;

  @media (max-width: 1024px) {
    --sidebar-width: 200px;
  }

  @media (max-width: 768px) {
    --sidebar-width: 0px;
    height: 100dvh;
  }
`;

export const Sidebar = styled.nav`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  height: 100vh;
  background: rgba(20, 20, 35, 0.4);
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  z-index: 100;
  overflow-y: auto;
  transition: width 0.25s ease;

  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;

  /* En móvil la navegación es por pilas: no se usa el sidebar lateral. */
  @media (max-width: 768px) {
    display: none;
  }
`;

export const LogoArea = styled.div`
  flex-shrink: 0;
  padding: 2rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 1024px) {
    padding: 1.5rem 1rem;
  }

  @media (max-width: 768px) {
    padding: 1.25rem 0.5rem;
    justify-content: center;
  }
`;

export const DesktopLogo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;

  .icon {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    color: white;
    font-size: 1.2rem;
    box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
  }

  h2 {
    font-size: 1.2rem;
    font-weight: 800;
    color: white;
    margin: 0;
    white-space: nowrap;
  }

  @media (max-width: 1024px) {
    gap: 0.75rem;

    .icon {
      width: 36px;
      height: 36px;
      font-size: 1.05rem;
    }

    h2 {
      font-size: 1.05rem;
    }
  }

  @media (max-width: 768px) {
    justify-content: center;

    .brand {
      display: none;
    }
  }
`;

export const MenuWrapper = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 1rem;

  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;

  @media (max-width: 1024px) {
    padding: 0 0.75rem;
  }

  @media (max-width: 768px) {
    padding: 0 0.5rem;
  }
`;

export const MenuList = styled.ul`
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const MenuLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  border: 1px solid transparent;
  color: #94a3b8;
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  svg {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    color: currentColor;
    transition: color 0.2s;
  }

  &:hover {
    background: rgba(99, 102, 241, 0.1);
    color: white;
    transform: translateX(4px);
  }

  &.active {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.18));
    border-color: rgba(168, 85, 247, 0.45);
    color: white;
    box-shadow: 0 0 18px -6px rgba(168, 85, 247, 0.8);
  }

  @media (max-width: 1024px) {
    gap: 0.75rem;
    padding: 0.75rem 0.85rem;
    font-size: 0.9rem;
  }

  @media (max-width: 768px) {
    justify-content: center;
    gap: 0;
    padding: 0.8rem 0.5rem;

    .nav-label {
      display: none;
    }

    &:hover {
      transform: none;
    }
  }
`;

export const ProfileWidget = styled(Link)`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 0 1rem 0.5rem 1rem;
  padding: 0.8rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(99, 102, 241, 0.3);
  }

  @media (max-width: 1024px) {
    margin: 0 0.75rem 0.5rem 0.75rem;
    padding: 0.65rem;
    gap: 0.6rem;
  }

  @media (max-width: 768px) {
    margin: 0 0.5rem 0.5rem 0.5rem;
    padding: 0.5rem;
    justify-content: center;
  }
`;

export const Avatar = styled.div`
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #2a2a35;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: 768px) {
    width: 36px;
    height: 36px;
  }
`;

export const ProfileInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  strong {
    color: white;
    font-size: 0.9rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    color: #6366f1;
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

export const LogoutWrapper = styled.div`
  flex-shrink: 0;
  padding: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);

  @media (max-width: 1024px) {
    padding: 0.75rem;
  }

  @media (max-width: 768px) {
    padding: 0.75rem 0.5rem;
  }
`;

export const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  color: #ef4444;
  background: transparent;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: all 0.2s;

  svg { width: 18px; height: 18px; flex-shrink: 0; }
  &:hover { background: rgba(239, 68, 68, 0.1); }

  @media (max-width: 1024px) {
    gap: 0.75rem;
    padding: 0.75rem 0.85rem;
    font-size: 0.9rem;
  }

  @media (max-width: 768px) {
    justify-content: center;
    gap: 0;
    padding: 0.75rem 0.5rem;

    .logout-label {
      display: none;
    }
  }
`;

export const MainArea = styled.main`
  margin-left: var(--sidebar-width);
  flex: 1;
  min-width: 0;
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  background: #0f0f1a;
  transition: margin-left 0.25s ease;

  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;

  /* En móvil: barra superior fija + pestañas inferiores y pantalla apilada. */
  @media (max-width: 768px) {
    margin-left: 0;
    height: 100dvh;
    padding-top: calc(56px + env(safe-area-inset-top));
    padding-bottom: calc(62px + env(safe-area-inset-bottom));
    scroll-padding-top: calc(56px + env(safe-area-inset-top) + 12px);
    scroll-padding-bottom: calc(62px + env(safe-area-inset-bottom) + 12px);
    box-sizing: border-box;
  }
`;


const dialogFadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

export const DialogOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(5, 5, 12, 0.72);
  backdrop-filter: blur(6px);
`;

export const DialogCard = styled.div`
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.7rem;
  padding: 1.85rem 1.5rem;
  border-radius: 22px;
  background: #15151f;
  border: 1px solid rgba(168, 85, 247, 0.35);
  box-shadow: 0 24px 60px -20px rgba(168, 85, 247, 0.6);
  animation: ${dialogFadeIn} 0.2s ease-out;
`;

export const DialogIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fca5a5;
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.35);
`;

export const DialogTitle = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  color: white;
`;

export const DialogText = styled.p`
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.65);
`;

export const DialogActions = styled.div`
  display: flex;
  gap: 0.75rem;
  width: 100%;
  margin-top: 0.6rem;
`;

export const DialogCancelButton = styled.button`
  flex: 1;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.15);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #c084fc;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.28);
    color: white;
  }
`;

export const DialogConfirmButton = styled.button`
  flex: 1;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #f43f5e, #e11d48);
  color: white;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 20px -8px rgba(244, 63, 94, 0.85);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 26px -8px rgba(244, 63, 94, 0.95);
  }
`;
