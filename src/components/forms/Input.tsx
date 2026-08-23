import { useId } from 'react';
import type { CSSProperties, InputHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  hint?: string;
  /** Error message; turns the border red. */
  error?: string;
  /** Inline prefix, e.g. "$" — rendered in mono. */
  prefix?: string;
  /** Renders the value itself in mono (money fields). */
  mono?: boolean;
  className?: string;
  /** Styles the control itself; `style` styles the field wrapper. */
  inputStyle?: CSSProperties;
}

/** Labeled text input; `prefix` renders a mono glyph (e.g. "$") inside the field. */
export function Input({ label, hint, error, prefix, mono, className, id, style, inputStyle, ...rest }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cx('field', error && 'field--error', className)} style={style}>
      {label && (
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <span className="field__control">
        {prefix && (
          <span className="field__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          className={cx('field__input', mono && 'field__input--money')}
          style={inputStyle}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </span>
      {error ? (
        <span className="field__error" id={`${inputId}-error`}>
          {error}
        </span>
      ) : hint ? (
        <span className="field__hint" id={`${inputId}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}
