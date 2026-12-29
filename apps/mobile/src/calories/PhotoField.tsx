import { Image } from 'expo-image';
import CameraIcon from 'lucide-react-native/icons/camera';
import ImageIcon from 'lucide-react-native/icons/image';
import ImagesIcon from 'lucide-react-native/icons/images';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { pickPhotos } from '../ui/photos';
import { PickedImage, PreparingPhoto } from '../ui/PreparingPhoto';
import type { ImageChange } from './foodLogs.query';

type PhotoFieldProps = {
  /** Off for a product with a photo: it can only be removed first. */
  allowUpload?: boolean;
  /** Photo that the server already has. */
  existingUrl?: string | null;
  hint?: string;
  onChange: (value: ImageChange) => void;
  value: ImageChange;
};

/** One photo of a food; it is sent together with the form. */
export function PhotoField({
  allowUpload = true,
  existingUrl = null,
  hint,
  onChange,
  value,
}: PhotoFieldProps) {
  const [preparing, setPreparing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = value.imageAction === 'remove' ? null : (value.photo?.uri ?? existingUrl);

  async function pick(source: 'camera' | 'gallery') {
    setBusy(true);
    const [photo] = await pickPhotos({
      onPicked: ([uri]) => setPreparing(uri ?? null),
      source,
    });
    setBusy(false);
    setPreparing(null);
    if (photo) onChange({ imageAction: 'replace', photo });
  }

  return (
    <Field hint={hint} label={t({ en: 'Photo', pl: 'Zdjęcie' })}>
      <View style={styles.box}>
        <View style={styles.preview}>
          {shown && value.photo ? (
            <PickedImage key={shown} photo={value.photo} />
          ) : shown ? (
            <Image contentFit='cover' source={shown} style={StyleSheet.absoluteFill} />
          ) : (
            <ImageIcon color={colors.mutedStrong} size={26} strokeWidth={1.6} />
          )}
          {preparing ? <PreparingPhoto uri={preparing} /> : null}
        </View>
        <View style={styles.actions}>
          {allowUpload || !shown ? (
            <>
              <Btn
                disabled={busy}
                icon={CameraIcon}
                onPress={() => void pick('camera')}
                size='sm'
                variant='outline'
              >
                {t({ en: 'Camera', pl: 'Aparat' })}
              </Btn>
              <Btn
                disabled={busy}
                icon={ImagesIcon}
                onPress={() => void pick('gallery')}
                size='sm'
                variant='outline'
              >
                {t({ en: 'Gallery', pl: 'Galeria' })}
              </Btn>
            </>
          ) : null}
          {shown ? (
            <Btn
              icon={Trash2Icon}
              onPress={() => onChange({ imageAction: existingUrl ? 'remove' : 'keep' })}
              size='sm'
              variant='ghostDanger'
            >
              {t({ en: 'Remove', pl: 'Usuń' })}
            </Btn>
          ) : null}
        </View>
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  actions: { alignItems: 'stretch', flex: 1, gap: 6, justifyContent: 'center' },
  box: { flexDirection: 'row', gap: space.sm },
  preview: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 120,
    overflow: 'hidden',
    width: 130,
  },
});
