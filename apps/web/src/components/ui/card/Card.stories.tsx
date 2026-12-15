import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Card, type CardTone } from './Card';

const TONES = ['primary', 'sky', 'danger'] satisfies CardTone[];

const meta = {
  title: 'Containers/Card',
  component: Card,
  args: { children: 'Card content' },
  argTypes: {
    as: { control: 'select', options: ['article', 'aside', 'div', 'section'] },
    tone: { control: 'inline-radio', options: [undefined, ...TONES] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
      {TONES.map((tone) => (
        <Card {...args} key={tone} tone={tone}>
          {tone}
        </Card>
      ))}
    </div>
  ),
};

export const WithoutShadow: Story = { args: { shadow: false } };
