import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'onClick'> {
  selected?: boolean;
  onClick?: () => void;
  /** Shows an × that calls this. */
  onRemove?: () => void;
  children?: ReactNode;
}

/** Selectable/removable filter chip (categories, family members). */
export function Tag({ selected, onClick, onRemove, className, children, ...rest }: TagProps) {
  return (
    <span
      className={cx('tag', selected && 'tag--selected', onClick && 'tag--clickable', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? Boolean(selected) : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      {...rest}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          className="tag__remove"
          aria-label="Remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
