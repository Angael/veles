import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { XIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { TextInput } from './TextInput';

const meta = {
  title: 'Inputs/TextInput',
  component: TextInput,
  args: { 'aria-label': 'Recipe name', placeholder: 'Recipe name' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    trailing: { control: false },
  },
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
      <TextInput {...args} placeholder='sm' size='sm' />
      <TextInput {...args} placeholder='md' size='md' />
      <TextInput {...args} placeholder='lg' size='lg' />
    </div>
  ),
};

export const WithTrailingControl: Story = {
  args: {
    defaultValue: 'Smoky bowl',
    trailing: (
      <Btn
        aria-label='Clear'
        icon={<XIcon aria-hidden='true' />}
        iconOnly
        size='sm'
        variant='ghost'
      />
    ),
  },
};

/** App data field without Chrome's password/card/address bar on the Android keyboard. */
export const HideAutofillBar: Story = {
  args: { defaultValue: 'Smoky bowl', hideAutofillBar: true },
};

export const Disabled: Story = { args: { defaultValue: 'Smoky bowl', disabled: true } };
