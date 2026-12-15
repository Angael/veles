import { type ReactNode, useRef } from 'react';
import {
  LeadingActions,
  SwipeableList,
  SwipeableListItem,
  SwipeAction as LibrarySwipeAction,
  TrailingActions,
} from 'react-swipeable-list';
import 'react-swipeable-list/dist/styles.css';
import { SwipeIcon } from './SwipeBackdrop';
import { COMMIT_RATIO, type SwipeAction, type SwipeListProps } from './swipe';
import { useClickGuard } from './useClickGuard';
import css from './Swipe.module.css';

/**
 * react-swipeable-list does everything itself. It renders plain divs, so this version has no list
 * semantics, and it only looks at distance: a quick short flick does nothing.
 */
export function ReactSwipeableList({ divided, rows, ...props }: SwipeListProps) {
  return (
    <section {...props} data-divided={divided || undefined}>
      <SwipeableList
        className={css.libraryList}
        destructiveCallbackDelay={400}
        threshold={COMMIT_RATIO}
      >
        {rows.map(({ content, id, left, right }) => (
          <SwipeableListItem
            className={css.libraryRow}
            key={id}
            // "Leading" sits on the left, so swiping right uncovers it.
            leadingActions={<LeadingActions>{renderAction(right, 'right')}</LeadingActions>}
            trailingActions={<TrailingActions>{renderAction(left, 'left')}</TrailingActions>}
          >
            <GuardedContent>{content}</GuardedContent>
          </SwipeableListItem>
        ))}
      </SwipeableList>
    </section>
  );
}

/** A function, not a component: the library reads its action elements directly. */
function renderAction({ kind, onSwipe }: SwipeAction, side: 'left' | 'right') {
  return (
    <LibrarySwipeAction destructive={kind === 'delete'} onClick={onSwipe}>
      <div className={css.libraryAction} data-kind={kind} data-swipe={side}>
        <SwipeIcon kind={kind} />
      </div>
    </LibrarySwipeAction>
  );
}

function GuardedContent({ children }: { children: ReactNode }) {
  const { handlers, markSwiped } = useClickGuard();
  const startX = useRef(0);

  return (
    <div
      {...handlers}
      className={css.libraryContent}
      onPointerDown={(event) => {
        startX.current = event.clientX;
      }}
      onPointerMove={(event) => {
        // Same 10px after which the library starts a swipe.
        if (event.buttons === 1 && Math.abs(event.clientX - startX.current) > 10) markSwiped();
      }}
    >
      {children}
    </div>
  );
}
