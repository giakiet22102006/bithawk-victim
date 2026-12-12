import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import ButtonLink from './ui/ButtonLink';

/** The page's main call to action. Members already have an account, so it opens the app instead. */
export default function StartLink() {
  return useUser() ? (
    <ButtonLink to={PATHS.dashboard}>Vào ứng dụng</ButtonLink>
  ) : (
    <ButtonLink to={PATHS.register}>Tạo tài khoản</ButtonLink>
  );
}
