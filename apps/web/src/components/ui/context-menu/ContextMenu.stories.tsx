import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { CopyPlusIcon, FolderInputIcon, SendIcon, Trash2Icon } from 'lucide-react';
import {
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSubmenuRoot,
  ContextMenuSubmenuTrigger,
  ContextMenuTrigger,
} from './ContextMenu';

const meta = {
  title: 'Actions/ContextMenu',
  component: ContextMenuPopup,
  parameters: { docs: { story: { height: '24rem', inline: false } } },
} satisfies Meta<typeof ContextMenuPopup>;

export default meta;

/** Opens on right click, or on long press on touch screens. */
export const Default: StoryObj<typeof meta> = {
  render: () => (
    <ContextMenuRoot>
      <ContextMenuTrigger
        style={{
          border: 'var(--border-width) dashed var(--c-border-strong)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--c-muted)',
          display: 'grid',
          minHeight: '8rem',
          placeItems: 'center',
        }}
      >
        Right click or long press here
      </ContextMenuTrigger>
      <ContextMenuPopup aria-label='Food actions'>
        <ContextMenuItem icon={<CopyPlusIcon aria-hidden='true' />} label='Duplicate' />
        <ContextMenuItem disabled icon={<SendIcon aria-hidden='true' />} label='Share' />
        <ContextMenuSubmenuRoot>
          <ContextMenuSubmenuTrigger
            icon={<FolderInputIcon aria-hidden='true' />}
            label='Move to'
          />
          <ContextMenuPopup aria-label='Move to'>
            <ContextMenuItem icon={<FolderInputIcon aria-hidden='true' />} label='Lunch' />
            <ContextMenuItem icon={<FolderInputIcon aria-hidden='true' />} label='Dinner' />
          </ContextMenuPopup>
        </ContextMenuSubmenuRoot>
        <ContextMenuSeparator />
        <ContextMenuItem icon={<Trash2Icon aria-hidden='true' />} label='Delete' variant='danger' />
      </ContextMenuPopup>
    </ContextMenuRoot>
  ),
};
