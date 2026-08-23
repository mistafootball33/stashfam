/**
 * The flagship "here's your move this month" card — deep green, lime accents.
 * @startingPoint section="Components" subtitle="Monthly guidance card with accept/dismiss" viewport="700x260"
 */
export interface MoveCardProps {
  /** e.g. "August" — renders as "Your move · August" */
  month?: string;
  /** The move, verb-first: "Shift $120 to the vacation fund" */
  headline: string;
  /** One supporting sentence of reasoning */
  detail?: string;
  /** Display amount, e.g. "$120" */
  amount?: string;
  onAccept?: () => void;
  onDismiss?: () => void;
  /** Shows the confirmed state */
  accepted?: boolean;
}
export declare function MoveCard(props: MoveCardProps): JSX.Element;