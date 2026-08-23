import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Accessible name — required. */
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Diameter in px, default 36. */
  size?: number;
  /** The icon node (Lucide, currentColor). */
  children?: ReactNode;
}

/** Circular icon-only button. Always give `label` (aria-label). */
export function IconButton({
  label,
  variant = 'secondary',
  size = 36,
  className,
  style,
  type = 'button',
  children,
  ...rest
}: IconButtonProps) {
  const dims: CSSProperties = { width: size, height: size, ...style };
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx('icon-btn', `icon-btn--${variant}`, className)}
      style={dims}
      {...rest}
    >
      {children}
    </button>
  );
}
