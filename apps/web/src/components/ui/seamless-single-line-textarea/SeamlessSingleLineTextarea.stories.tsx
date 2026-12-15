import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { fn } from 'storybook/test';
import { Card } from '@/components/ui/card/Card';
import { SeamlessSingleLineTextarea } from './SeamlessSingleLineTextarea';

const meta = {
  title: 'Inputs/SeamlessSingleLineTextarea',
  component: SeamlessSingleLineTextarea,
  args: {
    'aria-label': 'Title',
    defaultValue: 'A long title that wraps visually but stays one line when it is saved',
    onEnter: fn(),
  },
  decorators: [
    (Story) => (
      <Card style={{ maxWidth: '22rem' }}>
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof SeamlessSingleLineTextarea>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
