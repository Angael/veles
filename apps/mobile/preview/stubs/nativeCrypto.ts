/** The same functions from the browser's own WebCrypto. */
const encoder = new TextEncoder();
const toBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
const fromBase64 = (value: string) =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

async function aesGcm(
  mode: 'decrypt' | 'encrypt',
  key: string,
  iv: string,
  data: Uint8Array<ArrayBuffer>,
  additionalData: Uint8Array<ArrayBuffer>,
) {
  const aesKey = await crypto.subtle.importKey('raw', fromBase64(key), 'AES-GCM', false, [mode]);
  const params = { additionalData, iv: fromBase64(iv), name: 'AES-GCM' };
  try {
    return new Uint8Array(await crypto.subtle[mode](params, aesKey, data));
  } catch {
    throw Object.assign(new Error('Wrong key or damaged data'), { code: 'ERR_DECRYPT' });
  }
}

export const nativeCrypto = {
  decrypt: async (key: string, iv: string, data: string, additionalData: string) =>
    toBase64(await aesGcm('decrypt', key, iv, fromBase64(data), fromBase64(additionalData))),
  decryptText: async (key: string, iv: string, data: string, additionalData: string) =>
    new TextDecoder().decode(
      await aesGcm('decrypt', key, iv, fromBase64(data), encoder.encode(additionalData)),
    ),
  async deriveKey(passphrase: string, salt: string, iterations: number) {
    const material = await crypto.subtle.importKey(
      'raw',
      encoder.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const params = { hash: 'SHA-256', iterations, name: 'PBKDF2', salt: fromBase64(salt) };
    return toBase64(new Uint8Array(await crypto.subtle.deriveBits(params, material, 256)));
  },
  encrypt: async (key: string, iv: string, plain: string, additionalData: string) =>
    toBase64(await aesGcm('encrypt', key, iv, fromBase64(plain), fromBase64(additionalData))),
  encryptText: async (key: string, iv: string, text: string, additionalData: string) =>
    toBase64(
      await aesGcm('encrypt', key, iv, encoder.encode(text), encoder.encode(additionalData)),
    ),
  randomBytes: (length: number) => toBase64(crypto.getRandomValues(new Uint8Array(length))),
};
