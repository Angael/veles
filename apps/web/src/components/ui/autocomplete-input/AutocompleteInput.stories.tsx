import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { useState } from 'react';
import { AutocompleteInput } from './AutocompleteInput';

const FRUITS = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Mango', 'Orange'];

const meta = {
  title: 'Inputs/AutocompleteInput',
  component: AutocompleteInput<string>,
  args: {
    'aria-label': 'Fruit',
    empty: 'No fruit matches; the text stays custom.',
    itemKey: (fruit) => fruit,
    items: FRUITS,
    itemToString: (fruit) => fruit,
    onSelect: () => {},
    onValueChange: () => {},
    placeholder: 'Type a fruit',
    renderItem: (fruit) => fruit,
    value: '',
  },
  argTypes: { items: { control: false }, value: { control: false } },
  parameters: { docs: { story: { height: '22rem', inline: false } } },
} satisfies Meta<typeof AutocompleteInput<string>>;

export default meta;

/** Free text with suggestions; picking one replaces the text. */
export const Default: StoryObj<typeof meta> = {
  render: function Render(args) {
    const [value, setValue] = useState('');
    const query = value.trim().toLowerCase();
    return (
      <AutocompleteInput
        {...args}
        items={FRUITS.filter((fruit) => fruit.toLowerCase().includes(query))}
        onSelect={setValue}
        onValueChange={setValue}
        value={value}
      />
    );
  },
};
