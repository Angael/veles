import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { CameraCapture } from './CameraCapture';

const meta = { title: 'Media/CameraCapture' } satisfies Meta;

export default meta;

/** Opened by `usePhotoSource({ inAppCamera: true })`. Needs a camera and its permission. */
export const Default: StoryObj<typeof meta> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(0);
    return (
      <>
        <Btn onClick={() => setOpen(true)}>Open camera</Btn>
        <p>{count} photos</p>
        <CameraCapture
          multiple
          onOpenChange={setOpen}
          onPhoto={() => setCount((current) => current + 1)}
          onSystemCamera={() => setOpen(false)}
          open={open}
        />
      </>
    );
  },
};
