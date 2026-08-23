/** Notification card with a colored tone bar. */
export interface ToastProps {
  tone?: 'positive' | 'info' | 'danger' | 'goal';
  title?: string;
  onClose?: () => void;
  children?: React.ReactNode;
}
export declare function Toast(props: ToastProps): JSX.Element;