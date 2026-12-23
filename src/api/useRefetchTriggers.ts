import { useEffect } from 'react';
import type { UseRequestOptions } from './hookTypes';

export function useRefetchTriggers(
  enabled: boolean,
  refetchOn: UseRequestOptions['refetchOn'],
  subscribe: UseRequestOptions['subscribe'],
  reload: () => void,
): void {
  const focus = refetchOn?.includes('focus');
  const visible = refetchOn?.includes('visible');

  useEffect(() => {
    if (!enabled || (!focus && !visible)) return;
    const onFocus = () => reload();
    const onVisible = () => {
      if (document.visibilityState === 'visible') reload();
    };
    if (focus) window.addEventListener('focus', onFocus);
    if (visible) document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, focus, visible, reload]);

  useEffect(() => {
    if (!enabled || !subscribe) return;
    return subscribe(reload);
  }, [enabled, subscribe, reload]);
}
