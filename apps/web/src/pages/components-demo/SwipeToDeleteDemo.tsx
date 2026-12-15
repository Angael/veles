import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { List, ListItem } from '@/components/ui/list/List';
import { swipeableListRef } from '@/components/ui/swipe-to-delete/swipeableList';
import { SwipeToDelete } from '@/components/ui/swipe-to-delete/SwipeToDelete';

const listRef = swipeableListRef('components-demo');

/** Rows thrown away with a finger; the button does the same for a mouse. */
export function SwipeToDeleteDemo() {
  const [names, setNames] = useState(['Skyr', 'Banana', 'Almonds']);
  const remove = (name: string) => setNames((rows) => rows.filter((row) => row !== name));

  return (
    <section>
      <h2>SwipeToDelete</h2>
      <List aria-label='Swipeable rows' ref={listRef}>
        {names.map((name) => (
          <ListItem key={name} style={{ padding: 0 }}>
            <SwipeToDelete onDelete={() => remove(name)}>
              <div
                style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}
              >
                {name}
                <Btn
                  aria-label={`Delete ${name}`}
                  icon={<Trash2Icon aria-hidden='true' />}
                  iconOnly
                  onClick={() => remove(name)}
                  size='sm'
                  variant='ghostDanger'
                />
              </div>
            </SwipeToDelete>
          </ListItem>
        ))}
      </List>
    </section>
  );
}
