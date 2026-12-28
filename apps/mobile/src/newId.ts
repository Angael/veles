import { uuid } from 'expo';

/** A UUID v7: starts with the time, so ids made on the phone sort in the order they were made. */
export function newId() {
  const time = Date.now().toString(16).padStart(12, '0');
  return `${time.slice(0, 8)}-${time.slice(8)}-7${uuid.v4().slice(15)}`;
}
