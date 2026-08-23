import { cx } from '../../lib/cx';

export interface TabsProps {
  tabs: string[];
  active: string;
  onChange?: (tab: string) => void;
  className?: string;
  /** Accessible name for the tablist. */
  label?: string;
}

/** Segmented pill tabs on a sunken track. */
export function Tabs({ tabs, active, onChange, className, label }: TabsProps) {
  return (
    <div role="tablist" aria-label={label} className={cx('tabs', className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={tab === active}
          className="tabs__tab"
          onClick={() => onChange?.(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
