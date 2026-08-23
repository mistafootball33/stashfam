import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { Toast } from '../components/feedback/Toast';
import type { ToastTone } from '../components/feedback/Toast';

interface ToastItem {
  id: number;
  tone: ToastTone;
  title?: string;
  body: ReactNode;
}

interface ToastContextValue {
  notify: (toast: { tone?: ToastTone; title?: string; body: ReactNode }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback<ToastContextValue['notify']>(
    ({ tone = 'positive', title, body }) => {
      const id = nextId++;
      setItems((prev) => [...prev, { id, tone, title, body }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="toast-region">
        {items.map((t) => (
          <Toast key={t.id} tone={t.tone} title={t.title} onClose={() => dismiss(t.id)}>
            {t.body}
          </Toast>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
