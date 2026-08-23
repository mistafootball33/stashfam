import { useState } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface TooltipProps {
  label: string;
  children?: ReactNode;
  className?: string;
}

/** Dark ink tooltip on hover; wraps its trigger. */
export function Tooltip({ label, children, className }: TooltipProps) {
  const [show, setShow] = useState(false);

  return (
    <span
      className={cx('tooltip', className)}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      {show && (
        <span role="tooltip" className="tooltip__bubble">
          {label}
        </span>
      )}
    </span>
  );
}
