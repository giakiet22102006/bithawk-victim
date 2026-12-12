import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { PATHS } from '@/constants/site';
import { useLoadSession } from '@/hooks/useAuth';
import AppLayout from '@/layout/AppLayout';
import AuthLayout from '@/layout/AuthLayout';
import MainLayout from '@/layout/MainLayout';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import NotFound from '@/pages/NotFound';
import Register from '@/pages/Register';

/* The signed-in app loads on its own, so visitors of the landing page never download it. */
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Debts = lazy(() => import('@/pages/Debts'));
const Spending = lazy(() => import('@/pages/Spending'));
const Plan = lazy(() => import('@/pages/Plan'));
const Investments = lazy(() => import('@/pages/Investments'));
const Assistant = lazy(() => import('@/pages/Assistant'));
const ComingSoon = lazy(() => import('@/pages/ComingSoon'));

/** In the menu, but not built yet. */
const PLANNED_PATHS = [PATHS.settings];

export default function App() {
  useLoadSession();

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={PATHS.home} element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route path={PATHS.login} element={<Login />} />
        <Route path={PATHS.register} element={<Register />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path={PATHS.dashboard} element={<Dashboard />} />
        <Route path={PATHS.debts} element={<Debts />} />
        <Route path={`${PATHS.debts}/:id`} element={<Debts />} />
        <Route path={PATHS.plan} element={<Plan />} />
        <Route path={PATHS.spending} element={<Spending />} />
        <Route path={PATHS.investments} element={<Investments />} />
        <Route path={PATHS.assistant} element={<Assistant />} />
        {PLANNED_PATHS.map((path) => (
          <Route key={path} path={path} element={<ComingSoon />} />
        ))}
      </Route>
    </Routes>
  );
}
