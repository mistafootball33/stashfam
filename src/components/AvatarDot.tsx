import { cx } from '../lib/cx';

export interface AvatarDotProps {
  initials: string;
  /** Any CSS color — use member tone tokens (lime, amber, coral, sky). */
  color?: string;
  size?: number;
  className?: string;
  title?: string;
}

/** Solid initial dot used for family members. */
export function AvatarDot({ initials, color = 'var(--green-600)', size = 30, className, title }: AvatarDotProps) {
  return (
    <span
      className={cx('avatar-dot', className)}
      title={title}
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: Math.round(size * 0.38),
      }}
    >
      {initials}
    </span>
  );
}
