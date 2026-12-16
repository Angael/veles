import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { List, ListItem } from '@/components/ui/list/List';
import { swipeableListRef } from './swipeableList';
import { peek, swipeParts } from './swipeMotion';
import { SwipeToDelete } from './SwipeToDelete';
import css from './SwipeToDelete.stories.module.css';

const FOODS = [
  'Natural skyr',
  'Banana',
  'Grilled chicken breast',
  'Cooked basmati rice with a long name that wraps',
  'Boiled eggs',
  'Almonds',
];

const listRef = swipeableListRef('storybook');

/**
 * Touch only: on a computer, turn on device emulation in DevTools. Reload the story to bring the
 * rows back.
 */
const meta = {
  title: 'Containers/Swipe to delete',
  component: SwipeToDelete,
  args: { children: null, onDelete: () => {} },
  argTypes: { children: { control: false }, onDelete: { control: false } },
  globals: { viewport: { isRotated: false, value: 'galaxyS21Plus' } },
  render: function Render() {
    const [foods, setFoods] = useState(FOODS);
    const remove = (food: string) => setFoods((rows) => rows.filter((row) => row !== food));

    return (
      <>
        <List aria-label='Foods' ref={listRef}>
          {foods.map((food) => (
            <ListItem key={food} style={{ padding: 0 }}>
              <SwipeToDelete onDelete={() => remove(food)}>
                <div className={css.row}>
                  <span>{food}</span>
                  <Btn
                    aria-label={`Delete ${food}`}
                    className={css.delete}
                    icon={<Trash2Icon aria-hidden='true' />}
                    iconOnly
                    onClick={() => remove(food)}
                    size='sm'
                    variant='ghostDanger'
                  />
                </div>
              </SwipeToDelete>
            </ListItem>
          ))}
        </List>
        <Btn className={css.hint} onClick={playHint} size='sm' variant='outlineMain'>
          Play the hint
        </Btn>
      </>
    );
  },
} satisfies Meta<typeof SwipeToDelete>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Editing: Story = {
  render: function Editing() {
    const [removed, setRemoved] = useState(false);
    return removed ? (
      <Btn onClick={() => setRemoved(false)}>Reset</Btn>
    ) : (
      <ul ref={listRef}>
        <li>
          <SwipeToDelete swipeWhileEditing onDelete={() => setRemoved(true)}>
            <textarea aria-label='Item' defaultValue='Focus me, then swipe' rows={1} />
          </SwipeToDelete>
        </li>
      </ul>
    );
  },
};

function playHint() {
  const root = document.querySelector<HTMLElement>('[data-swipe-row]');
  const parts = root && swipeParts(root);
  if (parts) peek(parts);
}
