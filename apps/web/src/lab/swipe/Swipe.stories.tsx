import type { Meta, StoryObj } from '@storybook/tanstack-react';
import type { ComponentType } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { ToastProvider } from '@/components/ui/toast/ToastProvider';
import { ChecklistDemo } from './ChecklistDemo';
import { FoodsDemo } from './FoodsDemo';
import { MotionSwipeList } from './MotionSwipeList';
import type { SwipeListProps } from './swipe';
import { forgetHint, playSwipeHint } from './swipeHint';
import { UseGestureSwipeList } from './UseGestureSwipeList';
import css from './Swipe.module.css';

const LIBRARIES: { name: string; SwipeList: ComponentType<SwipeListProps> }[] = [
  { name: '@use-gesture/react', SwipeList: UseGestureSwipeList },
  { name: 'motion', SwipeList: MotionSwipeList },
];

type Args = { swipeRight: 'check' | 'delete' };

/** Plays the hint now, also without a touch screen, and lets it play by itself after a reload. */
function replayHints() {
  for (const list of document.querySelectorAll<HTMLElement>('[data-swipe-list]')) {
    forgetHint(list.dataset.swipeList ?? '');
    playSwipeHint(list);
  }
}

/** Touch only: in a desktop browser, turn on device emulation in DevTools. Swipe left/right on the same two lists, built with two libraries to compare the feel. */
const meta = {
  title: 'Lab/Swipe rows',
  // The docs page would mount every story at once, each showing the same toasts.
  tags: ['!autodocs'],
  args: { swipeRight: 'delete' },
  argTypes: {
    swipeRight: {
      control: 'inline-radio',
      description: 'Checklists only: what swiping right does.',
      options: ['delete', 'check'],
    },
  },
  decorators: [
    (Story) => (
      <ToastProvider>
        <Btn className={css.hintControls} onClick={replayHints} size='sm' variant='outlineMain'>
          Replay the hint
        </Btn>
        <Story />
      </ToastProvider>
    ),
  ],
  globals: { viewport: { isRotated: false, value: 'galaxyS21Plus' } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

const foodsOnly = { controls: { disable: true } };

export const FoodsUseGesture: Story = {
  name: 'Foods · use-gesture',
  parameters: foodsOnly,
  render: () => <FoodsDemo SwipeList={UseGestureSwipeList} />,
};

export const FoodsMotion: Story = {
  name: 'Foods · motion',
  parameters: foodsOnly,
  render: () => <FoodsDemo SwipeList={MotionSwipeList} />,
};

export const ChecklistUseGesture: Story = {
  name: 'Checklist · use-gesture',
  render: (args) => <ChecklistDemo {...args} SwipeList={UseGestureSwipeList} />,
};

export const ChecklistMotion: Story = {
  name: 'Checklist · motion',
  render: (args) => <ChecklistDemo {...args} SwipeList={MotionSwipeList} />,
};

/** Both next to each other; stacked on a phone. */
export const CompareFoods: Story = {
  globals: { viewport: { isRotated: false, value: undefined } },
  parameters: foodsOnly,
  render: () => (
    <div className={css.compare}>
      {LIBRARIES.map(({ name, SwipeList }) => (
        <div key={name}>
          <code>{name}</code>
          <FoodsDemo SwipeList={SwipeList} />
        </div>
      ))}
    </div>
  ),
};

export const CompareChecklists: Story = {
  globals: { viewport: { isRotated: false, value: undefined } },
  render: (args) => (
    <div className={css.compare}>
      {LIBRARIES.map(({ name, SwipeList }) => (
        <div key={name}>
          <code>{name}</code>
          <ChecklistDemo {...args} SwipeList={SwipeList} />
        </div>
      ))}
    </div>
  ),
};
