import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { CookingPotIcon } from 'lucide-react';
import { PillBtn } from './PillBtn';

const meta = {
  title: 'Actions/PillBtn',
  component: PillBtn,
  args: {
    label: 'Recipes',
    to: '/recipes',
    visual: <CookingPotIcon size={16} strokeWidth={1.9} />,
  },
  argTypes: {
    collapseLabelAt: { control: 'inline-radio', options: [undefined, 'phone', 'tablet'] },
    visual: { control: false },
  },
} satisfies Meta<typeof PillBtn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Active: Story = { args: { active: true } };

/** Shows only the icon on phones. */
export const CollapsedOnPhone: Story = {
  args: { collapseLabelAt: 'phone' },
  globals: { viewport: { value: 'galaxyS21Plus' } },
};
