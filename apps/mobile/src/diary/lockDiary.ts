import { decryptedEntries } from './decryptedEntries';
import { clearDiaryKey } from './keyVault';
import { unsavedEntries } from './unsavedEntries';

/** Forgets the key and every decrypted text. Unsaved changes stay, encrypted. */
export function lockDiary() {
  clearDiaryKey();
  decryptedEntries.clear();
}

/** For signing out: the next user of this phone must not find anything. */
export function forgetDiary() {
  lockDiary();
  unsavedEntries.clear();
}
