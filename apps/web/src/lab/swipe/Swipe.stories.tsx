import type { Meta, StoryObj } from '@storybook/tanstack-react';
import type { ComponentType } from 'react';
import { ToastProvider } from '@/components/ui/toast/ToastProvider';
import { ChecklistDemo } from './ChecklistDemo';
import { FoodsDemo } from './FoodsDemo';
import { MotionSwipeList } from './MotionSwipeList';
import { ReactSwipeableList } from './ReactSwipeableList';
import type { SwipeListProps } from './swipe';
import { UseGestureSwipeList } from './UseGestureSwipeList';
import css from './Swipe.module.css';

const LIBRARIES: { name: string; SwipeList: ComponentType<SwipeListProps> }[] = [
  { name: '@use-gesture/react', SwipeList: UseGestureSwipeList },
  { name: 'motion', SwipeList: MotionSwipeList },
  { name: 'react-swipeable-list', SwipeList: ReactSwipeableList },
];

type Args = { swipeRight: 'check' | 'delete' };

/** Swipe left/right on the same two lists, built with three libraries to compare the feel. */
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

export const FoodsReactSwipeableList: Story = {
  name: 'Foods · react-swipeable-list',
  parameters: foodsOnly,
  render: () => <FoodsDemo SwipeList={ReactSwipeableList} />,
};

export const ChecklistUseGesture: Story = {
  name: 'Checklist · use-gesture',
  render: (args) => <ChecklistDemo {...args} SwipeList={UseGestureSwipeList} />,
};

export const ChecklistMotion: Story = {
  name: 'Checklist · motion',
  render: (args) => <ChecklistDemo {...args} SwipeList={MotionSwipeList} />,
};

export const ChecklistReactSwipeableList: Story = {
  name: 'Checklist · react-swipeable-list',
  render: (args) => <ChecklistDemo {...args} SwipeList={ReactSwipeableList} />,
};

/** All three next to each other; stacked on a phone. */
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
