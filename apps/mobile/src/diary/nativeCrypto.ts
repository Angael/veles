import { requireNativeModule } from 'expo';

type DiaryCryptoModule = {
  decrypt: (key: string, iv: string, data: string, additionalData: string) => Promise<string>;
  decryptText: (key: string, iv: string, data: string, additionalData: string) => Promise<string>;
  deriveKey: (passphrase: string, salt: string, iterations: number) => Promise<string>;
  encrypt: (key: string, iv: string, plain: string, additionalData: string) => Promise<string>;
  encryptText: (key: string, iv: string, text: string, additionalData: string) => Promise<string>;
  randomBytes: (length: number) => string;
};

/**
 * AES-256-GCM and PBKDF2-SHA256 with the same results as WebCrypto in the browser. Keys, IVs, and
 * data are Base64; `*Text` functions take UTF-8 text for the plain and additional data.
 * Kotlin code: `modules/diary-crypto`.
 */
export const nativeCrypto = requireNativeModule<DiaryCryptoModule>('VelesDiaryCrypto');
