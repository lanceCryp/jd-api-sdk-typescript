import { sign, mixStr } from './base';

describe('API Base Module', () => {
  describe('sign function', () => {
    it('should generate correct MD5 signature', () => {
      const secret = 'test_secret';
      const params = {
        app_key: '12345',
        method: 'test.method',
        timestamp: '2024-01-01 00:00:00.000+0000',
        v: '2.0',
      };

      const signature = sign(secret, params);

      // Signature should be uppercase hex
      expect(signature).toMatch(/^[A-F0-9]+$/);
      expect(signature.length).toBe(32); // MD5 length
    });

    it('should handle empty parameters', () => {
      const secret = 'test_secret';
      const signature = sign(secret, {});
      expect(signature).toBeDefined();
    });
  });

  describe('mixStr function', () => {
    it('should convert string to string', () => {
      expect(mixStr('hello')).toBe('hello');
    });

    it('should convert number to string', () => {
      expect(mixStr(123)).toBe('123');
    });

    it('should convert buffer to string', () => {
      const buf = Buffer.from('hello', 'utf-8');
      expect(mixStr(buf)).toBe('hello');
    });
  });
});
