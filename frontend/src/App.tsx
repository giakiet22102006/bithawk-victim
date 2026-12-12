import { Route, Routes } from 'react-router';
import { PATHS } from '@/constants/site';
import { useLoadSession } from '@/hooks/useAuth';
import AuthLayout from '@/layout/AuthLayout';
import MainLayout from '@/layout/MainLayout';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import NotFound from '@/pages/NotFound';
import Register from '@/pages/Register';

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
    </Routes>
  );
}
