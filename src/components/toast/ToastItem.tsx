import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from '../../icons';
import { actionCss, iconBtnCss, stripe, toastCss } from './toast.styles';
import type { InternalToastItem } from './types';

export function ToastView({ item, onDismiss }: { item: InternalToastItem; onDismiss: () => void }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const remaining = useRef(item.duration);
  const versionRef = useRef(item.version);

  useEffect(() => {
    if (versionRef.current !== item.version) {
      versionRef.current = item.version;
      remaining.current = item.duration;
    }
    if (!item.duration || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(onDismiss, Math.max(0, remaining.current));
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [paused, item.duration, item.version, onDismiss]);

  return (
    <li
      css={toastCss}
      role={item.tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      data-tone={item.tone}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <span aria-hidden="true" css={{ alignSelf: 'stretch', background: stripe[item.tone], margin: '-12px 0' }} />
      <div>
        <strong>{item.title}</strong>
        {item.description && <p>{item.description}</p>}
        {item.action && (
          <button
            type="button"
            css={actionCss}
            onClick={() => {
              item.action?.onClick();
              onDismiss();
            }}
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button type="button" css={iconBtnCss} aria-label="Закрыть уведомление" onClick={onDismiss}>
        <CloseIcon />
      </button>
    </li>
  );
}
