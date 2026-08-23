import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface RadioProps {
  label?: ReactNode;
  checked?: boolean;
  onChange?: (checked: true) => void;
  disabled?: boolean;
  /** Share a name across the group so arrow keys work. */
  name?: string;
  value?: string;
  className?: string;
}

/** Radio option with label; group by sharing `name` and onChange logic. */
export function Radio({ label, checked = false, onChange, disabled, name, value, className }: RadioProps) {
  return (
    <label className={cx('choice', disabled && 'choice--disabled', className)}>
      <input
        type="radio"
        className="choice__native"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange?.(true)}
      />
      <span className="choice__dot">{checked && <span className="choice__dot-fill" />}</span>
      {label}
    </label>
  );
}
