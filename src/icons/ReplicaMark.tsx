import { tokens as t } from '../tokens';

/** Знак Реплики рядом с текстовым названием. */
export function ReplicaMark({ size = 40, inverted = false, className }: {
  size?: number;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      css={{
        flex: 'none',
        borderRadius: '29%',
        color: inverted ? t.color.pine : t.color.lime,
        background: inverted ? t.color.lime : t.color.pine,
        '& path': { transformOrigin: 'center', transition: 'transform 240ms ease' },
        '@media (hover: hover) and (prefers-reduced-motion: no-preference)': {
          'a:hover & path:nth-of-type(odd)': { transform: 'scaleY(1.5)' },
          'a:hover & path:nth-of-type(even)': { transform: 'scaleY(0.72)' },
        },
      }}
    >
      <path d="M9.5 15v10" />
      <path d="M16.5 10v20" />
      <path d="M23.5 15v10" />
      <path d="M30.5 10v20" />
    </svg>
  );
}
