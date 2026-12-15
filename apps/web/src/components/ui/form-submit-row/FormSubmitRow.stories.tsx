import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Btn } from '@/components/ui/btn/Btn';
import { DateInput } from '@/components/ui/date-input/DateInput';
import { Label } from '@/components/ui/label/Label';
import { FormSubmitRow } from './FormSubmitRow';

const meta = {
  title: 'Containers/FormSubmitRow',
  component: FormSubmitRow,
  args: {
    children: (
      <>
        <Label text='Date'>
          <DateInput defaultValue='2026-08-08' />
        </Label>
        <Btn>Save</Btn>
      </>
    ),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof FormSubmitRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Phone: Story = { globals: { viewport: { value: 'galaxyS21Plus' } } };
