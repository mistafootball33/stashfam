import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export type ToastTone = 'positive' | 'info' | 'danger' | 'goal';

export interface ToastProps {
  tone?: ToastTone;
  title?: string;
  onClose?: () => void;
  children?: ReactNode;
  className?: string;
}

/** Notification card with a colored tone bar. */
export function Toast({ tone = 'positive', title, onClose, children, className }: ToastProps) {
  return (
    <div role="status" className={cx('toast', `toast--${tone}`, className)}>
      <span className="toast__bar" aria-hidden="true" />
      <div style={{ flex: 1 }}>
        {title && <div className="toast__title">{title}</div>}
        <div className="toast__body">{children}</div>
      </div>
      {onClose && (
        <button type="button" className="toast__close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
