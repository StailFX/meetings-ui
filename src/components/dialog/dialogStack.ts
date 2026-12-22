import { createContext } from 'react';

interface DialogStackEntry {
  id: string;
  depth: number;
  order: number;
}

export const DialogDepthContext = createContext(0);

const openDialogStack: DialogStackEntry[] = [];
let dialogOrderSeq = 0;
let scrollLockCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

export function pushDialog(id: string, depth: number): void {
  openDialogStack.push({ id, depth, order: ++dialogOrderSeq });
}

export function popDialog(id: string): void {
  const idx = openDialogStack.findIndex((entry) => entry.id === id);
  if (idx >= 0) openDialogStack.splice(idx, 1);
}

export function isTopmostDialog(id: string): boolean {
  if (!openDialogStack.length) return false;
  let top = openDialogStack[0];
  for (let i = 1; i < openDialogStack.length; i += 1) {
    const cur = openDialogStack[i];
    if (cur.depth > top.depth || (cur.depth === top.depth && cur.order > top.order)) {
      top = cur;
    }
  }
  return top.id === id;
}

export function acquireScrollLock(): void {
  const { body } = document;
  if (scrollLockCount === 0) {
    savedBodyOverflow = body.style.overflow;
    savedBodyPaddingRight = body.style.paddingRight;
    const widthBeforeLock = document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    const delta = document.documentElement.clientWidth - widthBeforeLock;
    if (delta > 0) {
      body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight || '0') + delta}px`;
    }
  }
  scrollLockCount += 1;
}

export function releaseScrollLock(): void {
  if (scrollLockCount <= 0) return;
  scrollLockCount -= 1;
  if (scrollLockCount === 0) {
    const { body } = document;
    body.style.overflow = savedBodyOverflow;
    body.style.paddingRight = savedBodyPaddingRight;
  }
}
