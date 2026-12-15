import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Card } from '@/components/ui/card/Card';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { style: { height: '1rem', width: '16rem' } },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InCard: Story = {
  render: () => (
    <Card style={{ display: 'grid', gap: 'var(--space-sm)', maxWidth: '28rem' }}>
      <Skeleton style={{ height: '1.5rem', width: '52%' }} />
      <Skeleton style={{ height: '0.875rem' }} />
      <Skeleton style={{ height: '0.875rem', width: '72%' }} />
    </Card>
  ),
};
