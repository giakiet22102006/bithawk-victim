import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import TextField from './TextField';

export default function PasswordField(props: Omit<ComponentProps<typeof TextField>, 'type' | 'trailing'>) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          onClick={() => setIsVisible(!isVisible)}
          className="hover:bg-ice hover:text-ink grid size-11 cursor-pointer place-items-center rounded-[9px] transition-colors"
        >
          <Icon size={20} strokeWidth={1.75} aria-hidden />
        </button>
      }
    />
  );
}
