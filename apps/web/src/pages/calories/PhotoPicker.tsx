import clsx from 'clsx';
import { CameraIcon, ImageIcon, ImagesIcon, Trash2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { usePhotoSource } from '@/components/ui/photo-source/usePhotoSource';
import { shrinkPhoto } from '@/lib/shrinkPhoto';
import css from './PhotoPicker.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

export type PhotoPickerValue = {
  imageAction: 'keep' | 'replace' | 'remove';
  photo?: File;
};

type PhotoPickerProps = {
  allowUpload?: boolean;
  disabled?: boolean;
  existingUrl?: string | null;
  /** Defaults to "Photo". */
  legend?: string;
  onChange: (value: PhotoPickerValue) => void;
  value: PhotoPickerValue;
};

/** Keeps a single image local until its owner submits the surrounding form. */
export function PhotoPicker({
  allowUpload = true,
  disabled = false,
  existingUrl = null,
  legend,
  onChange,
  value,
}: PhotoPickerProps) {
  const { t } = useI18n();
  const photoSource = usePhotoSource({
    inAppCamera: true,
    onFiles: async ([photo]) => {
      // A full camera file as a preview would take 50+ MB of the phone's memory.
      if (photo) onChange({ imageAction: 'replace', photo: await shrinkPhoto(photo) });
    },
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const visibleUrl = value.imageAction === 'remove' ? null : (previewUrl ?? existingUrl);

  useEffect(() => {
    if (value.imageAction !== 'replace' || !value.photo) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(value.photo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value.imageAction, value.photo]);

  return (
    <fieldset className={css.root} disabled={disabled}>
      <legend className={css.legend}>{legend ?? t({ en: 'Photo', pl: 'Zdjęcie' })}</legend>
      <div className={css.card} data-has-image={visibleUrl ? '' : undefined}>
        {visibleUrl ? (
          <img
            alt={t({ en: 'Food', pl: 'Jedzenie' })}
            className={css.preview}
            draggable={false}
            src={visibleUrl}
          />
        ) : (
          <div className={css.placeholder}>
            <ImageIcon aria-hidden='true' className={css.placeholderIcon} />
            <span>{t({ en: 'No photo selected', pl: 'Nie wybrano zdjęcia' })}</span>
          </div>
        )}
        <div aria-live='polite' className={css.status}>
          {visibleUrl
            ? t({ en: 'Photo added', pl: 'Dodano zdjęcie' })
            : t({ en: 'Ready for a photo', pl: 'Gotowe na zdjęcie' })}
        </div>
        <div className={css.actions}>
          {allowUpload ? (
            <>
              <Btn
                className={clsx(css.action, photoSource.cameraClassName)}
                icon={<CameraIcon aria-hidden='true' />}
                onClick={photoSource.openCamera}
                size='sm'
                type='button'
                variant='white'
              >
                {t({ en: 'Camera', pl: 'Aparat' })}
              </Btn>
              <Btn
                className={css.action}
                icon={<ImagesIcon aria-hidden='true' />}
                onClick={photoSource.openGallery}
                size='sm'
                type='button'
                variant='white'
              >
                {t({ en: 'Gallery', pl: 'Galeria' })}
              </Btn>
            </>
          ) : null}
          {visibleUrl ? (
            <Btn
              aria-label={t({ en: 'Remove photo', pl: 'Usuń zdjęcie' })}
              className={css.action}
              icon={<Trash2Icon aria-hidden='true' />}
              iconOnly
              onClick={() => onChange({ imageAction: 'remove' })}
              size='sm'
              type='button'
              variant='white'
            />
          ) : null}
        </div>
      </div>
      {photoSource.inputs}
    </fieldset>
  );
}
