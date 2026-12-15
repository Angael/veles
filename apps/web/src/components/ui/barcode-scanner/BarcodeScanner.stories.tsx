import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Btn } from '@/components/ui/btn/Btn';
import { BarcodeScanner } from './BarcodeScanner';

const meta = {
  title: 'Camera/BarcodeScanner',
  component: BarcodeScanner,
  args: { onScan: fn() },
  argTypes: { notice: { control: false } },
} satisfies Meta<typeof BarcodeScanner>;

export default meta;

/** Uses the real camera, so it waits for a click before it asks for permission. */
export const Default: StoryObj<typeof meta> = {
  render: function Render(args) {
    const [started, setStarted] = useState(false);
    if (!started) return <Btn onClick={() => setStarted(true)}>Start camera</Btn>;
    return (
      <div style={{ display: 'grid', height: '20rem' }}>
        <BarcodeScanner {...args} />
      </div>
    );
  },
};
