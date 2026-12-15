import { type MouseEvent, useRef } from 'react';

/**
 * Swallows the click a mouse fires after a swipe, so letting go does not also open or check the
 * row. use-gesture has this built in (`filterTaps`); Motion and react-swipeable-list do not.
 */
export function useClickGuard() {
  const swiped = useRef(false);

  return {
    markSwiped: () => {
      swiped.current = true;
    },
    handlers: {
      onPointerDownCapture: () => {
        swiped.current = false;
      },
      onClickCapture: (event: MouseEvent) => {
        // `detail` is 0 for keyboard clicks, which never follow a swipe.
        if (!swiped.current || event.detail === 0) return;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
