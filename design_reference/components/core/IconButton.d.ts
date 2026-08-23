/** Circular icon-only button. Always give `label` (aria-label). */
export interface IconButtonProps {
  /** Accessible name — required */
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Diameter in px, default 36 */
  size?: number;
  disabled?: boolean;
  /** The icon node (Lucide, currentColor) */
  children?: React.ReactNode;
  onClick?: () => void;
}
export declare function IconButton(props: IconButtonProps): JSX.Element;