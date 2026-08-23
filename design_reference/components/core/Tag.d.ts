/** Selectable/removable filter chip (categories, family members). */
export interface TagProps {
  selected?: boolean;
  onClick?: () => void;
  /** Shows an × that calls this */
  onRemove?: () => void;
  children?: React.ReactNode;
}
export declare function Tag(props: TagProps): JSX.Element;