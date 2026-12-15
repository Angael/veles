import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { PlusIcon, SearchIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import {
  MenuBtn,
  MenuBtnChevron,
  MenuBtnDivider,
  MenuBtnItem,
  MenuBtnPopup,
  MenuBtnRoot,
} from './MenuBtn';

const meta = {
  title: 'Actions/MenuBtn',
  component: MenuBtn,
  parameters: { docs: { story: { height: '24rem', inline: false } }, layout: 'centered' },
} satisfies Meta<typeof MenuBtn>;

export default meta;

/** An anchored popover on desktop and a bottom sheet with the heading on phones. */
export const Default: StoryObj<typeof meta> = {
  render: () => (
    <MenuBtnRoot>
      <Btn icon={<PlusIcon aria-hidden='true' />} render={<MenuBtn />}>
        Open menu
        <MenuBtnChevron />
      </Btn>
      <MenuBtnPopup aria-label='Add food' description='Choose how to add it.' heading='Add food'>
        <MenuBtnItem
          description='Type the name and nutrition'
          icon={<PlusIcon aria-hidden='true' />}
          label='New product'
        />
        <MenuBtnDivider />
        <MenuBtnItem
          description='Look in saved products'
          icon={<SearchIcon aria-hidden='true' />}
          label='Search'
        />
      </MenuBtnPopup>
    </MenuBtnRoot>
  ),
};
