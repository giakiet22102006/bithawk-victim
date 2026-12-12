import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react';

/** Props for a <dialog> that is open for as long as it is mounted. Esc and the backdrop ask the parent to close it. */
export function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    /* Closing before removal hands focus back to the button that opened it. */
    return () => dialog?.close();
  }, []);

  return {
    ref,
    onClose: ({ currentTarget }: SyntheticEvent<HTMLDialogElement>) => {
      if (!currentTarget.open) onClose();
    },
    /* Press, not click: dragging a text selection out of a field must not close the form. */
    onMouseDown: ({ target, currentTarget }: MouseEvent) => {
      if (target === currentTarget) onClose();
    },
  };
}
