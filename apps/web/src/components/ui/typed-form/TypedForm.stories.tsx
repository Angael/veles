import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { fn } from 'storybook/test';
import { Btn } from '@/components/ui/btn/Btn';
import { Label } from '@/components/ui/label/Label';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { TypedForm } from './TypedForm';

const meta = {
  title: 'Containers/TypedForm',
  component: TypedForm,
  args: {
    children: (
      <>
        <Label text='Meal name'>
          <TextInput defaultValue='Breakfast' name='meal' required />
        </Label>
        <Btn type='submit'>Save</Btn>
      </>
    ),
    onSubmit: fn(),
    style: { display: 'grid', gap: 'var(--space-md)', justifyItems: 'start' },
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof TypedForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = { args: { errorMsg: 'Could not save the meal.' } };
