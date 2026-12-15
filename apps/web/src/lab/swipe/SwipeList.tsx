import { type ComponentType, useRef } from 'react';
import type { SwipeListProps, SwipeRow } from './swipe';
import { markHintSeen, useSwipeHint } from './swipeHint';
import { useRowShifts } from './useRowShifts';
import css from './Swipe.module.css';

export type SwipeRowProps = { onSwiped: () => void; row: SwipeRow };

/** Everything the libraries do not give: the list itself, closing gaps, and the one-time hint. */
export function SwipeList({
  divided,
  hintKey,
  Row,
  rows,
  ...props
}: SwipeListProps & { Row: ComponentType<SwipeRowProps> }) {
  const ref = useRef<HTMLUListElement>(null);
  useRowShifts(ref, rows);
  useSwipeHint(ref, hintKey, rows.length > 0);

  return (
    <ul
      {...props}
      className={css.list}
      data-divided={divided || undefined}
      data-swipe-list={hintKey}
      ref={ref}
    >
      {rows.map((row) => (
        <li className={css.row} key={row.id}>
          <Row onSwiped={() => markHintSeen(hintKey)} row={row} />
        </li>
      ))}
    </ul>
  );
}
