import { CameraIcon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { DialogClose, DialogPopup, DialogRoot, DialogTitle } from '@/components/ui/dialog/Dialog';
import { useI18n } from '@/lib/i18n/I18nProvider';
import css from './CameraCapture.module.css';
import { CameraSwitch } from './CameraSwitch';
import { CameraView } from './CameraView';
import { useCamera } from './useCamera';
import { useStoredCameraId } from './useStoredCameraId';

type Props = {
  /** Keeps the camera open for more photos; otherwise the first one closes it. */
  multiple: boolean;
  onOpenChange: (open: boolean) => void;
  onPhoto: (photo: File) => void;
  /** Leaves for the system camera, e.g. when this one is blocked or too blurry. */
  onSystemCamera: () => void;
  open: boolean;
};

/**
 * Takes photos without leaving the page. Android may kill the browser while the system camera app
 * is in front, and then the photo and the form are gone. Uses the scanner's saved camera.
 */
export function CameraCapture({ onOpenChange, open, ...props }: Props) {
  const { t } = useI18n();
  return (
    <DialogRoot onOpenChange={onOpenChange} open={open}>
      <DialogPopup className={css.popup}>
        <DialogTitle className={css.title}>{t({ en: 'Camera', pl: 'Aparat' })}</DialogTitle>
        <CaptureControls onClose={() => onOpenChange(false)} {...props} />
      </DialogPopup>
    </DialogRoot>
  );
}

type ControlsProps = Omit<Props, 'onOpenChange' | 'open'> & { onClose: () => void };

function CaptureControls({ multiple, onClose, onPhoto, onSystemCamera }: ControlsProps) {
  const { t } = useI18n();
  const [deviceId, setDeviceId] = useStoredCameraId();
  const camera = useCamera(deviceId);
  const [count, setCount] = useState(0);
  const live = camera.status === 'live';

  async function capture() {
    const photo = camera.videoRef.current && (await captureFrame(camera.videoRef.current));
    if (!photo) return;
    onPhoto(photo);
    if (multiple) setCount((current) => current + 1);
    else onClose();
  }

  return (
    <>
      <div className={css.view}>
        <CameraView camera={camera}>
          {live ? (
            <CameraSwitch activeDeviceId={camera.activeDeviceId} onSwitch={setDeviceId} />
          ) : null}
          {/* A new key restarts the flash for each photo. */}
          {count > 0 ? <span aria-hidden='true' className={css.flash} key={count} /> : null}
        </CameraView>
      </div>
      <div className={css.controls}>
        <Btn onClick={onSystemCamera} size='sm' type='button' variant='ghost'>
          {t({ en: 'System camera', pl: 'Systemowy' })}
        </Btn>
        <button
          aria-label={t({ en: 'Take photo', pl: 'Zrób zdjęcie' })}
          className={css.shutter}
          disabled={!live}
          onClick={() => void capture()}
          type='button'
        >
          <CameraIcon aria-hidden='true' />
        </button>
        <DialogClose render={<Btn size='sm' type='button' variant='ghost' />}>
          {count > 0
            ? t({ en: `Done (${count})`, pl: `Gotowe (${count})` })
            : t({ en: 'Cancel', pl: 'Anuluj' })}
        </DialogClose>
      </div>
    </>
  );
}

/** Saves the current video frame; null while the camera has no frame yet. */
async function captureFrame(video: HTMLVideoElement) {
  if (video.readyState < video.HAVE_CURRENT_DATA) return null;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d')?.drawImage(video, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92),
  );
  // Phones free a canvas late; an empty one gives its pixels back at once.
  canvas.width = 0;
  return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : null;
}
