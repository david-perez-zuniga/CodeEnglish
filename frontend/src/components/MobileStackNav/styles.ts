import styled, { keyframes } from 'styled-components';
import { Link, NavLink } from 'react-router-dom';

// Estilos de la navegación móvil por pilas. Todo se muestra solo en pantallas
// <= 768px; en escritorio se mantiene el sidebar fijo de siempre.

const mobileStackPush = keyframes`
  from { opacity: 0; transform: translateX(18px); }
  to { opacity: 1; transform: translateX(0); }
`;

export const MobileTopBar = styled.header`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 150;
    min-height: 56px;
    padding: calc(0.35rem + env(safe-area-inset-top)) 0.65rem 0.35rem;
    background: rgba(15, 15, 26, 0.9);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(168, 85, 247, 0.25);
  }
`;

export const TopBarAction = styled.button`
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  cursor: pointer;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.94);
  }

  &:hover {
    border-color: rgba(168, 85, 247, 0.5);
    color: white;
  }
`;

export const TopBarLink = styled(Link)`
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover,
  &.active {
    border-color: rgba(168, 85, 247, 0.55);
    color: #f5d0fe;
    background: rgba(168, 85, 247, 0.18);
  }
`;

export const TopBarTitle = styled.h1`
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const TopBarActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
`;

export const BrandMark = styled.span`
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 800;
  color: white;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.45);
`;

export const MobileTabBar = styled.nav`
  display: none;

  @media (max-width: 768px) {
    display: block;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 150;
    background: rgba(15, 15, 26, 0.94);
    backdrop-filter: blur(16px);
    border-top: 1px solid rgba(168, 85, 247, 0.25);
    padding-bottom: env(safe-area-inset-bottom);
  }
`;

export const TabBarInner = styled.div`
  display: flex;
  align-items: stretch;
  gap: 0.15rem;
  padding: 0.3rem 0.35rem;
`;

export const TabLink = styled(NavLink)`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  padding: 0.45rem 0.2rem;
  border-radius: 12px;
  color: #94a3b8;
  font-size: 0.64rem;
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  text-decoration: none;
  transition: all 0.2s ease;

  svg {
    flex-shrink: 0;
  }

  &.active {
    color: white;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.28), rgba(168, 85, 247, 0.22));
    box-shadow: inset 0 0 0 1px rgba(168, 85, 247, 0.45);
  }
`;

// Animación de "push" al cambiar de pantalla en móvil.
export const ScreenTransition = styled.div`
  min-height: 100%;

  @media (max-width: 768px) {
    animation: ${mobileStackPush} 0.22s ease-out;
  }
`;
