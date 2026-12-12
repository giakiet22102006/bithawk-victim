import { Calculator, KeyRound, UserCheck } from 'lucide-react';
import Container from '@/components/ui/Container';
import SectionTitle from '@/components/ui/SectionTitle';

const PRINCIPLES = [
  {
    icon: KeyRound,
    title: 'Không hỏi mật khẩu ngân hàng',
    description: 'Bạn tự nhập số liệu. BitHawk không yêu cầu thông tin đăng nhập ngân hàng hay mã OTP.',
  },
  {
    icon: Calculator,
    title: 'Phép tính giải thích được',
    description: 'Lãi thực và kế hoạch trả nợ dùng công thức tài chính chuẩn, không phải con số do AI ước đoán.',
  },
  {
    icon: UserCheck,
    title: 'Bạn là người quyết định',
    description: 'Trợ lý AI chỉ đề xuất. Mọi thay đổi vào dữ liệu đều cần bạn xác nhận.',
  },
];

export default function Principles() {
  return (
    <section data-tone="sky" aria-labelledby="nguyen-tac" className="py-20 sm:py-28">
      <Container>
        <SectionTitle id="nguyen-tac" className="max-w-6xl sm:text-6xl sm:leading-[1.15]">
          Số liệu tài chính là của bạn, quyết định cũng vậy
        </SectionTitle>
        <ul className="mt-14 grid gap-10 sm:mt-20 md:grid-cols-3 lg:gap-14">
          {PRINCIPLES.map(({ icon: Icon, title, description }) => (
            <li key={title}>
              <Icon size={36} strokeWidth={1.5} aria-hidden className="text-ink" />
              <h3 className="mt-5 text-xl">{title}</h3>
              <p className="mt-2.5">{description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
