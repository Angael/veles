import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { Label } from './Label';

const meta = {
  title: 'Inputs/Label',
  component: Label,
  args: { children: <TextInput placeholder='Smoky bowl' />, text: 'Recipe name' },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Required: Story = {
  args: { children: <TextInput placeholder='Smoky bowl' required /> },
};
