/**
 * Stashfam button. Pill-shaped; hover darkens one step, press drops 1px.
 * @startingPoint section="Components" subtitle="Pill button — primary, accent, secondary, ghost, danger" viewport="700x220"
 */
export interface ButtonProps {
  /** Visual style */
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  /** Optional leading icon node (20px Lucide) */
  icon?: React.ReactNode;
  disabled?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
}
export declare function Button(props: ButtonProps): JSX.Element;