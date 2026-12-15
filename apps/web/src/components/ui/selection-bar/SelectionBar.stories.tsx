import type { Meta, StoryObj } from '@storybook/tanstack-react';
import {
  CalendarArrowUpIcon,
  ChefHatIcon,
  CopyIcon,
  ScalingIcon,
  SendIcon,
  Trash2Icon,
} from 'lucide-react';
import { fn } from 'storybook/test';
import { SelectionBar, SelectionBarAction } from './SelectionBar';

const meta = {
  title: 'Containers/SelectionBar',
  component: SelectionBar,
  args: {
    'aria-label': 'Selected foods',
    children: (
      <>
        <SelectionBarAction icon={<ScalingIcon aria-hidden='true' />} label='Multiply' />
        <SelectionBarAction icon={<CalendarArrowUpIcon aria-hidden='true' />} label='Move' />
        <SelectionBarAction icon={<CopyIcon aria-hidden='true' />} label='Copy' />
        <SelectionBarAction
          icon={<ChefHatIcon aria-hidden='true' />}
          label='Create recipe'
          phoneLabel='Recipe'
        />
        <SelectionBarAction
          icon={<Trash2Icon aria-hidden='true' />}
          label='Delete'
          variant='ghostDanger'
        />
      </>
    ),
    count: 3,
    onClear: fn(),
    primaryAction: (
      <SelectionBarAction icon={<SendIcon aria-hidden='true' />} label='Share' primary />
    ),
  },
  argTypes: { children: { control: false }, primaryAction: { control: false } },
  parameters: { docs: { story: { height: '14rem', inline: false } } },
} satisfies Meta<typeof SelectionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

/** Takes over the bottom dock that the mobile navbar normally uses. */
export const Phone: Story = { globals: { viewport: { value: 'galaxyS21Plus' } } };
