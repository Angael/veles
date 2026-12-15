import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { createRef } from 'react';
import { CameraView } from './CameraView';
import type { Camera } from './useCamera';

const camera = (status: Camera['status']): Camera => ({
  activeDeviceId: undefined,
  status,
  videoRef: createRef(),
});

const meta = {
  title: 'Camera/CameraView',
  component: CameraView,
  argTypes: { camera: { control: false }, children: { control: false } },
  decorators: [
    (Story) => (
      <div style={{ display: 'grid', height: '20rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CameraView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Starting: Story = { args: { camera: camera('starting') } };

export const PermissionDenied: Story = { args: { camera: camera('denied') } };

export const InUse: Story = { args: { camera: camera('busy') } };

export const Unavailable: Story = { args: { camera: camera('unavailable') } };

export const Stopped: Story = { args: { camera: camera('error') } };
