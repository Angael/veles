import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Card } from '@/components/ui/card/Card';
import { SeamlessTextarea } from './SeamlessTextarea';

const meta = {
  title: 'Inputs/SeamlessTextarea',
  component: SeamlessTextarea,
  args: {
    'aria-label': 'Description',
    defaultValue: 'Inherits the surrounding surface instead of drawing its own.',
    rows: 3,
  },
  decorators: [
    (Story) => (
      <Card>
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof SeamlessTextarea>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
