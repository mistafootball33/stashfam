import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface CheckboxProps {
  label?: ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  name?: string;
}

/** 20px rounded checkbox with label. */
export function Checkbox({ label, checked = false, onChange, disabled, className, name }: CheckboxProps) {
  return (
    <label className={cx('choice', disabled && 'choice--disabled', className)}>
      <input
        type="checkbox"
        className="choice__native"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="choice__box">
        {checked && (
          <svg className="choice__check" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2 6.5L4.7 9 10 3.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {label}
    </label>
  );
}
