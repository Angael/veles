import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { PlusIcon } from 'lucide-react';
import { fn } from 'storybook/test';
import { FloatingButton } from './FloatingButton';

const meta = {
  title: 'Actions/FloatingButton',
  component: FloatingButton,
  args: {
    children: 'Add food',
    icon: <PlusIcon aria-hidden='true' size={18} strokeWidth={1.8} />,
    onClick: fn(),
  },
  argTypes: { icon: { control: false } },
  parameters: { docs: { story: { height: '12rem', inline: false } } },
} satisfies Meta<typeof FloatingButton>;

export default meta;

/** Stays fixed to the viewport's bottom corner. */
export const Default: StoryObj<typeof meta> = {};
