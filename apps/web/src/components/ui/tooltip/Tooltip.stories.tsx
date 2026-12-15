import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Trash2Icon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Feedback/Tooltip',
  component: Tooltip,
  args: {
    children: (
      <Btn aria-label='Delete' icon={<Trash2Icon aria-hidden='true' />} iconOnly variant='ghost' />
    ),
    content: 'Delete',
  },
  argTypes: {
    children: { control: false },
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Tooltip>;

export default meta;

/** Opens on hover, focus, or long press. */
export const Default: StoryObj<typeof meta> = {};
