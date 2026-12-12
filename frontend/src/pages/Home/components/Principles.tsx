import { Calculator, KeyRound, UserCheck } from 'lucide-react';
import Hawk from '@/components/Hawk';
import Container from '@/components/ui/Container';
import IconChip from '@/components/ui/IconChip';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { SITE_NAME } from '@/constants/site';

const PRINCIPLES = [
  {
    icon: KeyRound,
    title: 'Không hỏi mật khẩu ngân hàng',
    description: `Bạn tự nhập số liệu. ${SITE_NAME} không cần thông tin đăng nhập hay mã OTP.`,
  },
  {
    icon: Calculator,
    title: 'Phép tính giải thích được',
    description: 'Lãi thật và kế hoạch dùng công thức tài chính chuẩn, không phải AI ước đoán.',
  },
  {
    icon: UserCheck,
    title: 'Bạn là người quyết định',
    description: 'Trợ lý AI chỉ đề xuất. Mọi thay đổi đều cần bạn xác nhận.',
  },
];

export default function Principles() {
  return (
    <section data-tone="paper" aria-labelledby="nguyen-tac">
      <Container>
        <InView
          data-tone="night"
          className="rise relative overflow-hidden rounded-[2rem] bg-[radial-gradient(700px_500px_at_100%_0,#2a51bf,transparent)] px-6.5 py-11 sm:px-12 sm:py-18 xl:px-18"
        >
          <Hawk shade="light" className="absolute -top-12 -right-15 w-[27rem] -rotate-12 opacity-8 sm:opacity-16" />
          <SectionTitle id="nguyen-tac" className="relative max-w-2xl">
            Số liệu là của bạn, quyết định cũng vậy
          </SectionTitle>
          <ul className="relative mt-12 grid gap-11 lg:grid-cols-3">
            {PRINCIPLES.map(({ icon, title, description }) => (
              <li key={title}>
                <IconChip icon={icon} tone="glass" size="lg" />
                <h3 className="type-display mt-5 text-xl">{title}</h3>
                <p className="mt-2">{description}</p>
              </li>
            ))}
          </ul>
        </InView>
      </Container>
    </section>
  );
}
