import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'default' | 'brand' | 'sunken';
  /** px, default 20 */
  padding?: number | string;
  children?: ReactNode;
}

/** Surface container: white card w/ hairline border + soft shadow; `brand` inverts to deep green. */
export function Card({ tone = 'default', padding = 20, className, style, children, ...rest }: CardProps) {
  return (
    <div
      className={cx('card', tone !== 'default' && `card--${tone}`, className)}
      style={{ padding, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
