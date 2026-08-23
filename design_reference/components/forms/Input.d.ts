/** Labeled text input; `prefix` renders a mono glyph (e.g. "$") inside the field. */
export interface InputProps {
  label?: string;
  hint?: string;
  /** Error message; turns border red */
  error?: string;
  /** Inline prefix, e.g. "$" */
  prefix?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: any) => void;
  type?: string;
}
export declare function Input(props: InputProps): JSX.Element;