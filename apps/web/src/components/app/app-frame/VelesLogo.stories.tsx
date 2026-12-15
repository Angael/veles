import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { VelesLogo } from './VelesLogo';

const meta = {
  title: 'Navigation/VelesLogo',
  component: VelesLogo,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof VelesLogo>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
