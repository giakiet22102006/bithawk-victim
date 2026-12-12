import { useState } from 'react';
import { PATHS } from '@/constants/site';
import { useLogout, useUser } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { getGivenName } from '@/utils/authRules';
import Avatar from './ui/Avatar';
import Button from './ui/Button';
import ButtonLink from './ui/ButtonLink';

interface AccountMenuProps {
  className?: string;
  /** Lets the mobile menu close itself. */
  onNavigate?: () => void;
}

/** Sign-in and sign-up for guests, name and sign-out for members. */
export default function AccountMenu({ className, onNavigate }: AccountMenuProps) {
  const user = useUser();
  const logout = useLogout();
  const [hasFailed, setHasFailed] = useState(false);

  if (user) {
    const givenName = getGivenName(user.name);
    return (
      <div className={className}>
        <p className="text-ink flex min-w-0 items-center gap-2.5 font-medium">
          <Avatar initial={givenName.charAt(0)} />
          <span className="max-w-40 truncate">{givenName}</span>
        </p>
        <Button
          variant="secondary"
          className="min-h-11 px-5"
          onClick={() =>
            logout().then(
              () => onNavigate?.(),
              () => setHasFailed(true),
            )
          }
        >
          {hasFailed ? 'Thử đăng xuất lại' : 'Đăng xuất'}
        </Button>
      </div>
    );
  }

  return (
    /* Hidden, not removed, until the server says who this is: members should not see a flash of guest buttons. */
    <div className={cn(className, user === undefined && 'invisible')}>
      <ButtonLink to={PATHS.login} variant="secondary" className="min-h-11 px-5" onClick={onNavigate}>
        Đăng nhập
      </ButtonLink>
      <ButtonLink to={PATHS.register} className="min-h-11 px-5 shadow-none" onClick={onNavigate}>
        Tạo tài khoản
      </ButtonLink>
    </div>
  );
}
