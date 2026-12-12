/** Keep in step with `registerBody` in the backend. */
export const PASSWORD_HINTS = [
  { label: 'Ít nhất 8 ký tự', isMet: (password: string) => password.length >= 8 },
  { label: 'Có cả chữ và số', isMet: (password: string) => /\p{L}/u.test(password) && /\d/.test(password) },
];

/** Each rule returns what to fix, or nothing when the value is fine. */
export const authRules = {
  name: (value: string) => (value.trim().length >= 2 ? undefined : 'Nhập họ và tên của bạn.'),
  email(value: string) {
    if (!value.trim()) return 'Nhập email của bạn.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? undefined : 'Email chưa đúng, ví dụ ban@email.com.';
  },
  password: (value: string) => (value ? undefined : 'Nhập mật khẩu.'),
  newPassword: (value: string) =>
    PASSWORD_HINTS.every(({ isMet }) => isMet(value)) ? undefined : 'Mật khẩu cần ít nhất 8 ký tự, có cả chữ và số.',
};

/** Vietnamese names put the given name last. */
export const getGivenName = (name: string) => name.trim().split(/\s+/).at(-1) ?? name;
