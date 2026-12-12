import { useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { loginRequest } from '@/api-requests/auth.requests';
import AuthAlert from '@/components/auth/AuthAlert';
import AuthHeading from '@/components/auth/AuthHeading';
import SuccessFlag from '@/components/auth/SuccessFlag';
import Button from '@/components/ui/Button';
import PasswordField from '@/components/ui/PasswordField';
import TextField from '@/components/ui/TextField';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useAuthForm } from '@/hooks/useAuthForm';
import type { AuthLocationState } from '@/types/auth';
import { authRules } from '@/utils/authRules';

/** Long enough to see the flag go up. */
const WELCOME_MS = 1600;

export default function Login() {
  const user = useUser();
  const navigate = useNavigate();
  const { email } = (useLocation().state as AuthLocationState) ?? {};
  const { phase, failure, onSubmit, getFieldProps } = useAuthForm(
    { email: authRules.email, password: authRules.password },
    loginRequest,
  );

  useEffect(() => {
    if (phase !== 'done') return;
    const timer = setTimeout(() => navigate(PATHS.home, { replace: true }), WELCOME_MS);
    return () => clearTimeout(timer);
  }, [phase, navigate]);

  if (phase === 'done') {
    return (
      <div role="status">
        <SuccessFlag />
        <h1 className="type-display text-[clamp(1.5rem,7.7vw,2.2rem)] leading-tight">Chào mừng bạn trở lại</h1>
        <p className="mt-2.5 text-[1.0625rem]">Đang mở trang của bạn.</p>
      </div>
    );
  }
  if (user && phase === 'editing') return <Navigate to={PATHS.home} replace />;

  return (
    <>
      <AuthHeading title="Đăng nhập">Tiếp tục kế hoạch trả nợ của bạn.</AuthHeading>
      {failure && <AuthAlert title={failure.message} />}
      <form noValidate onSubmit={onSubmit} className="short:mt-5 short:space-y-4 mt-7 space-y-5">
        <TextField
          {...getFieldProps('email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          defaultValue={email}
        />
        <PasswordField {...getFieldProps('password')} label="Mật khẩu" autoComplete="current-password" />
        <Button
          type="submit"
          busyLabel={phase === 'sending' ? 'Đang đăng nhập' : undefined}
          className="mt-2 min-h-14 w-full"
        >
          Đăng nhập
        </Button>
      </form>
      <p className="mt-6 text-center">
        Chưa có tài khoản?{' '}
        <Link to={PATHS.register} className="text-cobalt font-semibold underline-offset-4 hover:underline">
          Tạo tài khoản
        </Link>
      </p>
    </>
  );
}
