import { useId, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { fillCss, headCss, indeterminateFillCss, rootCss, trackCss } from './progress.styles';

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
          <div css={indeterminateFillCss} />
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
