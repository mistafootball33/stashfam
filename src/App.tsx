import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AppShell } from './routes/app/AppShell';
import { Accounts } from './routes/app/Accounts';
import { Budget } from './routes/app/Budget';
import { Dashboard } from './routes/app/Dashboard';
import { Family } from './routes/app/Family';
import { Goals } from './routes/app/Goals';
import { KidView } from './routes/app/KidView';
import { Learn } from './routes/app/Learn';
import { Report } from './routes/app/Report';
import { Settings } from './routes/app/Settings';
import { Login } from './routes/auth/Login';
import { Signup } from './routes/auth/Signup';
import { Home } from './routes/marketing/Home';
import { DesignSystem } from './routes/DesignSystem';
import { NotFound } from './routes/NotFound';
import { useStashfam } from './state/StashfamProvider';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useStashfam();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

/** Kids never see the parent screens — they get their own view instead. */
function ParentOnly({ children }: { children: ReactNode }) {
  const { user } = useStashfam();
  if (user?.role === 'kid') return <Navigate to="/app/me" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/design-system" element={<DesignSystem />} />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route
          index
          element={
            <ParentOnly>
              <Dashboard />
            </ParentOnly>
          }
        />
        <Route
          path="goals"
          element={
            <ParentOnly>
              <Goals />
            </ParentOnly>
          }
        />
        <Route
          path="accounts"
          element={
            <ParentOnly>
              <Accounts />
            </ParentOnly>
          }
        />
        <Route
          path="budget"
          element={
            <ParentOnly>
              <Budget />
            </ParentOnly>
          }
        />
        <Route
          path="family"
          element={
            <ParentOnly>
              <Family />
            </ParentOnly>
          }
        />
        <Route
          path="kid/:kidId"
          element={
            <ParentOnly>
              <KidView />
            </ParentOnly>
          }
        />
        <Route path="me" element={<KidView />} />
        <Route path="learn" element={<Learn />} />
        <Route
          path="report"
          element={
            <ParentOnly>
              <Report />
            </ParentOnly>
          }
        />
        <Route
          path="settings"
          element={
            <ParentOnly>
              <Settings />
            </ParentOnly>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
