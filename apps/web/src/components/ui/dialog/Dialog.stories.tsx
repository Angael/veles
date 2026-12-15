import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Btn } from '@/components/ui/btn/Btn';
import {
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from './Dialog';

const meta = {
  title: 'Containers/Dialog',
  component: DialogPopup,
  parameters: { docs: { story: { height: '24rem', inline: false } }, layout: 'centered' },
  render: () => (
    <DialogRoot>
      <Btn render={<DialogTrigger />} type='button' variant='outlineDanger'>
        Delete recipe
      </Btn>
      <DialogPopup>
        <DialogTitle>Delete this recipe?</DialogTitle>
        <DialogDescription>Food logs that use it stay in your diary.</DialogDescription>
        <DialogActions>
          <DialogClose render={<Btn variant='ghost' />}>Cancel</DialogClose>
          <DialogClose render={<Btn variant='danger' />}>Delete</DialogClose>
        </DialogActions>
      </DialogPopup>
    </DialogRoot>
  ),
} satisfies Meta<typeof DialogPopup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Centered over a backdrop. */
export const Desktop: Story = {};

/** Docked to the bottom of the screen. */
export const Phone: Story = { globals: { viewport: { value: 'galaxyS21Plus' } } };
