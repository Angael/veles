import CameraIcon from 'lucide-react-native/icons/camera';
import ImagesIcon from 'lucide-react-native/icons/images';
import XIcon from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from './Btn';
import { Field } from './Field';
import { type PickedPhoto, pickPhotos } from './photos';
import { PickedImage } from './PreparingPhoto';

/** A new photo, or one that the server already has (`id`). */
export type FormPhoto = PickedPhoto & { id?: string };

type PhotosFieldProps = {
  hint?: string;
  label?: string;
  max: number;
  onChange: (photos: FormPhoto[]) => void;
  photos: FormPhoto[];
};

export function PhotosField({
  hint,
  label = t({ en: 'Photos', pl: 'Zdjęcia' }),
  max,
  onChange,
  photos,
}: PhotosFieldProps) {
  /** Photos that were just chosen and are still being made smaller. */
  const [preparing, setPreparing] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const left = max - photos.length;
  const tiles: Partial<FormPhoto>[] = [...photos, ...preparing.map((preview) => ({ preview }))];

  async function add(source: 'camera' | 'gallery') {
    setBusy(true);
    const picked = await pickPhotos({ limit: left, onPicked: setPreparing, source });
    setBusy(false);
    setPreparing([]);
    if (picked.length > 0) onChange([...photos, ...picked]);
  }

  return (
    <Field
      hint={hint ?? t({ en: `Up to ${max} photos`, pl: `Maksymalnie ${max} zdjęć` })}
      label={label}
    >
      <View style={styles.box}>
        {tiles.length > 0 ? (
          <View style={styles.grid}>
            {tiles.map((photo, index) => (
              // The same key before and after preparing, so the photo does not blink.
              <View key={photo.preview ?? photo.uri} style={styles.thumb}>
                <View style={styles.frame}>
                  <PickedImage
                    label={t({ en: `Photo ${index + 1}`, pl: `Zdjęcie ${index + 1}` })}
                    photo={photo}
                  />
                </View>
                {photo.uri ? (
                  <Pressable
                    accessibilityLabel={t({
                      en: `Remove photo ${index + 1}`,
                      pl: `Usuń zdjęcie ${index + 1}`,
                    })}
                    accessibilityRole='button'
                    hitSlop={10}
                    onPress={() => onChange(photos.filter((item) => item !== photo))}
                    style={styles.remove}
                  >
                    <XIcon color='#ffffff' size={16} strokeWidth={2.4} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
        <View style={styles.actions}>
          <Btn
            disabled={left <= 0 || busy}
            icon={CameraIcon}
            onPress={() => void add('camera')}
            style={styles.action}
            variant='outline'
          >
            {t({ en: 'Camera', pl: 'Aparat' })}
          </Btn>
          <Btn
            disabled={left <= 0 || busy}
            icon={ImagesIcon}
            onPress={() => void add('gallery')}
            style={styles.action}
            variant='outline'
          >
            {t({ en: 'Gallery', pl: 'Galeria' })}
          </Btn>
        </View>
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { flexDirection: 'row', gap: space.xs },
  box: {
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: space.sm,
    padding: space.sm,
  },
  /** Gives the tile its size: with only absolute children it gets no width. */
  frame: { aspectRatio: 3 / 4, width: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  remove: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.66)',
    borderRadius: radius.pill,
    height: 28,
    justifyContent: 'center',
    position: 'absolute',
    right: 5,
    top: 5,
    width: 28,
  },
  thumb: { borderRadius: radius.sm, overflow: 'hidden', width: '31.5%' },
});
