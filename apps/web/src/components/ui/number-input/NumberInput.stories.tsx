import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { NumberInput } from './NumberInput';

const meta = {
  title: 'Inputs/NumberInput',
  component: NumberInput,
  args: { 'aria-label': 'Amount', defaultValue: 320, min: 0 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Focus selects the whole value. Also accepts arithmetic such as `10*2`. */
export const Default: Story = {};

export const WithSuffix: Story = { args: { defaultValue: 78.4, stepperStep: 0.1, suffix: 'kg' } };

export const WithoutSteppers: Story = { args: { steppers: false } };

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
      <NumberInput {...args} size='sm' />
      <NumberInput {...args} size='md' />
      <NumberInput {...args} size='lg' />
    </div>
  ),
};
