/**
 * Labeled progress bar toward a family goal — the product's core object.
 * @startingPoint section="Components" subtitle="Family goal progress bar with mono amounts" viewport="700x220"
 */
export interface GoalMeterProps {
  label: string;
  /** Dollars saved so far */
  current: number;
  /** Goal amount in dollars */
  target: number;
  /** Fill color family: goal=amber, kid=coral, accent=lime, brand=green */
  tone?: 'goal' | 'kid' | 'accent' | 'brand';
  /** Small owner tag next to the label, e.g. "Maya" */
  owner?: string;
  /** Adjusts text colors for use inside brand (dark green) cards */
  onDark?: boolean;
}
export declare function GoalMeter(props: GoalMeterProps): JSX.Element;