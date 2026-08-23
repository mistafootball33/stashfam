/** Modal dialog: 24px radius card on an unblurred dark-green scrim. */
export interface DialogProps {
  open: boolean;
  title?: string;
  onClose?: () => void;
  /** Button row, right-aligned */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}
export declare function Dialog(props: DialogProps): JSX.Element | null;