import { appendPhoto } from '../ui/photos';
import type { ImageChange } from './foodLogs.query';

/** The form the food endpoints read: all values as JSON in one field, and an optional photo. */
export function toFoodForm(values: object, image: ImageChange = { imageAction: 'keep' }) {
  const form = new FormData();
  form.append('values', JSON.stringify({ ...values, imageAction: image.imageAction }));
  if (image.photo) appendPhoto(form, 'photo', image.photo);
  return form;
}
