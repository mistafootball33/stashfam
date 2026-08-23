/** Surface container: white card w/ hairline border + soft shadow; `brand` inverts to deep green. */
export interface CardProps {
  tone?: 'default' | 'brand' | 'sunken';
  /** px, default 20 */
  padding?: number | string;
  children?: React.ReactNode;
}
export declare function Card(props: CardProps): JSX.Element;