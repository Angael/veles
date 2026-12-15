import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { List, ListItem } from './List';

const FOODS = ['Smoky chicken bowl', 'Blueberry skyr', 'Avocado toast'];

const meta = {
  title: 'Containers/List',
  component: List,
  args: { 'aria-label': 'Foods' },
  argTypes: { as: { control: 'inline-radio', options: ['ul', 'ol'] } },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <List {...args}>
      {FOODS.map((food) => (
        <ListItem key={food}>{food}</ListItem>
      ))}
    </List>
  ),
};

/** Rows with hover feedback; the first one is selected. */
export const Interactive: Story = {
  render: (args) => (
    <List {...args}>
      {FOODS.map((food, index) => (
        <ListItem interactive key={food} selected={index === 0}>
          {food}
        </ListItem>
      ))}
    </List>
  ),
};
