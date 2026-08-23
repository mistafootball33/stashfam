import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, ChartPie, FileText, Home, LogOut, PiggyBank, Settings, Target, Users, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AvatarDot, Badge } from '../../components';
import { STROKE } from '../../components/icons';
import { choresAwaitingApproval } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { cx } from '../../lib/cx';

interface NavEntry {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const PARENT_NAV: NavEntry[] = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/goals', label: 'Goals', icon: Target },
  { to: '/app/budget', label: 'Budget', icon: ChartPie },
  { to: '/app/accounts', label: 'Accounts', icon: Wallet },
  { to: '/app/family', label: 'Family', icon: Users },
  { to: '/app/learn', label: 'Learn', icon: BookOpen },
  { to: '/app/report', label: 'Reports', icon: FileText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

const KID_NAV: NavEntry[] = [
  { to: '/app/me', label: 'My stash', icon: PiggyBank, end: true },
  { to: '/app/learn', label: 'Learn', icon: BookOpen },
];

export function AppShell() {
  const { user, family, members, chores, logout } = useStashfam();
  const navigate = useNavigate();

  const isKid = user?.role === 'kid';
  const nav = isKid ? KID_NAV : PARENT_NAV;
  const waiting = isKid ? 0 : choresAwaitingApproval(chores).length;

  const signOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink to={isKid ? '/app/me' : '/app'} className="app-sidebar__wordmark">
          stashfam
        </NavLink>

        <nav className="app-nav" aria-label="Main">
          {nav.map(({ to, label, icon: Glyph, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cx('app-nav__item', isActive && 'is-active')}
            >
              <Glyph size={20} strokeWidth={STROKE} aria-hidden="true" />
              {label}
              {label === 'Family' && waiting > 0 && (
                <Badge tone="info" className="app-nav__count">
                  {waiting}
                </Badge>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar__spacer" />

        <button type="button" className="app-sidebar__signout" onClick={signOut}>
          <LogOut size={18} strokeWidth={STROKE} aria-hidden="true" />
          Sign out
        </button>

        <div className="app-sidebar__foot">
          {/* Kids see only themselves down here — no crew, no billing. */}
          {(isKid ? members.filter((m) => m.id === user?.id) : members).map((m) => (
            <AvatarDot key={m.id} initials={m.initials} color={m.color} title={m.name} />
          ))}
          <span className="app-sidebar__spacer" />
          {family && !isKid && <span className="app-sidebar__plan">{family.plan}</span>}
        </div>
      </aside>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
