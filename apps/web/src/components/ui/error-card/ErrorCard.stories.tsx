import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { ErrorCard } from './ErrorCard';

const meta = {
  title: 'Feedback/ErrorCard',
  component: ErrorCard,
  args: { message: 'Check your connection and try again.' },
} satisfies Meta<typeof ErrorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithTitle: Story = { args: { title: 'Could not load recipes' } };
