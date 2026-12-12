import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import ButtonLink from './ui/ButtonLink';

/** The page's main call to action. Members already have an account, so it points them to the plan instead. */
export default function StartLink() {
  return useUser() ? (
    <ButtonLink to="/#ke-hoach-tra-no">Xem kế hoạch trả nợ</ButtonLink>
  ) : (
    <ButtonLink to={PATHS.register}>Tạo tài khoản</ButtonLink>
  );
}
