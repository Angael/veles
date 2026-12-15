import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { storyUser } from '../../../../.storybook/fixtures';
import { MobileNavbar } from './MobileNavbar';

const meta = {
  title: 'Navigation/MobileNavbar',
  component: MobileNavbar,
  args: { user: storyUser },
  argTypes: { user: { control: false } },
  globals: { viewport: { value: 'galaxyS21Plus' } },
  parameters: {
    docs: { story: { height: '32rem', inline: false } },
    tanstack: { router: { route: { path: '/recipes' } } },
  },
} satisfies Meta<typeof MobileNavbar>;

export default meta;

/** Phones only. Press and hold the dock to choose and reorder the pinned links. */
export const Default: StoryObj<typeof meta> = {};
