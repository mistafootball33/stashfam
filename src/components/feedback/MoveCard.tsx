import { Check } from 'lucide-react';
import { Button } from '../core/Button';
import { cx } from '../../lib/cx';

export interface MoveCardProps {
  /** e.g. "August" — renders as "Your move · August". */
  month?: string;
  /** The move, verb-first: "Shift $120 to the vacation fund". */
  headline: string;
  /** One supporting sentence of reasoning. */
  detail?: string;
  /** Display amount, e.g. "$120". */
  amount?: string;
  onAccept?: () => void;
  onDismiss?: () => void;
  /** Shows the confirmed state. */
  accepted?: boolean;
  className?: string;
}

/** The flagship "here's your move this month" card — deep green, lime accents. */
export function MoveCard({
  month = 'This month',
  headline,
  detail,
  amount,
  onAccept,
  onDismiss,
  accepted,
  className,
}: MoveCardProps) {
  return (
    <div className={cx('move-card', className)}>
      <div className="move-card__eyebrow">Your move · {month}</div>
      <div className="move-card__headline">{headline}</div>
      {detail && <div className="move-card__detail">{detail}</div>}
      <div className="move-card__foot">
        {amount && <span className="move-card__amount money">{amount}</span>}
        <span className="move-card__spacer" />
        {accepted ? (
          <span className="move-card__accepted">
            <Check size={16} strokeWidth={2.25} aria-hidden="true" />
            Move made
          </span>
        ) : (
          <>
            {onDismiss && (
              <Button variant="ghost" onBrand onClick={onDismiss}>
                Not now
              </Button>
            )}
            {onAccept && (
              <Button variant="accent" onClick={onAccept}>
                Make this move
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
