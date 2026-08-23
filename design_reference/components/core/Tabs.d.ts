/** Segmented pill tabs on a sunken track. */
export interface TabsProps {
  tabs: string[];
  active: string;
  onChange?: (tab: string) => void;
}
export declare function Tabs(props: TabsProps): JSX.Element;