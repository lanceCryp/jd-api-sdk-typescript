/**
 * AES encryption/decryption utilities for TDE
 */
import * as CryptoJS from 'crypto-js';
import { Mkey } from '../../tde-client/tde_client';

const IV_SIZE = 16;

/**
 * Calculate padding bytes count for PKCS7 padding
 * @param data - Plain text data
 * @returns Number of padding bytes needed
 */
function addBytesCount(data: string): number {
  const count = Buffer.byteLength(data, 'utf-8');
  if (count % IV_SIZE !== 0) {
    return IV_SIZE - (count % IV_SIZE);
  }
  return IV_SIZE;
}

/**
 * Encrypt plain text using AES CBC 128
 * @param mKey - Master key object
 * @param plainText - Plain text to encrypt
 * @returns Encrypted data with IV prefix (Buffer)
 */
export function aesEncrypt(mKey: Mkey, plainText: string): Buffer {
  // Generate random IV
  const iv = CryptoJS.lib.WordArray.random(IV_SIZE);

  // Apply PKCS7 padding
  const paddingCount = addBytesCount(plainText);
  const paddedData = plainText + String.fromCharCode(paddingCount).repeat(paddingCount);

  // Convert key and data to CryptoJS format
  const keyWordArray = CryptoJS.lib.WordArray.create(mKey.sKey as any);
  const data = CryptoJS.enc.Utf8.parse(paddedData);

  // Encrypt
  const encrypted = CryptoJS.AES.encrypt(data, keyWordArray, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.NoPadding, // We handle padding manually
  });

  // Combine IV and encrypted data
  const ivBuffer = Buffer.from(iv.toString(CryptoJS.enc.Hex), 'hex');
  const encryptedBuffer = Buffer.from(encrypted.ciphertext.toString(CryptoJS.enc.Hex), 'hex');

  return Buffer.concat([ivBuffer, encryptedBuffer]);
}

/**
 * Decrypt cipher text using AES CBC 128
 * @param mKey - Master key object
 * @param cipherText - Encrypted data with IV prefix (Buffer)
 * @returns Decrypted plain text
 */
export function aesDecrypt(mKey: Mkey, cipherText: Buffer): string {
  // Extract IV and encrypted data
  const iv = cipherText.slice(0, IV_SIZE);
  const encryptedData = cipherText.slice(IV_SIZE);

  // Convert to CryptoJS format
  const keyWordArray = CryptoJS.lib.WordArray.create(mKey.sKey as any);
  const ivCrypto = CryptoJS.enc.Hex.parse(iv.toString('hex'));
  const dataCrypto = CryptoJS.enc.Hex.parse(encryptedData.toString('hex'));

  // Decrypt
  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: dataCrypto } as CryptoJS.lib.CipherParams,
    keyWordArray,
    {
      iv: ivCrypto,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.NoPadding,
    }
  );

  // Convert to string and remove PKCS7 padding
  const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8);

  // Remove PKCS7 padding
  if (decryptedStr.length > 0) {
    const paddingCount = decryptedStr.charCodeAt(decryptedStr.length - 1);
    if (paddingCount > 0 && paddingCount <= IV_SIZE) {
      return decryptedStr.slice(0, -paddingCount);
    }
  }

  return decryptedStr;
}

/**
 * Wrap a data key using master key (no padding)
 * @param mKey - Master key object
 * @param dataKey - Data key to wrap (must be multiple of 16 bytes)
 * @returns Wrapped key or null if invalid length
 */
export function wrap(mKey: Mkey, dataKey: string): Buffer | null {
  const dataKeyBuffer = Buffer.from(dataKey, 'utf-8');

  if (dataKeyBuffer.length % IV_SIZE !== 0) {
    return null;
  }

  // Use zero IV for wrapping
  const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');
  const keyWordArray = CryptoJS.lib.WordArray.create(mKey.sKey as any);
  const data = CryptoJS.enc.Hex.parse(dataKeyBuffer.toString('hex'));

  const encrypted = CryptoJS.AES.encrypt(data, keyWordArray, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.NoPadding,
  });

  return Buffer.from(encrypted.ciphertext.toString(CryptoJS.enc.Hex), 'hex');
}

/**
 * Unwrap a wrapped data key
 * @param mKey - Master key object
 * @param cipherText - Wrapped key (Buffer)
 * @returns Unwrapped data key
 */
export function unwrap(mKey: Mkey, cipherText: Buffer): string {
  const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');
  const keyWordArray = CryptoJS.lib.WordArray.create(mKey.sKey as any);
  const data = CryptoJS.enc.Hex.parse(cipherText.toString('hex'));

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: data } as CryptoJS.lib.CipherParams,
    keyWordArray,
    {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.NoPadding,
    }
  );

  return decrypted.toString(CryptoJS.enc.Utf8);
}
