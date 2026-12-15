import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { useState } from 'react';
import { SliderInput } from './SliderInput';

const meta = {
  title: 'Inputs/SliderInput',
  component: SliderInput,
  args: { label: 'Protein share', max: 100, min: 0 },
} satisfies Meta<typeof SliderInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: 50 } };

/** The button next to the track sets the suggested value. */
export const WithReset: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(50);
    return (
      <SliderInput
        {...args}
        onValueChange={setValue}
        reset={{ label: 'Use suggested', value: 30 }}
        value={value}
      />
    );
  },
};
