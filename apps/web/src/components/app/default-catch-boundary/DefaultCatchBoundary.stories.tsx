import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { DefaultCatchBoundary } from './DefaultCatchBoundary';

const meta = {
  title: 'Feedback/DefaultCatchBoundary',
  component: DefaultCatchBoundary,
  args: {
    error: new Error('Could not load this page.'),
    info: { componentStack: '' },
    reset: () => {},
  },
  argTypes: { error: { control: false } },
} satisfies Meta<typeof DefaultCatchBoundary>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
