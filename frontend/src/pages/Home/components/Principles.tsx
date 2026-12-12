import { Calculator, KeyRound, UserCheck } from 'lucide-react';
import Container from '@/components/ui/Container';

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
    <section aria-labelledby="nguyen-tac" className="bg-ink py-18 text-[#b9c5d8] sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <h2
          id="nguyen-tac"
          className="text-[1.75rem] leading-tight tracking-tight text-white sm:text-4xl sm:leading-tight"
        >
          Số liệu tài chính là của bạn, quyết định cũng vậy
        </h2>
        <ul className="divide-y divide-white/15 border-y border-white/15">
          {PRINCIPLES.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-5 py-6">
              <Icon size={22} strokeWidth={1.75} aria-hidden className="mt-1 shrink-0 text-white" />
              <div>
                <h3 className="text-lg text-white">{title}</h3>
                <p className="mt-1.5">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
