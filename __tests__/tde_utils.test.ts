import * as base64Util from '../src/security/tde/util/base64_util';

describe('Base64 Utility', () => {
  describe('encode_to_string', () => {
    it('should encode string to base64', () => {
      const input = 'hello world';
      const encoded = base64Util.encode_to_string(input);
      expect(encoded).toBe(Buffer.from(input, 'utf-8').toString('base64'));
    });

    it('should encode buffer to base64', () => {
      const input = Buffer.from('hello world', 'utf-8');
      const encoded = base64Util.encode_to_string(input);
      expect(encoded).toBe(input.toString('base64'));
    });
  });

  describe('decode_to_string', () => {
    it('should decode base64 to string', () => {
      const input = 'aGVsbG8gd29ybGQ=';
      const decoded = base64Util.decode_to_string(input);
      expect(decoded).toBe('hello world');
    });
  });

  describe('decode_to_buffer', () => {
    it('should decode base64 to buffer', () => {
      const input = 'aGVsbG8gd29ybGQ=';
      const decoded = base64Util.decode_to_buffer(input);
      expect(decoded).toBeInstanceOf(Buffer);
      expect(decoded.toString('utf-8')).toBe('hello world');
    });
  });

  describe('round trip', () => {
    it('should encode and decode correctly', () => {
      const original = 'test data 测试数据';
      const encoded = base64Util.encode_to_string(original);
      const decoded = base64Util.decode_to_string(encoded);
      expect(decoded).toBe(original);
    });
  });
});
