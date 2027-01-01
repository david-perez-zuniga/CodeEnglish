import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  User,
} from 'lucide-react';
import { InstallAppButton } from '../InstallAppButton';
import { getMobileRouteTitle, isRootTabRoute } from './routes';
import {
  BrandMark,
  MobileTabBar,
  MobileTopBar,
  TabBarInner,
  TabLink,
  TopBarAction,
  TopBarActions,
  TopBarLink,
  TopBarTitle,
} from './styles';

const TAB_ICONS = [
  { path: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { path: '/dashboard/learning', label: 'Learning', Icon: GraduationCap, end: false },
  { path: '/dashboard/practice', label: 'Practice', Icon: Dumbbell, end: false },
  { path: '/dashboard/games', label: 'Games', Icon: Gamepad2, end: false },
] as const;

export interface MobileTopBarProps {
  onRequestLogout: () => void;
}

// Barra superior de la pila móvil: botón atrás (pop) cuando la pantalla no es
// una pestaña raíz, título de la pantalla, perfil y cierre de sesión.
export const MobileTopBarComponent = ({ onRequestLogout }: MobileTopBarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const title = getMobileRouteTitle(location.pathname);
  const rootRoute = isRootTabRoute(location.pathname);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <MobileTopBar>
      {rootRoute ? (
        <BrandMark>CE</BrandMark>
      ) : (
        <TopBarAction type="button" onClick={handleBack} aria-label="Go back" title="Go back">
          <ArrowLeft size={20} />
        </TopBarAction>
      )}
      <TopBarTitle>{title}</TopBarTitle>
      <TopBarActions>
        <TopBarLink to="/dashboard/profile" aria-label="Profile" title="Profile">
          <User size={19} />
        </TopBarLink>
        <TopBarAction type="button" onClick={onRequestLogout} aria-label="Log out" title="Log out">
          <LogOut size={18} />
        </TopBarAction>
      </TopBarActions>
    </MobileTopBar>
  );
};

// Barra inferior con las pestañas pilar y el botón "Descargar app".
export const MobileTabBarComponent = () => (
  <MobileTabBar aria-label="Mobile navigation">
    <TabBarInner>
      {TAB_ICONS.map((tab) => (
        <TabLink key={tab.path} to={tab.path} end={tab.end}>
          <tab.Icon size={19} />
          <span>{tab.label}</span>
        </TabLink>
      ))}
      <InstallAppButton variant="tab" />
    </TabBarInner>
  </MobileTabBar>
);
