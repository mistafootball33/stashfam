/** Labeled native select styled to match Input. */
export interface SelectProps {
  label?: string;
  options: string[];
  value?: string;
  onChange?: (e: any) => void;
}
export declare function Select(props: SelectProps): JSX.Element;