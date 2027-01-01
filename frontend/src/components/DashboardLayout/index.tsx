import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout, subscribeSession, type AuthUser } from '../../utils/auth';
import { Dumbbell, Gamepad2, GraduationCap, LayoutDashboard, LogOut, User } from 'lucide-react';
import { InstallAppButton } from '../InstallAppButton';
import { MobileTabBarComponent, MobileTopBarComponent } from '../MobileStackNav';
import { ScreenTransition } from '../MobileStackNav/styles';
import {
  Avatar,
  DesktopLogo,
  DialogActions,
  DialogCancelButton,
  DialogCard,
  DialogConfirmButton,
  DialogIcon,
  DialogOverlay,
  DialogText,
  DialogTitle,
  LayoutRoot,
  LogoArea,
  LogoutButton,
  LogoutWrapper,
  MainArea,
  MenuLink,
  MenuList,
  MenuWrapper,
  ProfileInfo,
  ProfileWidget,
  Sidebar,
} from './styles';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/dashboard/learning', label: 'Learning', icon: GraduationCap },
  { path: '/dashboard/practice', label: 'Practice', icon: Dumbbell },
  { path: '/dashboard/games', label: 'Games', icon: Gamepad2 },
];

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [logoutOpen, setLogoutOpen] = useState(false);
  const displayName = user?.username?.trim() || 'Account';
  const fullName = [user?.name, user?.lastname]
    .filter((part): part is string => typeof part === 'string' && part.trim() !== '')
    .join(' ');

  useEffect(() => {
    return subscribeSession(() => {
      setUser(getCurrentUser());
    });
  }, []);

  useEffect(() => {
    if (!logoutOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLogoutOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [logoutOpen]);

  const handleLogout = async () => {
    setLogoutOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <LayoutRoot>
      <Sidebar aria-label="Main navigation">
        <LogoArea>
          <DesktopLogo>
            <div className="icon">CE</div>
            <h2 className="brand">CodeEnglish</h2>
          </DesktopLogo>
        </LogoArea>

        <MenuWrapper>
          <MenuList>
            {navItems.map((item) => (
              <li key={item.path}>
                <MenuLink to={item.path} end={item.path === '/dashboard'} title={item.label}>
                  <item.icon />
                  <span className="nav-label">{item.label}</span>
                </MenuLink>
              </li>
            ))}
          </MenuList>
        </MenuWrapper>

        <InstallAppButton variant="sidebar" />

        <ProfileWidget to="/dashboard/profile" title="View profile & progress">
          <Avatar>
            <User size={20} />
          </Avatar>
          <ProfileInfo>
            <strong>{displayName}</strong>
            <span>{fullName || 'View profile & progress'}</span>
          </ProfileInfo>
        </ProfileWidget>

        <LogoutWrapper>
          <LogoutButton type="button" onClick={() => setLogoutOpen(true)} title="Log Out">
            <LogOut />
            <span className="logout-label">Log Out</span>
          </LogoutButton>
        </LogoutWrapper>
      </Sidebar>

      <MainArea>
        <MobileTopBarComponent onRequestLogout={() => setLogoutOpen(true)} />
        <ScreenTransition key={location.pathname}>
          <Outlet />
        </ScreenTransition>
        <MobileTabBarComponent />
      </MainArea>

      {logoutOpen && (
        <DialogOverlay role="presentation" onClick={() => setLogoutOpen(false)}>
          <DialogCard
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <DialogIcon>
              <LogOut size={24} />
            </DialogIcon>
            <DialogTitle id="logout-dialog-title">Log out?</DialogTitle>
            <DialogText>Are you sure you want to log out of CodeEnglish?</DialogText>
            <DialogActions>
              <DialogCancelButton
                type="button"
                autoFocus
                onClick={() => setLogoutOpen(false)}
              >
                Cancel
              </DialogCancelButton>
              <DialogConfirmButton type="button" onClick={() => void handleLogout()}>
                Log out
              </DialogConfirmButton>
            </DialogActions>
          </DialogCard>
        </DialogOverlay>
      )}
    </LayoutRoot>
  );
};
