import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import ButtonLink from './ui/ButtonLink';

/** The page's main call to action. Members already have an account, so it opens the app instead. */
export default function StartLink({ className }: { className?: string }) {
  return useUser() ? (
    <ButtonLink to={PATHS.dashboard} className={className}>
      Vào ứng dụng
    </ButtonLink>
  ) : (
    <ButtonLink to={PATHS.register} className={className}>
      Tạo tài khoản
    </ButtonLink>
  );
}
