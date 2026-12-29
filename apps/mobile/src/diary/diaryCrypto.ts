import type { DiaryEntryContent, DiaryKeyRecord } from '@/pages/diary/diaryCrypto';
import { nativeCrypto } from './nativeCrypto';

/**
 * The same encryption as `apps/web/src/pages/diary/diaryCrypto.ts`, so both apps read each other's
 * entries. The passphrase and the data key never leave the phone. Keys are Base64 here.
 */
const PBKDF2_ITERATIONS = 600_000;
const SEALED_PREFIX = 'v1';

/** The passphrase does not fit the key record. */
export class WrongPassphraseError extends Error {}

const deriveWrappingKey = (passphrase: string, { iterations, salt }: DiaryKeyRecord) =>
  nativeCrypto.deriveKey(passphrase.normalize('NFC'), salt, iterations);

/** Creates a random data key for a new diary and wraps it with the passphrase. */
export async function createDiaryKey(passphrase: string) {
  const record: DiaryKeyRecord = {
    iterations: PBKDF2_ITERATIONS,
    salt: nativeCrypto.randomBytes(16),
    wrappedKey: '',
  };
  const wrappingKey = await deriveWrappingKey(passphrase, record);
  const key = nativeCrypto.randomBytes(32);
  const iv = nativeCrypto.randomBytes(12);
  record.wrappedKey = seal(iv, await nativeCrypto.encrypt(wrappingKey, iv, key, ''));
  return { key, record };
}

/** Returns the data key, or throws `WrongPassphraseError`. */
export async function unlockDiaryKey(passphrase: string, record: DiaryKeyRecord) {
  const wrappingKey = await deriveWrappingKey(passphrase, record);
  const { data, iv } = unseal(record.wrappedKey);
  try {
    return await nativeCrypto.decrypt(wrappingKey, iv, data, '');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ERR_DECRYPT') {
      throw new WrongPassphraseError();
    }
    throw error;
  }
}

/** Encrypts entry content, bound to its id so the text cannot be moved to another entry. */
export async function encryptDiaryEntry(
  key: string,
  id: string,
  { markdown, title }: DiaryEntryContent,
) {
  const iv = nativeCrypto.randomBytes(12);
  const text = JSON.stringify({ markdown, title });
  return seal(iv, await nativeCrypto.encryptText(key, iv, text, entryAad(id)));
}

/** Decrypts entry content; no ciphertext means a new empty entry. */
export async function decryptDiaryEntry(
  key: string,
  id: string,
  ciphertext: string | null,
): Promise<DiaryEntryContent> {
  if (ciphertext === null) return { markdown: '', title: '' };

  const { data, iv } = unseal(ciphertext);
  const content: unknown = JSON.parse(await nativeCrypto.decryptText(key, iv, data, entryAad(id)));
  if (
    typeof content !== 'object' ||
    content === null ||
    !('markdown' in content && typeof content.markdown === 'string') ||
    !('title' in content && typeof content.title === 'string')
  ) {
    throw new Error('Unsupported diary entry.');
  }
  return { markdown: content.markdown, title: content.title };
}

const entryAad = (id: string) => `diary_entry:${id}`;

const seal = (iv: string, data: string) => `${SEALED_PREFIX}.${iv}.${data}`;

function unseal(value: string) {
  const [prefix, iv, data] = value.split('.');
  if (prefix !== SEALED_PREFIX || !iv || !data) {
    throw new Error('Unsupported encrypted diary format.');
  }
  return { data, iv };
}
