import { Outlet, useNavigate } from 'react-router-dom';
import { Dumbbell, Gamepad2, GraduationCap, LayoutDashboard, LogOut, User } from 'lucide-react';
import {
  Avatar,
  DesktopLogo,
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

  const handleLogout = () => navigate('/');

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

        <ProfileWidget to="/dashboard/profile" title="View profile & progress">
          <Avatar>
            <User size={20} />
          </Avatar>
          <ProfileInfo>
            <strong>Developer</strong>
            <span>View profile &amp; progress</span>
          </ProfileInfo>
        </ProfileWidget>

        <LogoutWrapper>
          <LogoutButton type="button" onClick={handleLogout} title="Log Out">
            <LogOut />
            <span className="logout-label">Log Out</span>
          </LogoutButton>
        </LogoutWrapper>
      </Sidebar>

      <MainArea>
        <Outlet />
      </MainArea>
    </LayoutRoot>
  );
};
