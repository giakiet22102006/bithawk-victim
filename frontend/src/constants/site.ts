export const SITE_NAME = 'BitHawk';

export const PATHS = {
  home: '/',
  login: '/login',
  register: '/register',
  terms: '/terms',
  privacy: '/privacy',
} as const;

export const NAV_LINKS = [
  { label: 'Giải pháp', href: '/#giai-phap' },
  { label: 'Kế hoạch trả nợ', href: '/#ke-hoach-tra-no' },
  { label: 'Cách hoạt động', href: '/#cach-hoat-dong' },
  { label: 'Câu hỏi thường gặp', href: '/#cau-hoi' },
] as const;

export const FOOTER_GROUPS = [
  {
    title: 'Giải pháp',
    links: [
      { label: 'Quản lý nợ', href: '/#quan-ly-no' },
      { label: 'Chi tiêu và ví', href: '/#chi-tieu' },
      { label: 'Định hướng đầu tư', href: '/#dau-tu' },
      { label: 'Trợ lý AI', href: '/#tro-ly-ai' },
    ],
  },
  {
    title: 'Tìm hiểu',
    links: [
      { label: 'Chi phí ẩn khi vay', href: '/#chi-phi-an' },
      { label: 'Kế hoạch trả nợ', href: '/#ke-hoach-tra-no' },
      { label: 'Cách hoạt động', href: '/#cach-hoat-dong' },
      { label: 'Câu hỏi thường gặp', href: '/#cau-hoi' },
    ],
  },
  {
    title: 'Tài khoản',
    links: [
      { label: 'Đăng nhập', href: PATHS.login },
      { label: 'Tạo tài khoản', href: PATHS.register },
    ],
  },
  {
    title: 'Pháp lý',
    links: [
      { label: 'Điều khoản sử dụng', href: PATHS.terms },
      { label: 'Chính sách bảo mật', href: PATHS.privacy },
    ],
  },
] as const;
