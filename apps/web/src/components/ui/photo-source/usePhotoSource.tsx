import { type ReactNode, useRef, useState } from 'react';
import { CameraCapture } from '@/components/ui/camera/CameraCapture';
import css from './usePhotoSource.module.css';

type PhotoSourceOptions = {
  /** Takes photos inside the page instead of the system camera app. */
  inAppCamera?: boolean;
  multiple?: boolean;
  onFiles: (files: File[]) => void | Promise<void>;
};

type PhotoSource = {
  /** Add to the camera button: desktops have no capture camera, so it hides on fine pointers. */
  cameraClassName: string | undefined;
  /** Render once, anywhere inside the component. */
  inputs: ReactNode;
  openCamera: () => void;
  openGallery: () => void;
};

/**
 * The only place that renders image file inputs. Phones need two inputs to offer both sources:
 * with `capture`, the browser opens only the camera; without it, Android opens the system photo
 * picker, which has no camera. So every photo UI shows a camera button and a gallery button.
 */
export function usePhotoSource({
  inAppCamera = false,
  multiple = false,
  onFiles,
}: PhotoSourceOptions): PhotoSource {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [capturing, setCapturing] = useState(false);

  function openSystemCamera() {
    setCapturing(false);
    cameraRef.current?.click();
  }

  function input(ref: typeof cameraRef, capture?: 'environment') {
    return (
      <input
        accept='image/*'
        aria-hidden='true'
        capture={capture}
        className={css.input}
        multiple={multiple}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (files.length > 0) void onFiles(files);
        }}
        ref={ref}
        tabIndex={-1}
        type='file'
      />
    );
  }

  return {
    cameraClassName: css.camera,
    inputs: (
      <>
        {input(cameraRef, 'environment')}
        {input(galleryRef)}
        {inAppCamera ? (
          <CameraCapture
            multiple={multiple}
            onOpenChange={setCapturing}
            onPhoto={(photo) => void onFiles([photo])}
            onSystemCamera={openSystemCamera}
            open={capturing}
          />
        ) : null}
      </>
    ),
    openCamera: inAppCamera ? () => setCapturing(true) : openSystemCamera,
    openGallery: () => galleryRef.current?.click(),
  };
}
