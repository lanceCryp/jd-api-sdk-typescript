/**
 * TDE (Transparent Data Encryption) Usage Example
 *
 * This example demonstrates how to use the TDE client for encryption/decryption
 */

import { TdeClientCache, TdeClient } from '../src/security/tde-client';

async function tdeExample(): Promise<void> {
  // Get TDE client from cache (singleton pattern)
  const cache = TdeClientCache.getInstance();

  const client = cache.instance(
    'api.m.jd.com', // Server domain
    'your_access_token',
    'your_app_key',
    'your_app_secret'
  );

  // Example 1: Encrypt a string
  const plainText = '16612341234'; // Example: phone number
  const cipherText = client.encryptString(plainText);
  console.log('Encrypted:', cipherText);

  // Example 2: Check if data is encrypted
  const isEncrypted = TdeClient.isEncryptData(cipherText);
  console.log('Is encrypted:', isEncrypted);

  // Example 3: Decrypt the string
  if (isEncrypted) {
    const decryptedText = client.decryptString(cipherText);
    console.log('Decrypted:', decryptedText);
  }

  // Example 4: Handle non-encrypted data (returns as-is)
  const nonEncrypted = 'plain text';
  const result = client.decryptString(nonEncrypted);
  console.log('Non-encrypted result:', result);
}

// Run example
tdeExample().catch((error) => {
  console.error('TDE example failed:', error);
});
