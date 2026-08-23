/** Small uppercase status pill (plan tiers, goal states, kid labels). */
export interface BadgeProps {
  tone?: 'neutral' | 'positive' | 'goal' | 'kid' | 'info' | 'danger' | 'brand';
  children?: React.ReactNode;
}
export declare function Badge(props: BadgeProps): JSX.Element;