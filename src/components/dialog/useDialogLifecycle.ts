import { useContext, useEffect, useRef, type MouseEvent, type RefObject } from 'react';
import { acquireScrollLock, DialogDepthContext, isTopmostDialog, popDialog, pushDialog, releaseScrollLock } from './dialogStack';
import { findInitialFocusTarget, trapDialogTabKey } from './focusTrap';

export interface UseDialogLifecycleOptions {
  open: boolean;
  uid: string;
  onClose: () => void;
  closeOnBackdrop: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

export function useDialogLifecycle({
  open, uid, onClose, closeOnBackdrop, initialFocusRef,
}: UseDialogLifecycleOptions) {
  const depth = useContext(DialogDepthContext);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropDownRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    pushDialog(uid, depth);
    acquireScrollLock();

    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (isTopmostDialog(uid)) {
      findInitialFocusTarget(panel, initialFocusRef)?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (!isTopmostDialog(uid) || e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && panel) trapDialogTabKey(e, panel);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      backdropDownRef.current = false;
      popDialog(uid);
      releaseScrollLock();
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, uid, depth]);

  const onBackdropMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    backdropDownRef.current = e.target === e.currentTarget;
  };
  const onBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropDownRef.current;
    backdropDownRef.current = false;
    if (closeOnBackdrop && startedOnBackdrop && e.target === e.currentTarget) {
      e.stopPropagation();
      onClose();
    }
  };

  return { depth, panelRef, onBackdropMouseDown, onBackdropClick };
}
