import type { FormEvent, ReactNode } from 'react';
import Alert from './Alert';
import { useSubmit } from '@/hooks/useSubmit';
import Button from './Button';

interface DialogFormProps {
  /** Throws a request error to keep the dialog open and show it. */
  onSubmit: () => Promise<void> | void;
  onCancel: () => void;
  submitLabel: string;
  busyLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  children: ReactNode;
}

/** Body of a small dialog: content, what went wrong, then cancel and confirm. */
export default function DialogForm({
  onSubmit,
  onCancel,
  submitLabel,
  busyLabel = 'Đang lưu',
  cancelLabel = 'Huỷ',
  isDangerous,
  children,
}: DialogFormProps) {
  const { isSending, failure, submit } = useSubmit();
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit(async () => onSubmit());
  };
  return (
    <form noValidate onSubmit={handleSubmit} className="px-5 pt-2 pb-6 sm:px-8 sm:pb-7.5">
      {children}
      {failure && <Alert title={failure} />}
      <div className="mt-6.5 flex justify-end gap-2.5 max-sm:*:flex-1">
        <Button variant="secondary" className="min-h-12 px-5.5" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          type="submit"
          variant={isDangerous ? 'danger' : 'primary'}
          className="min-h-12 px-5.5 shadow-none"
          busyLabel={isSending ? busyLabel : undefined}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
