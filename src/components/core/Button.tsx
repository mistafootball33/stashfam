import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Visual style. `accent` (lime) belongs on dark green or celebratory CTAs only. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Optional leading icon node (20px Lucide). */
  icon?: ReactNode;
  /** Full-width, centered. */
  block?: boolean;
  /** Adjusts ghost styling for use on a deep-green surface. */
  onBrand?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

/** Stashfam button. Pill-shaped; hover darkens one step, press drops 1px. */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  block,
  onBrand,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        block && 'btn--block',
        onBrand && 'btn--on-brand',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
