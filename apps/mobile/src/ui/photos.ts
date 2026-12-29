import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { t } from '../i18n';
import { showError } from './toast';

/** A photo that is ready to send: already made smaller and saved in the app's cache. */
export type PickedPhoto = {
  /** The original file, shown until the small one has loaded. */
  preview?: string;
  uri: string;
};

/** Longest side in pixels; more only makes the upload slower. */
const MAX_SIDE = 2048;

type PickOptions = {
  /** How many more photos fit. The camera always gives one. */
  limit?: number;
  /** Called when the user has chosen: the photos show at once, before they are ready to send. */
  onPicked?: (uris: string[]) => void;
  source: 'camera' | 'gallery';
};

/** Takes or picks photos and makes them small enough to send. Cancelling gives an empty list. */
export async function pickPhotos({
  limit = 1,
  onPicked,
  source,
}: PickOptions): Promise<PickedPhoto[]> {
  try {
    if (source === 'camera') {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        showError(
          t({
            en: 'Allow the camera for Veles in the phone settings',
            pl: 'Zezwól aplikacji Veles na aparat w ustawieniach telefonu',
          }),
        );
        return [];
      }
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({
            allowsMultipleSelection: limit > 1,
            mediaTypes: ['images'],
            quality: 1,
            selectionLimit: limit,
          });
    if (result.canceled) return [];

    const assets = result.assets.slice(0, limit);
    onPicked?.(assets.map(({ uri }) => uri));
    const photos: PickedPhoto[] = [];
    // One at a time: several full camera photos at once can fill the phone's memory.
    for (const asset of assets) photos.push(await shrink(asset));
    return photos;
  } catch (error) {
    showError(t({ en: 'Could not open the photo', pl: 'Nie udało się otworzyć zdjęcia' }), error);
    return [];
  }
}

async function shrink({ height, uri, width }: ImagePicker.ImagePickerAsset) {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX_SIDE) {
    context.resize(width >= height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: 0.85, format: SaveFormat.WEBP });
  return { preview: uri, uri: saved.uri };
}

/** Adds a picked photo to a form as a file. */
export function appendPhoto(form: FormData, field: string, photo: PickedPhoto) {
  form.append(field, new File(photo.uri));
}
