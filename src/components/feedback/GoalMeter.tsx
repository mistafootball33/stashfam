import { formatMoneyShort, percentOf } from '../../lib/money';
import { cx } from '../../lib/cx';

export type GoalTone = 'goal' | 'kid' | 'accent' | 'brand';

export interface GoalMeterProps {
  label: string;
  /** Dollars saved so far. */
  current: number;
  /** Goal amount in dollars. */
  target: number;
  /** Fill color family: goal=amber, kid=coral, accent=lime, brand=green. */
  tone?: GoalTone;
  /** Small owner tag next to the label, e.g. "Maya". */
  owner?: string;
  /** Adjusts text colors for use inside brand (dark green) cards. */
  onDark?: boolean;
  className?: string;
}

/** Labeled progress bar toward a family goal — the product's core object. */
export function GoalMeter({
  label,
  current = 0,
  target = 100,
  tone = 'goal',
  owner,
  onDark,
  className,
}: GoalMeterProps) {
  const pct = percentOf(current, target);

  return (
    <div className={cx('goal-meter', onDark && 'goal-meter--on-dark', className)}>
      <div className="goal-meter__head">
        <span className="goal-meter__label">
          {label}
          {owner && <span className="goal-meter__owner">{owner}</span>}
        </span>
        <span className="goal-meter__amounts money">
          {formatMoneyShort(current)} / {formatMoneyShort(target)}
        </span>
      </div>
      <div
        className="goal-meter__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={`${label} — ${pct}% there`}
      >
        <div className={cx('goal-meter__fill', `goal-meter__fill--${tone}`)} style={{ width: `${pct}%` }} />
      </div>
      <div className="goal-meter__pct money">{pct}% there</div>
    </div>
  );
}
