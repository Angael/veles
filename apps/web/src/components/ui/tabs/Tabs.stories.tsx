import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { CookingPotIcon, SearchIcon } from 'lucide-react';
import { useState } from 'react';
import { TabsList, TabsPanel, TabsRoot, TabsTab } from './Tabs';

const meta = {
  title: 'Containers/Tabs',
  component: TabsList,
  args: { children: null, label: 'Food source' },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof TabsList>;

export default meta;

/** Panels stay mounted, so typed values survive a tab change. */
export const Default: StoryObj<typeof meta> = {
  render: function Render({ label }) {
    const [tab, setTab] = useState<'products' | 'recipes'>('products');
    return (
      <TabsRoot onValueChange={setTab} value={tab}>
        <TabsList label={label}>
          <TabsTab icon={<SearchIcon aria-hidden='true' size={16} />} value='products'>
            Products
          </TabsTab>
          <TabsTab icon={<CookingPotIcon aria-hidden='true' size={16} />} value='recipes'>
            Recipes
          </TabsTab>
        </TabsList>
        <TabsPanel value='products'>Saved products</TabsPanel>
        <TabsPanel value='recipes'>Saved recipes</TabsPanel>
      </TabsRoot>
    );
  },
};
