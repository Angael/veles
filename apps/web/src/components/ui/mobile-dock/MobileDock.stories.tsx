import type { Meta, StoryObj } from '@storybook/tanstack-react';
import dock from './MobileDock.module.css';

const meta = {
  title: 'Containers/MobileDock',
  globals: { viewport: { value: 'galaxyS21Plus' } },
  parameters: { docs: { story: { height: '8rem', inline: false } } },
} satisfies Meta;

export default meta;

/**
 * Style-only container (`MobileDock.module.css`) for bars fixed to the bottom of a phone screen. It
 * has no effect on wider screens. MobileNavbar, SelectionBar, and the rest timer share it.
 */
export const Default: StoryObj<typeof meta> = {
  render: () => (
    <div style={{ minHeight: '150vh', background: 'var(--gradient-page)' }}>
      <div className={dock.dock}>
        <div style={{ display: 'grid', height: 'var(--dock-item-height)', placeItems: 'center' }}>
          Dock content
        </div>
      </div>
    </div>
  ),
};
