import { Circle, CircleCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { registerRequest } from '@/api-requests/auth.requests';
import AuthAlert from '@/components/auth/AuthAlert';
import AuthHeading from '@/components/auth/AuthHeading';
import Button from '@/components/ui/Button';
import PasswordField from '@/components/ui/PasswordField';
import TextField from '@/components/ui/TextField';
import { PATHS, SITE_NAME } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useAuthForm } from '@/hooks/useAuthForm';
import { cn } from '@/lib/utils';
import type { AuthLocationState } from '@/types/auth';
import { authRules, PASSWORD_HINTS } from '@/utils/authRules';
import Welcome from './components/Welcome';

const HTTP_CONFLICT = 409;

export default function Register() {
  const user = useUser();
  const { email } = (useLocation().state as AuthLocationState) ?? {};
  const [password, setPassword] = useState('');
  const { phase, failure, onSubmit, getFieldProps } = useAuthForm(
    { name: authRules.name, email: authRules.email, password: authRules.newPassword },
    registerRequest,
  );

  if (user && phase === 'done') return <Welcome name={user.name} />;
  if (user && phase === 'editing') return <Navigate to={PATHS.home} replace />;

  return (
    <>
      <AuthHeading title="Tạo tài khoản">Nhập khoản nợ đầu tiên chỉ mất vài phút.</AuthHeading>
      {failure && (
        <AuthAlert title={failure.message}>
          {failure.status === HTTP_CONFLICT && (
            <p>
              <Link to={PATHS.login} className="font-semibold underline underline-offset-3">
                Đăng nhập
              </Link>{' '}
              hoặc dùng email khác.
            </p>
          )}
        </AuthAlert>
      )}
      <form noValidate onSubmit={onSubmit} className="short:mt-5 short:space-y-4 mt-7 space-y-5">
        <TextField {...getFieldProps('name')} label="Họ và tên" autoComplete="name" placeholder="Nguyễn Văn Minh" />
        <TextField
          {...getFieldProps('email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          defaultValue={email}
        />
        <PasswordField
          {...getFieldProps('password')}
          label="Mật khẩu"
          autoComplete="new-password"
          onChange={(event) => setPassword(event.target.value)}
          hint={
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9063rem]">
              {PASSWORD_HINTS.map(({ label, isMet }) => {
                const isDone = isMet(password);
                const Icon = isDone ? CircleCheck : Circle;
                return (
                  <li key={label} className={cn('flex items-center gap-1.5', isDone && 'text-success')}>
                    <Icon size={16} aria-hidden />
                    {label}
                    {isDone && <span className="sr-only">, đã đạt</span>}
                  </li>
                );
              })}
            </ul>
          }
        />
        <Button
          type="submit"
          busyLabel={phase === 'sending' ? 'Đang tạo tài khoản' : undefined}
          className="mt-2 min-h-14 w-full"
        >
          Tạo tài khoản
        </Button>
      </form>
      <p className="short:mt-4 mt-6 text-center">
        Đã có tài khoản?{' '}
        <Link to={PATHS.login} className="text-cobalt font-semibold underline-offset-4 hover:underline">
          Đăng nhập
        </Link>
      </p>
      <p className="short:mt-4 mt-6 flex gap-2.5 text-[0.9063rem] leading-normal">
        <ShieldCheck size={20} strokeWidth={1.75} aria-hidden className="text-cobalt mt-px shrink-0" />
        {SITE_NAME} không bao giờ hỏi mật khẩu ngân hàng hay mã OTP của bạn.
      </p>
    </>
  );
}
