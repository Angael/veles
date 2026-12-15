import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Label } from '@/components/ui/label/Label';
import { SelectInput } from './SelectInput';

const meta = {
  title: 'Inputs/SelectInput',
  component: SelectInput,
  args: {
    items: [
      { label: 'Less than or equal', value: 'lte' },
      { label: 'More than or equal', value: 'gte' },
    ],
    placeholder: 'Choose one',
  },
  decorators: [
    (Story) => (
      <Label text='Comparison'>
        <Story />
      </Label>
    ),
  ],
  parameters: { docs: { story: { height: '14rem', inline: false } } },
} satisfies Meta<typeof SelectInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: 'lte' } };

export const Empty: Story = {};

export const Disabled: Story = { args: { defaultValue: 'lte', disabled: true } };
