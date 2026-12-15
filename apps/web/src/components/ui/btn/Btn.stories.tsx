import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { PlusIcon, SearchIcon } from 'lucide-react';
import { Btn, type BtnSize, type BtnVariant } from './Btn';

const VARIANTS = [
  'main',
  'danger',
  'outlineMain',
  'outlineDanger',
  'outlineSuccess',
  'white',
  'ghost',
  'ghostDanger',
  'ghostSuccess',
  'text',
] satisfies BtnVariant[];
const SIZES = ['sm', 'md', 'lg'] satisfies BtnSize[];

const meta = {
  title: 'Actions/Btn',
  component: Btn,
  args: { children: 'Save', icon: <PlusIcon aria-hidden='true' /> },
  argTypes: {
    icon: { control: false },
    radius: { control: 'inline-radio', options: ['md', 'pill'] },
    render: { control: false },
    size: { control: 'inline-radio', options: SIZES },
    variant: { control: 'select', options: VARIANTS },
  },
} satisfies Meta<typeof Btn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every variant in every size; use the controls to add loaders or disable them all. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
      {VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-sm)',
          }}
        >
          {SIZES.map((size) => (
            <Btn {...args} key={size} size={size} variant={variant}>
              {variant}
            </Btn>
          ))}
          <Btn
            {...args}
            aria-label={`${variant} icon only`}
            icon={<SearchIcon aria-hidden='true' />}
            iconOnly
            variant={variant}
          >
            {null}
          </Btn>
        </div>
      ))}
    </div>
  ),
};

export const Loading: Story = { args: { loading: true } };

export const Disabled: Story = { args: { disabled: true } };

export const Pill: Story = { args: { radius: 'pill' } };
