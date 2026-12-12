import { CircleCheck } from 'lucide-react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ToastContext } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

const VISIBLE_MS = 3600;

/** Shows one short message at a time at the bottom of the app. */
export default function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    setIsVisible(true);
    timer.current = setTimeout(() => setIsVisible(false), VISIBLE_MS);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className={cn(
          'bg-night ease-glide pointer-events-none fixed bottom-24 left-1/2 z-30 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-2xl px-5 py-3.5 text-[#dbe5ff] shadow-[0_20px_50px_-14px_rgb(5_10_30/0.6)] transition duration-400 lg:bottom-8',
          !isVisible && 'translate-y-6 opacity-0',
        )}
      >
        <CircleCheck size={22} aria-hidden className="shrink-0 text-[#7fd6a6]" />
        {message}
      </div>
    </ToastContext>
  );
}
