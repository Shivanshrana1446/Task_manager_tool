import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicOnlyRoute from './components/auth/PublicOnlyRoute';
import Skeleton from './components/ui/Skeleton';
import Spinner from './components/ui/Spinner';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';

const Home = lazy(() => import('./pages/Home'));
const Profile = lazy(() => import('./pages/Profile'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Notifications = lazy(() => import('./pages/Notifications'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminRoles = lazy(() => import('./pages/admin/AdminRoles'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));
const AdminTeams = lazy(() => import('./pages/admin/AdminTeams'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AdminAuditLogs'));
const AdminSystemHealth = lazy(() => import('./pages/admin/AdminSystemHealth'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

const RouteLoading = () => (
  <div className="mx-auto flex max-w-7xl flex-col gap-6" aria-label="Loading page">
    <Skeleton className="h-8 w-56" />
    <Skeleton className="h-4 w-80 max-w-full" />
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-28" />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Skeleton className="h-64" />
      <Skeleton className="h-64" />
    </div>
  </div>
);

const withRouteLoading = (Component) => (
  <Suspense fallback={<RouteLoading />}>
    <Component />
  </Suspense>
);

function App() {
  const { isFetched, isFetching, error, retryBootstrap } = useAuthBootstrap();
  const [isWakingUp, setIsWakingUp] = useState(false);

  useEffect(() => {
    if (isFetched) return undefined;

    const timer = window.setTimeout(() => setIsWakingUp(true), 2500);
    return () => window.clearTimeout(timer);
  }, [isFetched]);

  if (!isFetched) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border px-4 py-4 md:px-8">
          <div className="mx-auto max-w-7xl text-base font-bold tracking-tight">Task Manager</div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
          <div className="mb-8 flex items-center gap-3" role="status" aria-live="polite">
            <Spinner size={20} />
            <div>
              <p className="text-sm font-medium">
                {isWakingUp ? 'Waking up server...' : 'Checking your session...'}
              </p>
              <p className="text-xs text-foreground/60">
                {isWakingUp ? 'This can take a little while after inactivity.' : 'Loading your workspace.'}
              </p>
            </div>
          </div>
          <RouteLoading />
        </main>
      </div>
    );
  }

  const status = error?.response?.status;
  const showBootstrapError =
    error && status !== 401 && status !== 403;

  return (
    <>
      {showBootstrapError && (
        <div
          className="fixed inset-x-4 top-4 z-[100] mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-lg border border-amber-500/40 bg-background p-4 text-sm shadow-lg"
          role="alert"
        >
          <span>
            We couldn&apos;t verify your session. Your workspace is still available; try again when
            your connection is ready.
          </span>
          <button
            type="button"
            className="shrink-0 rounded-md bg-primary-600 px-3 py-2 font-medium text-white disabled:opacity-60"
            onClick={() => retryBootstrap()}
            disabled={isFetching}
          >
            {isFetching ? 'Checking...' : 'Retry'}
          </button>
        </div>
      )}

      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={withRouteLoading(Login)} />
            <Route path="/register" element={withRouteLoading(Register)} />
            <Route path="/forgot-password" element={withRouteLoading(ForgotPassword)} />
            <Route path="/reset-password/:token" element={withRouteLoading(ResetPassword)} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route index element={withRouteLoading(Home)} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={withRouteLoading(Profile)} />
            <Route path="/projects" element={withRouteLoading(Projects)} />
            <Route path="/projects/:id" element={withRouteLoading(ProjectDetail)} />
            <Route path="/notifications" element={withRouteLoading(Notifications)} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={withRouteLoading(AdminAnalytics)} />
              <Route path="users" element={withRouteLoading(AdminUsers)} />
              <Route path="roles" element={withRouteLoading(AdminRoles)} />
              <Route path="projects" element={withRouteLoading(AdminProjects)} />
              <Route path="teams" element={withRouteLoading(AdminTeams)} />
              <Route path="audit-logs" element={withRouteLoading(AdminAuditLogs)} />
              <Route path="system-health" element={withRouteLoading(AdminSystemHealth)} />
            </Route>
          </Route>
          <Route path="*" element={withRouteLoading(NotFound)} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
