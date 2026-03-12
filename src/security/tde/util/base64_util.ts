/**
 * Base64 encoding/decoding utilities
 */

/**
 * Encode buffer/string to base64 string
 * @param data - Data to encode
 * @returns Base64 encoded string
 */
export function encode_to_string(data: Buffer | string): string {
  if (typeof data === 'string') {
    return Buffer.from(data, 'utf-8').toString('base64');
  }
  return data.toString('base64');
}

/**
 * Decode base64 string to buffer
 * @param data - Base64 encoded string
 * @returns Decoded buffer
 */
export function decode_to_buffer(data: string): Buffer {
  return Buffer.from(data, 'base64');
}

/**
 * Decode base64 string to UTF-8 string
 * @param data - Base64 encoded string
 * @returns Decoded string
 */
export function decode_to_string(data: string): string {
  return Buffer.from(data, 'base64').toString('utf-8');
}
