/**
 * TDE (Transparent Data Encryption) Constants
 */

// Default algorithm configurations
export const default_kdf_algo = 'HmacSHA256';
export const default_kid_algo = 'MD5';
export const default_certdigest_algo = 'SHA-256';
export const default_token_sign_algo = 'HmacSHA256';
export const default_token_verify_algo = 'SHA256withRSA';
export const default_character = 'UTF-8';
export const default_dkey_len = 16;
export const default_keyid_len = 16;
export const default_cipherblk_len = 16;
export const min_salt_len = 16;

// HTTP configuration
export const http_timeout = 5000; // 500ms
export const http_retry_count = 2;

// Token expiration delta (30 days in milliseconds)
export const token_exp_delta = 2592000000;

// TMS Production Token Public Key
export const TMS_PROD_TOKEN_PUB_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA3/Y3RW2mCS2+h/wdRB
LbjqJJI61NbWkErnWYbgZZ8woinlIyur2A6KhoCUs0SPOrJVP65Cv+6OJnPCzr5
gCUb1C1i1HTPRMyPuvjOnlS8Llp5t0DCCSZdcu3UKsJwDC5d0/z+lBj9YNfUew/
C3GhMNvPWPIv6iWlXaG2jPNtsXFuFr/kCJXZVqOmJQ6BO3X2PaV05QJEz/xszvi
zpws6df1QN0Ol5dQpeCr5NMBVpxojBG1RGcfchJJ8D1dVYqt0BozD6BBhGrusfb
KwnBIrQpZZalxzlpCFTbf/6jdrm8fdMI8hymU3tx60PyxUiFi03jaO9/IkfLRc8U
n2uYYrWQIDAQAB
-----END PUBLIC KEY-----`;

// TMS Production Token Certificate
export const TMS_PROD_TOKEN_CERT = `-----BEGIN CERTIFICATE-----
MIIEcDCCA1igAwIBAgIJAKCBMSvIHNiEMA0GCSqGSIb3DQEBBQUAMIGAMQswCQYD
VQQGEwJDTjEQMA4GA1UECBMHQmVpamluZzEQMA4GA1UEBxMHQmVpamluZzEPMA0G
A1UEChMGSkQuQ09NMQwwCgYDVQQLEwNKT1MxEzARBgNVBAMTCmpvcy5qZC5jb20x
GTAXBgkqhkiG9w0BCQEWCmpvc0BqZC5jb20wIBcNMTkwMzE1MDQ1NTM2WhgPMjA1
OTAzMDUwNDU1MzZaMIGAMQswCQYDVQQGEwJDTjEQMA4GA1UECBMHQmVpamluZzEQ
MA4GA1UEBxMHQmVpamluZzEPMA0GA1UEChMGSkQuQ09NMQwwCgYDVQQLEwNKT1Mx
EzARBgNVBAMTCmpvcy5qZC5jb20xGTAXBgkqhkiG9w0BCQEWCmpvc0BqZC5jb20w
ggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQDf9jdFbaYJLb6H/B1EEtuO
okkjrU1taQSudZhuBlnzCiKeUjK6vYDoqGgJSzRI86slU/rkK/7o4mc8LOvmAJRv
ULWLUdM9EzI+6+M6eVLwuWnm3QMIJJl1y7dQqwnAMLl3T/P6UGP1g19R7D8LcaEw
289Y8i/qJaVdobaM822xcW4Wv+QIldlWo6YlDoE7dfY9pXTlAkTP/GzO+LOnCzp1
/VA3Q6Xl1Cl4Kvk0wFWnGiMEbVEZx9yEknwPV1Viq3QGjMPoEGEau6x9srCcEitC
lllqXHOWkIVNt//qN2ubx90wjyHKZTe3HrQ/LFSIWLTeNo738iR8tFzxSfa5hitZ
AgMBAAGjgegwgeUwHQYDVR0OBBYEFHYHDa2moq7nEccftSm3x72QBWWJMIG1BgNV
HSMEga0wgaqAFHYHDa2moq7nEccftSm3x72QBWWJoYGGpIGDMIGAMQswCQYDVQQG
EwJDTjEQMA4GA1UECBMHQmVpamluZzEQMA4GA1UEBxMHQmVpamluZzEPMA0GA1UE
ChMGSkQuQ09NMQwwCgYDVQQLEwNKT1MxEzARBgNVBAMTCmpvcy5qZC5jb20xGTAX
BgkqhkiG9w0BCQEWCmpvc0BqZC5jb22CCQCggTEryBzYhDAMBgNVHRMEBTADAQH/
MA0GCSqGSIb3DQEBBQUAA4IBAQAr9qLL6qkNJjtcOzYM5afdyt+KBF9iwIcKG8ca
NUPNXwOFnOFw/JBKR4svjafvV3rSGs7ZtVMmASLUhrtStwfJJvXV7tdyqC0p44u/
sWK6SHoTNIHX+kXbzKrkwggqeTiUlHDTw60BP/mmbrYhIwOiTNvI247iWZ4IxxyD
bpFULv0gBfTVuc/ATWrHTI2pT78lIectDgUCpTOAhQIvE0PLK9nZjrsSCvW7tRED
PC+6KCPYQAzxmKvRRMCHXkAVeqb/0M6GEXBIT0aYEBHKdQ7s4g1VSGrbMUL5mQsA
+3fYhR+QEhE8PboH5kVct1V9tiMpx7kymJQKVfNufC3FIlyr
-----END CERTIFICATE-----`;

/**
 * Cipher Type enum class
 */
export class CipherType {
  constructor(public readonly id: number) {}
}

export class CipherTypes {
  private static readonly __WEAK = new CipherType(0);
  private static readonly __REGULAR = new CipherType(1);
  private static readonly __LARGE = new CipherType(2);

  static weak(): CipherType {
    return CipherTypes.__WEAK;
  }

  static regular(): CipherType {
    return CipherTypes.__REGULAR;
  }

  static large(): CipherType {
    return CipherTypes.__LARGE;
  }

  static fromValue(value: number): CipherType {
    switch (value) {
      case 0:
        return CipherTypes.__WEAK;
      case 1:
        return CipherTypes.__REGULAR;
      case 2:
        return CipherTypes.__LARGE;
      default:
        throw new Error('Unknown cipher type.');
    }
  }
}

/**
 * Algorithm Type enum class
 */
export class AlgoType {
  constructor(public readonly id: number) {}
}

export class AlgoTypes {
  private static readonly __AES_CBC_128 = new AlgoType(4);

  static aes_cbc_128(): AlgoType {
    return AlgoTypes.__AES_CBC_128;
  }

  static fromValue(value: number): AlgoType | null {
    if (value === 4) {
      return AlgoTypes.__AES_CBC_128;
    }
    return null;
  }
}

/**
 * Key Type enum class
 */
export class KeyType {
  constructor(public readonly id: number) {}
}

export class KeyTypes {
  private static readonly __AES = new KeyType(0);

  static aes(): KeyType {
    return KeyTypes.__AES;
  }

  static fromValue(value: string | null): KeyType | null {
    if (value === null) {
      throw new Error('Key type is null.');
    }
    if (value === 'AES') {
      return KeyTypes.__AES;
    }
    return null;
  }
}

/**
 * Key Usage enum class
 */
export class KeyUsage {
  constructor(public readonly id: number) {}
}

export class KeyUsages {
  private static readonly __N = new KeyUsage(-1);  // none
  private static readonly __E = new KeyUsage(0);   // encryption only
  private static readonly __D = new KeyUsage(1);   // decryption only
  private static readonly __ED = new KeyUsage(2);  // both

  static n(): KeyUsage {
    return KeyUsages.__N;
  }

  static e(): KeyUsage {
    return KeyUsages.__E;
  }

  static d(): KeyUsage {
    return KeyUsages.__D;
  }

  static ed(): KeyUsage {
    return KeyUsages.__ED;
  }

  static fromValue(value: string | null): KeyUsage {
    if (value === null) {
      throw new Error('Key usage is null.');
    }
    switch (value) {
      case 'N':
        return KeyUsages.__N;
      case 'E':
        return KeyUsages.__E;
      case 'D':
        return KeyUsages.__D;
      case 'ED':
        return KeyUsages.__ED;
      default:
        throw new Error('Unknown key usage.');
    }
  }
}

/**
 * Key Status enum class
 */
export class KeyStatus {
  constructor(public readonly id: number) {}
}

export class KeyStatuses {
  private static readonly __ACTIVE = new KeyStatus(0);
  private static readonly __SUSPENDED = new KeyStatus(1);
  private static readonly __REVOKED = new KeyStatus(2);

  static active(): KeyStatus {
    return KeyStatuses.__ACTIVE;
  }

  static suspended(): KeyStatus {
    return KeyStatuses.__SUSPENDED;
  }

  static revoked(): KeyStatus {
    return KeyStatuses.__REVOKED;
  }

  static fromValue(value: number): KeyStatus {
    switch (value) {
      case 0:
        return KeyStatuses.__ACTIVE;
      case 1:
        return KeyStatuses.__SUSPENDED;
      case 2:
        return KeyStatuses.__REVOKED;
      default:
        throw new Error('Unknown key status.');
    }
  }
}
