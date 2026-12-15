import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { CameraIcon, ImagesIcon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { usePhotoSource } from './usePhotoSource';

const meta = { title: 'Inputs/usePhotoSource' } satisfies Meta;

export default meta;

/** Hook behind every photo upload. The camera button is hidden on devices with a mouse. */
export const Default: StoryObj<typeof meta> = {
  render: function Render() {
    const [names, setNames] = useState<string[]>([]);
    const photoSource = usePhotoSource({
      multiple: true,
      onFiles: (files) => setNames(files.map((file) => file.name)),
    });
    return (
      <>
        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
          <Btn
            className={photoSource.cameraClassName}
            icon={<CameraIcon aria-hidden='true' />}
            onClick={photoSource.openCamera}
          >
            Camera
          </Btn>
          <Btn
            icon={<ImagesIcon aria-hidden='true' />}
            onClick={photoSource.openGallery}
            variant='white'
          >
            Gallery
          </Btn>
        </div>
        <p>{names.length ? names.join(', ') : 'No files picked'}</p>
        {photoSource.inputs}
      </>
    );
  },
};
