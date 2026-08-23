/** Radio option with label; group by sharing onChange logic. */
export interface RadioProps {
  label?: React.ReactNode;
  checked?: boolean;
  onChange?: (checked: true) => void;
  disabled?: boolean;
}
export declare function Radio(props: RadioProps): JSX.Element;