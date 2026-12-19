import { ASSETS } from '@/config/assets';
import { CREATOR_IDENTITY } from '@/config/project';

export interface CreatorAttributionProps {
  /** Select official unmodified emblem variant for dark (Ink/Purple) vs light (Paper/Orange/Lime) surfaces */
  surface?: 'dark' | 'light';
  /** Use cobalt accent variant sparingly on pure Ink #171717 surfaces only */
  accent?: boolean;
  /** Choose approved attribution phrasing or mark-only mode */
  copyVariant?: 'primary' | 'alternative' | 'mark-only';
  /** Minimum digital width enforced at >= 28px per official (Etini)² guidelines */
  emblemWidth?: number;
  className?: string;
}

export function CreatorAttribution({
  surface = 'dark',
  accent = false,
  copyVariant = 'primary',
  emblemWidth = 36,
  className = '',
}: CreatorAttributionProps) {
  const safeWidth = Math.max(28, emblemWidth);
  const src =
    surface === 'light'
      ? ASSETS.creatorAttribution.emblemBlack
      : accent
        ? ASSETS.creatorAttribution.emblemCobaltAccent
        : ASSETS.creatorAttribution.emblemWhite;

  const copyText =
    copyVariant === 'alternative'
      ? CREATOR_IDENTITY.attributionAlternative
      : CREATOR_IDENTITY.attributionPrimary;

  const isMarkOnly = copyVariant === 'mark-only';

  return (
    <div
      className={`pg-creator-attribution ${className}`.trim()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        padding: `${Math.ceil(safeWidth * 0.28)}px`,
      }}
    >
      <img
        src={src}
        alt={isMarkOnly ? `Created by ${CREATOR_IDENTITY.name}` : ''}
        aria-hidden={isMarkOnly ? undefined : true}
        width={safeWidth}
        height={Math.round(safeWidth * (239 / 378))}
        loading="lazy"
        decoding="async"
        style={{
          width: `${safeWidth}px`,
          height: 'auto',
          flexShrink: 0,
        }}
      />
      {!isMarkOnly && (
        <span className="pg-mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
          {copyText}
        </span>
      )}
    </div>
  );
}
