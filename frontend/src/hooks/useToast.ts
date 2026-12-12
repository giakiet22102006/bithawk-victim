import { createContext, useContext } from 'react';

export const ToastContext = createContext<(message: string) => void>(() => {});

/** Confirms what was just saved. Works inside <ToastProvider>. */
export const useToast = () => useContext(ToastContext);
