import { useCallback, useMemo, useState, type ReactNode } from "react";
import { ToastContainer } from "../components/ui/ToastContainer";
import { playSuccessSound } from "../utils/sound";
import {
  ToastContext,
  type ToastMessage,
  type ToastTone,
} from "./toast-context";

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: ToastTone, title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, tone, title, description }]);

      if (tone === "success") {
        playSuccessSound();
      }

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const value = useMemo(
    () => ({
      toasts,
      dismissToast,
      success: (title: string, description?: string) =>
        pushToast("success", title, description),
      error: (title: string, description?: string) =>
        pushToast("error", title, description),
      info: (title: string, description?: string) =>
        pushToast("info", title, description),
    }),
    [toasts, dismissToast, pushToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
