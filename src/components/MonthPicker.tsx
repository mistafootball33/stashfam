import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './core/IconButton';
import { STROKE } from './icons';
import { monthKeyLabel } from '../lib/dates';
import { cx } from '../lib/cx';

export interface MonthPickerProps {
  /** Months with data, newest first. */
  months: string[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}

/** Steps back and forward through the months the family actually has data for. */
export function MonthPicker({ months, value, onChange, className }: MonthPickerProps) {
  const index = months.indexOf(value);
  const older = index >= 0 && index < months.length - 1 ? months[index + 1] : null;
  const newer = index > 0 ? months[index - 1] : null;

  return (
    <div className={cx('month-picker', className)}>
      <IconButton
        label="Previous month"
        variant="ghost"
        size={32}
        disabled={!older}
        onClick={() => older && onChange(older)}
      >
        <ChevronLeft size={18} strokeWidth={STROKE} aria-hidden="true" />
      </IconButton>
      <span className="month-picker__label" aria-live="polite">
        {monthKeyLabel(value)}
      </span>
      <IconButton
        label="Next month"
        variant="ghost"
        size={32}
        disabled={!newer}
        onClick={() => newer && onChange(newer)}
      >
        <ChevronRight size={18} strokeWidth={STROKE} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
