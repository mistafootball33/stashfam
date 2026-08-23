import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface SwitchProps {
  label?: ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** 40×24 toggle switch with springy knob. */
export function Switch({ label, checked = false, onChange, disabled, className }: SwitchProps) {
  return (
    <label className={cx('choice', disabled && 'choice--disabled', className)}>
      <input
        type="checkbox"
        role="switch"
        className="choice__native"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="switch__track">
        <span className="switch__knob" />
      </span>
      {label}
    </label>
  );
}
