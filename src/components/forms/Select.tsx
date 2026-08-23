import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  /** Plain strings, or {label, value} pairs. */
  options: Array<string | SelectOption>;
  hint?: string;
}

/** Labeled native select styled to match Input. */
export function Select({ label, options, hint, className, id, style, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;

  return (
    <div className={cx('field', className)} style={style}>
      {label && (
        <label className="field__label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <span className="select">
        <select id={selectId} className="select__input" {...rest}>
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <span className="select__caret" aria-hidden="true">
          ▾
        </span>
      </span>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
