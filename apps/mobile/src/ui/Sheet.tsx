import { type ReactNode, useEffect, useId, useLayoutEffect } from 'react';
import { sheetStore } from './sheetStore';

type SheetProps = {
  children: ReactNode;
  onClose: () => void;
  open: boolean;
  title?: string;
};

/**
 * Bottom sheet for menus and short forms. Swipe the handle down, tap outside, or go back to close.
 * It lives in the main window (not in a `Modal`), so the keyboard and gestures work as on a screen.
 */
export function Sheet({ children, onClose, open, title }: SheetProps) {
  const id = useId();

  useLayoutEffect(() => {
    sheetStore.upsert({ content: children, id, onClose, open, title });
  });
  useEffect(() => () => sheetStore.remove(id), [id]);

  return null;
}
