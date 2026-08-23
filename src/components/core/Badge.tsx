import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

export type BadgeTone = 'neutral' | 'positive' | 'goal' | 'kid' | 'info' | 'danger' | 'brand';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children?: ReactNode;
}

/** Small uppercase status pill (plan tiers, goal states, kid labels). */
export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('badge', `badge--${tone}`, className)} {...rest}>
      {children}
    </span>
  );
}
