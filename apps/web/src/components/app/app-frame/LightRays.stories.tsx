import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { LightRays } from './LightRays';
const meta = {
  title: 'Containers/LightRays',
  component: LightRays,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LightRays>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
