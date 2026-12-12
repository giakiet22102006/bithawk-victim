import { Info } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router';
import { loginRequest } from '@/api-requests/auth.requests';
import Alert from '@/components/ui/Alert';
import AuthHeading from '@/components/auth/AuthHeading';
import Button from '@/components/ui/Button';
import PasswordField from '@/components/ui/PasswordField';
import TextField from '@/components/ui/TextField';
import { DEMO_ACCOUNT } from '@/constants/demo';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useAuthForm } from '@/hooks/useAuthForm';
import type { AuthLocationState } from '@/types/auth';
import { authRules } from '@/utils/authRules';

export default function Login() {
  const user = useUser();
  const { email } = (useLocation().state as AuthLocationState) ?? {};
  const { phase, failure, onSubmit, getFieldProps } = useAuthForm(
    { email: authRules.email, password: authRules.password },
    loginRequest,
  );
  /* Someone sent here to sign in to their own account gets an empty password. */
  const demo = DEMO_ACCOUNT && (!email || email === DEMO_ACCOUNT.email) ? DEMO_ACCOUNT : null;

  /* The app greets with its own splash screen, so go straight there. */
  if (user) return <Navigate to={PATHS.dashboard} replace />;

  return (
    <>
      <AuthHeading title="Đăng nhập">Tiếp tục kế hoạch trả nợ của bạn.</AuthHeading>
      {failure && <Alert title={failure.message} />}
      <form noValidate onSubmit={onSubmit} className="short:mt-5 short:space-y-4 mt-7 space-y-5">
        <TextField
          {...getFieldProps('email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          defaultValue={email ?? demo?.email}
        />
        <PasswordField
          {...getFieldProps('password')}
          label="Mật khẩu"
          autoComplete="current-password"
          defaultValue={demo?.password}
        />
        <Button
          type="submit"
          busyLabel={phase === 'sending' ? 'Đang đăng nhập' : undefined}
          className="mt-2 min-h-14 w-full"
        >
          Đăng nhập
        </Button>
      </form>
      {demo && (
        <p className="bg-ice mt-3.5 flex gap-2.25 rounded-xl px-3.5 py-2.75 text-sm leading-normal">
          <Info size={17} aria-hidden className="text-cobalt mt-0.5 shrink-0" />
          Tài khoản dùng thử đã điền sẵn. Bấm Đăng nhập để xem.
        </p>
      )}
      <p className="mt-6 text-center">
        Chưa có tài khoản?{' '}
        <Link to={PATHS.register} className="text-cobalt font-semibold underline-offset-4 hover:underline">
          Tạo tài khoản
        </Link>
      </p>
    </>
  );
}
