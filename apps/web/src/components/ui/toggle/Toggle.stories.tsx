import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Toggle } from './Toggle';

const meta = {
  title: 'Inputs/Toggle',
  component: Toggle,
  args: { 'aria-label': 'Share calories' },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const On: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { defaultChecked: true, disabled: true } };
