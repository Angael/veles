import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { NotFound } from './NotFound';

const meta = { title: 'Feedback/NotFound', component: NotFound } satisfies Meta<typeof NotFound>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
