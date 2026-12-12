import { css, keyframes } from '@emotion/react';
import { useId, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';

export type ProgressTone = 'auto' | 'pine' | 'amber' | 'coral';

export interface ProgressCommonProps {
  value?: number;
  min?: number;
  max?: number;
  /** Видимая подпись над полосой. */
  label?: ReactNode;
  /** Текст значения справа от подписи; по умолчанию «NN%». */
  valueText?: string;
  /** Скрыть строку подписи (aria-label обязателен). */
  hideLabel?: boolean;
  'aria-label'?: string;
  /** 'auto' — цвет по порогам: ≥75% amber, ≥90% coral. */
  tone?: ProgressTone;
  /** Пороги в процентах [warn, danger]. По умолчанию [75, 90]. */
  thresholds?: [number, number];
  /** Высота полосы, px. По умолчанию 12. */
  height?: number;
  className?: string;
}

const indeterminate = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(150%); }
`;
const rootCss = css`
  display: grid;
  min-width: 0;
  gap: 10px;
  font-family: ${t.font.sans};
`;
const headCss = css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  color: ${t.color.ink};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.medium};
  span[aria-hidden] {
    margin-inline-start: auto;
    color: ${t.color.pine};
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
`;
const trackCss = css`
  position: relative;
  overflow: hidden;
  border-radius: ${t.radius.pill};
  background: ${t.color.track};
  box-shadow: inset 0 0 0 1px rgb(16 63 54 / 7%);
  &[aria-valuenow]::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent calc(100% - 2px), rgb(255 255 255 / 68%) 0)
      0 0 / 25% 100%;
    pointer-events: none;
  }
`;
const fillCss = css`
  height: 100%;
  border-radius: inherit;
  transform-origin: left center;
  transition: ${transition(['transform', 'background-color'], 'slow')};
  background-image: linear-gradient(90deg, transparent, rgb(255 255 255 / 13%));
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;

const toneColor: Record<Exclude<ProgressTone, 'auto'>, string> = {
  pine: t.color.pine,
  amber: t.color.amber,
  coral: t.color.coral,
};

/** Цвет по порогам: <warn — pine, ≥warn — amber, ≥danger — coral. */
export function toneForPercent(pct: number, [warn, danger]: [number, number] = [75, 90]): Exclude<ProgressTone, 'auto'> {
  if (pct >= danger) return 'coral';
  if (pct >= warn) return 'amber';
  return 'pine';
}

function Bar({
  role,
  value,
  min = 0,
  max = 100,
  label,
  valueText,
  hideLabel,
  'aria-label': ariaLabel,
  tone = 'auto',
  thresholds = [75, 90],
  height = 12,
  className,
}: ProgressCommonProps & { role: 'progressbar' | 'meter' }) {
  const determinate = typeof value === 'number' && Number.isFinite(value);
  const clamped = determinate ? Math.min(Math.max(value as number, min), max) : min;
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  const resolvedTone = tone === 'auto' ? toneForPercent(pct, thresholds) : tone;
  const text = valueText ?? (determinate ? `${Math.round(pct)}%` : undefined);
  const labelId = `rp-${useId()}`;
  const showHead = !hideLabel && Boolean(label || text);
  return (
    <div css={rootCss} className={className} data-tone={resolvedTone}>
      {showHead && (
        <div css={headCss}>
          <span id={labelId}>{label}</span>
          {text && <span aria-hidden="true">{text}</span>}
        </div>
      )}
      <div
        role={role}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={determinate ? clamped : undefined}
        aria-valuetext={text}
        aria-label={ariaLabel}
        aria-labelledby={!ariaLabel && showHead && label ? labelId : undefined}
        aria-busy={role === 'progressbar' && !determinate ? true : undefined}
        css={trackCss}
        style={{ height }}
      >
        {determinate ? (
          <div css={fillCss} style={{ transform: `scaleX(${pct / 100})`, backgroundColor: toneColor[resolvedTone] }} />
        ) : (
          <div
            css={[fillCss, css`
              width: 40%;
              background-color: ${t.color.pine};
              animation: ${indeterminate} 1.2s ease-in-out infinite alternate;
            `]}
          />
        )}
      </div>
    </div>
  );
}

/** Прогресс операции (role="progressbar"); без value — неопределённый. */
export function ProgressBar(props: ProgressCommonProps) {
  return <Bar {...props} role="progressbar" tone={props.tone ?? 'pine'} />;
}

/** Измеритель заполненности, например лимит тарифа (role="meter"), цвет по порогам 75/90%. */
export function Meter(props: ProgressCommonProps) {
  return <Bar {...props} role="meter" />;
}
