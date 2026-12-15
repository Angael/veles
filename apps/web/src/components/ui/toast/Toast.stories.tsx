import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { Btn } from '@/components/ui/btn/Btn';
import { toastManager } from './toastManager';
import { ToastProvider } from './ToastProvider';

const meta = {
  title: 'Feedback/Toast',
  component: ToastProvider,
  args: { children: null },
  argTypes: { children: { control: false } },
  parameters: { docs: { story: { height: '16rem', inline: false } }, layout: 'centered' },
} satisfies Meta<typeof ToastProvider>;

export default meta;

/** Show one with `toastManager.add()`; the provider in the root route renders it. */
export const Default: StoryObj<typeof meta> = {
  render: () => (
    <ToastProvider>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
        <Btn
          onClick={() =>
            toastManager.add({
              description: 'You can find it in your recipes.',
              title: 'Recipe saved',
              type: 'success',
            })
          }
          variant='outlineSuccess'
        >
          Success
        </Btn>
        <Btn
          onClick={() =>
            toastManager.add({
              description: 'Check your connection and try again.',
              title: 'Could not save the recipe',
              type: 'error',
            })
          }
          variant='outlineDanger'
        >
          Error
        </Btn>
        <Btn
          onClick={() =>
            toastManager.add({
              actionProps: { children: 'Refresh' },
              description: 'Refresh the page to use the latest version.',
              timeout: 0,
              title: 'New version available',
            })
          }
          variant='outlineMain'
        >
          With action
        </Btn>
      </div>
    </ToastProvider>
  ),
};
