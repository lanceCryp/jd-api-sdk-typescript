/**
 * TDE Exception Classes
 */

/**
 * Base exception for TDE operations
 */
export class TdeException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TdeException';
  }
}

/**
 * Exception for invalid key operations
 */
export class InvalidKeyException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidKeyException';
  }
}

/**
 * Exception for invalid token operations
 */
export class InvalidTokenException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidTokenException';
  }
}

/**
 * Exception for malformed data
 */
export class MalformedException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'MalformedException';
  }
}

/**
 * Exception for service errors
 */
export class ServiceErrorException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceErrorException';
  }
}

/**
 * Exception when no valid key is available
 */
export class NoValidKeyException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'NoValidKeyException';
  }
}

/**
 * Exception for corrupt keys
 */
export class CorruptKeyException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'CorruptKeyException';
  }
}

/**
 * Exception for invalid key permission
 */
export class InvalidKeyPermission extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidKeyPermission';
  }
}

/**
 * Exception for request voucher errors
 */
export class RequestVoucherException extends TdeException {
  constructor(message: string) {
    super(message);
    this.name = 'RequestVoucherException';
  }
}
