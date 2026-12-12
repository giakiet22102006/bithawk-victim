import { ArrowUp, Square } from 'lucide-react';
import { useLayoutEffect, type FormEvent, type KeyboardEvent, type RefObject } from 'react';

const MAX_LENGTH = 500;
const SEND_BUTTON =
  'bg-cobalt disabled:bg-sky grid size-10 shrink-0 cursor-pointer place-items-center rounded-[13px] text-white transition-colors duration-200 disabled:cursor-default disabled:text-[#8ea2d8]';

interface ChatComposerProps {
  ref: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isWriting: boolean;
  isOnline: boolean;
  placeholder?: string;
}

export default function ChatComposer(props: ChatComposerProps) {
  const { ref, value, onChange, onSend, onStop, isWriting, isOnline } = props;
  const placeholder = props.placeholder ?? 'Hỏi về lãi, kỳ hạn, cách trả nợ';
  /* Grows with the text; CSS caps the height. */
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  }, [ref, value]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSend();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    /* Enter also confirms a word in Vietnamese input methods. */
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    onSend();
  };

  return (
    <div className="shrink-0 px-3.5 pt-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-160">
        <form
          onSubmit={submit}
          className="border-field focus-within:border-cobalt focus-within:ring-cobalt/18 flex items-end gap-2 rounded-[18px] border py-1.25 pr-1.25 pl-3.75 transition-[border-color,box-shadow] duration-200 focus-within:ring-3"
        >
          <textarea
            ref={ref}
            rows={1}
            maxLength={MAX_LENGTH}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            aria-label="Câu hỏi của bạn"
            className="text-ink placeholder:text-placeholder my-2 max-h-27.5 min-w-0 flex-1 resize-none text-base leading-normal outline-none"
          />
          {/* Two keys, so pressing "stop" can never turn into a submit. */}
          {isWriting ? (
            <button key="stop" type="button" aria-label="Dừng trả lời" onClick={onStop} className={SEND_BUTTON}>
              <Square size={14} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button
              key="send"
              type="submit"
              aria-label="Gửi"
              disabled={!value.trim() || !isOnline}
              className={SEND_BUTTON}
            >
              <ArrowUp size={20} aria-hidden />
            </button>
          )}
        </form>
        <p className="mt-1.75 flex justify-center gap-2.5 text-center text-xs text-[#6b789f]">
          <span>Trợ lý có thể sai. Không phải lời khuyên đầu tư.</span>
          {value.length >= 400 && (
            <span className="tabular-nums">
              {value.length}/{MAX_LENGTH}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
