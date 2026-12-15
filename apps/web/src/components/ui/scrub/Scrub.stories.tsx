import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { useState } from 'react';
import { ScrubCell } from './ScrubCell';
import { ScrubField } from './ScrubField';

const meta = {
  title: 'Inputs/Scrub',
  component: ScrubField,
  args: {
    fallback: 0,
    label: 'Weight',
    onChange: () => {},
    tiers: [
      { from: 0, step: 0.5 },
      { from: 0.3, step: 2.5 },
      { from: 0.65, step: 5 },
    ],
    unit: 'kg',
    value: 80,
  },
  argTypes: { onChange: { control: false }, value: { control: false } },
} satisfies Meta<typeof ScrubField>;

export default meta;
type Story = StoryObj<typeof meta>;

const parse = (text: string) => {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() && Number.isFinite(value) && value >= 0 ? value : null;
};

/** Drag sideways, where faster drags make bigger steps, or tap to type. */
export const Field: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <ScrubField {...args} onChange={setValue} value={value} />;
  },
};

/** Compact table cell with the same gesture. */
export const Cell: Story = {
  render: function Render({ label, tiers, unit, ...args }) {
    const [value, setValue] = useState(args.value);
    return (
      <div style={{ width: '7rem' }}>
        <ScrubCell
          aria-label={label}
          format={String}
          onChange={setValue}
          parse={parse}
          placeholder={null}
          tiers={tiers}
          unit={unit}
          value={value}
        />
      </div>
    );
  },
};
