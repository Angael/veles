import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { storyUser } from '../../../../.storybook/fixtures';
import { Navbar } from './Navbar';

const meta = {
  title: 'Navigation/Navbar',
  component: Navbar,
  args: { user: storyUser },
  argTypes: { user: { control: false } },
} satisfies Meta<typeof Navbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedIn: Story = {
  parameters: { tanstack: { router: { route: { path: '/recipes' } } } },
};

export const SignedOut: Story = { args: { user: null } };
