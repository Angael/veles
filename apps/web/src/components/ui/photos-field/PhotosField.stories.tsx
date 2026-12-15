import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { PhotosField } from './PhotosField';

const meta = {
  title: 'Inputs/PhotosField',
  component: PhotosField,
  args: { maxCount: 4 },
} satisfies Meta<typeof PhotosField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

/** Drag the tiles to reorder them. */
export const WithPhotos: Story = {
  args: {
    defaultPhotos: [
      { id: 'photo-1', url: '/android-chrome-192x192.png' },
      { id: 'photo-2', url: '/android-chrome-192x192-dev.png' },
    ],
  },
};
