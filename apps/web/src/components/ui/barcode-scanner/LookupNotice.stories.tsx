import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { fn } from 'storybook/test';
import { Btn } from '@/components/ui/btn/Btn';
import { LookupNotice } from './LookupNotice';

const barcode = '5901234123457';

const meta = {
  title: 'Camera/LookupNotice',
  component: LookupNotice,
  args: { onDismiss: fn(), onRetry: fn() },
} satisfies Meta<typeof LookupNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LookingUp: Story = { args: { lookup: { barcode, status: 'lookingUp' } } };

export const NotFound: Story = {
  args: {
    lookup: { barcode, status: 'notFound' },
    notFoundAction: () => <Btn>Add product</Btn>,
  },
};

export const InvalidBarcode: Story = { args: { lookup: { barcode: '123', status: 'invalid' } } };

export const Failed: Story = { args: { lookup: { barcode, status: 'error' } } };
