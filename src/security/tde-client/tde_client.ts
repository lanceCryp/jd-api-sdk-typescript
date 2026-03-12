/**
 * TDE Client - Main encryption/decryption client
 */
import * as crypto from 'crypto';
import { RestApi, AppInfo } from '../../api/base';
import { HttpReportClient } from './http_report_client';
import {
  InvalidKeyException,
  InvalidTokenException,
  MalformedException,
  ServiceErrorException,
  NoValidKeyException,
  CorruptKeyException,
  RequestVoucherException,
  InvalidKeyPermission,
} from '../tde/tde_exceptions';
import * as constants from '../tde/constants';
import * as tdeStatus from '../tde/tde_status';
import * as base64Util from '../tde/util/base64_util';
import { aesEncrypt, aesDecrypt } from '../tde/util/key_encryption';

const VERSION = '2.0.4';
const KM_EPOCH = 28800; // seconds
const MINUTES_BUFFER = 10 * 60 * 1000; // milliseconds

/**
 * Token State Enum
 */
enum TokenState {
  VALID = 1,
  EXPIREWARNING = 2,
  EXPIRED = 3,
}

/**
 * Key Store Type Enum
 */
enum KStoreType {
  ENC_STORE = 1,
  DEC_STORE = 2,
}

/**
 * Master Key class for storing key information
 */
export class Mkey {
  serviceIdentifier: string;
  id: Buffer;
  ver: number;
  keyUsage: constants.KeyUsage;
  keyStatus: constants.KeyStatus;
  keyType: constants.KeyType | null;
  isValid: boolean = false;
  key: Buffer;
  expired: number;
  effective: number;
  sKey: Buffer;
  keyDigest: string;

  constructor(
    service: string,
    kid: Buffer,
    key: Buffer | null,
    kDigest: string,
    kVer: number,
    effectiveTs: number,
    expLs: number,
    kType: string,
    kUsage: string,
    kStatus: number
  ) {
    if (service === null || kid === null) {
      throw new Error('ID and App fields cannot be null.');
    }
    this.serviceIdentifier = service;
    this.id = kid;
    this.ver = kVer;

    if (kVer < -1) {
      throw new MalformedException('Invalid key version.');
    }

    this.keyUsage = constants.KeyUsages.fromValue(kUsage);
    this.keyStatus = constants.KeyStatuses.fromValue(kStatus);
    this.keyType = constants.KeyTypes.fromValue(kType);

    if (key !== null) {
      this.key = key;
      this.expired = expLs;
      this.effective = effectiveTs;
      this.sKey = key.slice(0, 16);
    } else {
      this.key = Buffer.alloc(0);
      this.sKey = Buffer.alloc(0);
    }

    this.keyDigest = kDigest;

    // Validate key digest
    const digest = crypto.createHash('sha256').update(key!).digest('hex');
    const digestBase64 = base64Util.encode_to_string(Buffer.from(digest, 'hex'));
    this.isValid = digestBase64 === kDigest;
  }

  /**
   * Encrypt plain text
   * @param text - Plain text to encrypt
   * @returns Encrypted buffer
   */
  encrypt(text: string): Buffer {
    const cipher = aesEncrypt(this, text);
    const result = Buffer.concat([
      Buffer.from([constants.CipherTypes.weak().id]),
      Buffer.from([constants.AlgoTypes.aes_cbc_128().id]),
      this.id,
      cipher,
    ]);
    return result;
  }

  /**
   * Decrypt cipher text
   * @param ct - Encrypted buffer
   * @returns Decrypted plain text
   */
  decrypt(ct: Buffer): string {
    if (ct[0] !== constants.CipherTypes.weak().id) {
      throw new Error('Unmatch CipherText Type.');
    }
    if (ct[1] !== constants.AlgoTypes.aes_cbc_128().id) {
      throw new Error(`Unmatch Encryption Algorithm Type: ${ct[1]}`);
    }
    if (!ct.slice(2, this.id.length + 2).equals(this.id)) {
      throw new MalformedException('Unmatch MKey ID.');
    }
    return aesDecrypt(this, ct.slice(2 + this.id.length));
  }
}

/**
 * Cache Key Store for managing encryption/decryption keys
 */
export class CacheKeyStore {
  private static readonly threshold_value = 3;
  private encKeyStore: Map<string, Mkey> = new Map();
  private decKeyStore: Map<string, Mkey> = new Map();
  private futureKeyIds: Set<string> = new Set();

  /**
   * Search decryption key by key ID
   */
  searchDecKey(mkIndex: Buffer): Mkey | null {
    const key = base64Util.encode_to_string(mkIndex);
    return this.decKeyStore.get(key) || null;
  }

  /**
   * Get number of keys in store
   */
  numOfKeys(kStoreType: KStoreType): number {
    if (kStoreType === KStoreType.ENC_STORE) {
      return this.encKeyStore.size;
    }
    return this.decKeyStore.size;
  }

  /**
   * Get encryption key by version
   */
  getEncKeyByVersion(keyVer: number): Mkey | null {
    for (const mKey of this.encKeyStore.values()) {
      if (keyVer === mKey.ver) {
        return mKey;
      }
    }
    return null;
  }

  /**
   * Update key in store
   */
  updateKey(base64Index: string, mKey: Mkey, kStoreType: KStoreType): void {
    const store = kStoreType === KStoreType.ENC_STORE ? this.encKeyStore : this.decKeyStore;
    const existing = store.get(base64Index);
    if (!existing || existing.keyStatus.id !== mKey.keyStatus.id) {
      store.set(base64Index, mKey);
    }
  }

  /**
   * Remove all keys
   */
  removeAllMKeys(): void {
    this.encKeyStore.clear();
    this.decKeyStore.clear();
  }

  /**
   * Remove keys by ID list
   */
  removeKeysViaList(targetList: string[], kStoreType: KStoreType): void {
    const store = kStoreType === KStoreType.ENC_STORE ? this.encKeyStore : this.decKeyStore;
    for (const target of targetList) {
      store.delete(target);
    }
  }

  /**
   * Get all key IDs
   */
  getKeyIdList(kStoreType: KStoreType): string[] {
    if (kStoreType === KStoreType.ENC_STORE) {
      return Array.from(this.encKeyStore.keys());
    }
    return Array.from(this.decKeyStore.keys());
  }

  /**
   * Reset future key IDs
   */
  resetFutureKeyIds(): void {
    this.futureKeyIds.clear();
  }

  /**
   * Update future key IDs
   */
  updateFutureKeyIds(service: string, maxVer: number): void {
    const sIndex = maxVer + 1;
    for (let idx = sIndex; idx < sIndex + CacheKeyStore.threshold_value; idx++) {
      const keyId = crypto
        .createHash('md5')
        .update(service + idx.toString())
        .digest();
      this.futureKeyIds.add(base64Util.encode_to_string(keyId));
    }
  }

  /**
   * Check if key ID is a future key
   */
  hasFutureKeyId(keyId: Buffer): boolean {
    return this.futureKeyIds.has(base64Util.encode_to_string(keyId));
  }
}

/**
 * TDE Client Cache - Singleton cache for TDE clients
 */
export class TdeClientCache {
  private static _instance: TdeClientCache;
  private static _lock = false;
  private cache: Map<string, [TdeClient, number]> = new Map();
  private lock: () => void = () => {};

  private constructor() {
    // Start background log flush thread
    this.startSchedule();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): TdeClientCache {
    if (!TdeClientCache._instance) {
      TdeClientCache._instance = new TdeClientCache();
    }
    return TdeClientCache._instance;
  }

  /**
   * Start scheduled task for flushing logs
   */
  private startSchedule(): void {
    // Flush logs every hour
    setInterval(() => {
      this.flushLogs();
    }, 3600 * 1000);
  }

  /**
   * Flush all logs
   */
  private flushLogs(): void {
    for (const [client] of this.cache.values()) {
      client.hrlc.flush();
    }
  }

  /**
   * Get or create TDE client instance
   * @param serverUrl - Server domain
   * @param accessToken - Access token
   * @param appKey - App key
   * @param appSecret - App secret
   * @returns TDE client
   */
  instance(
    serverUrl: string,
    accessToken: string,
    appKey: string,
    appSecret: string
  ): TdeClient {
    const cached = this.cache.get(accessToken);
    const now = Date.now() / 1000;

    if (!cached || now - cached[1] >= KM_EPOCH) {
      if (cached) {
        cached[0].hrlc.flush();
      }
      this.setInstance(serverUrl, accessToken, appKey, appSecret);
    }

    const [client] = this.cache.get(accessToken)!;
    return client;
  }

  /**
   * Create and cache new TDE client
   */
  private setInstance(
    serverUrl: string,
    accessToken: string,
    appKey: string,
    appSecret: string
  ): void {
    const client = new TdeClient(serverUrl, accessToken, appKey, appSecret);
    if (client !== null) {
      this.cache.set(accessToken, [client, Date.now() / 1000]);
    }
  }
}

/**
 * Internal request class for voucher info
 */
class JosVoucherInfoGetRequest extends RestApi {
  customerUserId?: number;

  constructor(domain: string, port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jingdong.jos.voucher.info.get';
  }
}

/**
 * Internal request class for master key retrieval
 */
class JosMasterKeyGetRequest extends RestApi {
  sig?: string;
  sdk_ver?: number;
  ts: number = Date.now();
  tid?: string;

  constructor(domain: string, port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jingdong.jos.master.key.get';
  }
}

/**
 * Main TDE Client for encryption/decryption operations
 */
export class TdeClient {
  serverUrl: string;
  accessToken: string;
  appKey: string;
  appSecret: string;
  token: Record<string, any> = {};
  sdkVersion: number = parseInt(VERSION[0]);
  hrlc: HttpReportClient;
  cacheKs: CacheKeyStore | null = null;
  majorKeyVer: number | null = null;
  keyChainIsReady: boolean = false;
  corruptKeyList: Set<string> = new Set();
  availableKeyList: Map<string, number> = new Map();

  constructor(serverUrl: string, accessToken: string, appKey: string, appSecret: string) {
    this.serverUrl = serverUrl;
    this.accessToken = accessToken;
    this.appKey = appKey;
    this.appSecret = appSecret;
    this.hrlc = new HttpReportClient(this, serverUrl, accessToken, appKey, appSecret);
    this.initClient();
  }

  /**
   * Initialize client
   */
  initClient(): void {
    try {
      this.requestVoucherToken();
      this.cacheKs = new CacheKeyStore();
      this.hrlc.insertInitReport();
      this.fetchMasterKeys();

      if (!this.keyChainIsReady) {
        throw new RuntimeError(tdeStatus.SDK_HAS_NO_AVAILABLE_KEYS.message);
      }
    } catch (e) {
      // Handle exceptions and report
      this.hrlc.insertErrReport(
        tdeStatus.SDK_THROW_JDK_EXCEPTION.code,
        e instanceof Error ? e.message : String(e),
        '',
        'error'
      );
      throw e;
    }
  }

  /**
   * Encrypt string and return base64 encoded result
   * @param plainText - Plain text to encrypt
   * @returns Base64 encoded cipher text
   */
  encryptString(plainText: string): string {
    return base64Util.encode_to_string(this.encrypt(plainText));
  }

  /**
   * Encrypt plain text
   * @param plainText - Plain text to encrypt
   * @returns Encrypted buffer
   */
  encrypt(plainText: string): Buffer {
    this.validateToken();
    const mKey = this.cacheKs!.getEncKeyByVersion(this.majorKeyVer!);
    this.checkKeyStatusForEncryption(mKey);

    try {
      const ct = mKey!.encrypt(plainText);
      this.hrlc.statistic[0] += 1;
      return ct;
    } catch (e) {
      this.hrlc.statistic[2] += 1;
      throw e;
    }
  }

  /**
   * Decrypt base64 encoded cipher text
   * @param base64Str - Base64 encoded cipher text
   * @returns Decrypted plain text
   */
  decryptString(base64Str: string): string {
    if (!TdeClient.isEncryptData(base64Str)) {
      return base64Str;
    }

    this.validateToken();
    const st = this.getCipherResult(Buffer.from(base64Str, 'base64'));

    if (st.status === 'UnDecryptable') {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.code,
        tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.message,
        '',
        'severe'
      );
      this.hrlc.statistic[3] += 1;
      throw new NoValidKeyException(tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.message);
    }

    if (st.status === 'Feasible') {
      this.fetchMasterKeys();
      if (st.keyid !== null && !this.cacheKs!.hasFutureKeyId(st.keyid)) {
        this.hrlc.insertErrReport(
          tdeStatus.SDK_FAILS_TO_FETCH_UPDATED_KEYS.code,
          tdeStatus.SDK_FAILS_TO_FETCH_UPDATED_KEYS.message,
          '',
          'severe'
        );
        this.hrlc.statistic[3] += 1;
        throw new NoValidKeyException(tdeStatus.SDK_FAILS_TO_FETCH_UPDATED_KEYS.message);
      }
    }

    if (st.status === 'Malformed') {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_HAS_CORRUPTED_CIPHER.code,
        tdeStatus.SDK_HAS_CORRUPTED_CIPHER.message,
        '',
        'severe'
      );
      this.hrlc.statistic[3] += 1;
      throw new MalformedException(tdeStatus.SDK_HAS_CORRUPTED_CIPHER.message);
    }

    if (st.keyid === null) {
      throw new MalformedException('Invalid cipher text format.');
    }

    const mKey = this.cacheKs!.searchDecKey(st.keyid);
    this.checkKeyStatusForDecryption(mKey);

    try {
      const pt = mKey!.decrypt(Buffer.from(base64Str, 'base64'));
      this.hrlc.statistic[1] += 1;
      return pt;
    } catch (e) {
      this.hrlc.statistic[3] += 1;
      throw e;
    }
  }

  /**
   * Check if data is encrypted
   * @param val - Data to check
   * @returns True if encrypted
   */
  static isEncryptData(val: string): boolean {
    try {
      if (typeof val !== 'string') return false;

      // Check if valid base64
      const decoded = Buffer.from(val, 'base64');
      if (decoded.toString('base64') !== val) return false;

      const b0 = decoded[0];
      if (
        b0 === constants.CipherTypes.large().id ||
        b0 === constants.CipherTypes.regular().id
      ) {
        const mkIdx = TdeClient.extractKeyId(decoded, true);
        return mkIdx !== null && mkIdx.length > 0;
      }

      return false;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get cipher result
   */
  private getCipherResult(ct: Buffer): {
    keyid: Buffer | null;
    status: string;
    strong: boolean;
  } {
    try {
      const b0 = ct[0];
      let flag = false;

      if (b0 === constants.CipherTypes.large().id || b0 === constants.CipherTypes.regular().id) {
        flag = true;
      }

      const mkIdx = TdeClient.extractKeyId(ct, flag);

      if (mkIdx === null) {
        return { keyid: null, status: 'Malformed', strong: false };
      }

      if (this.cacheKs!.searchDecKey(mkIdx) !== null) {
        return { keyid: mkIdx, status: 'Decryptable', strong: flag };
      } else if (this.cacheKs!.hasFutureKeyId(mkIdx)) {
        return { keyid: mkIdx, status: 'Feasible', strong: flag };
      } else {
        return { keyid: null, status: 'UnDecryptable', strong: false };
      }
    } catch (e) {
      return { keyid: null, status: 'Malformed', strong: false };
    }
  }

  /**
   * Extract key ID from cipher text
   */
  private static extractKeyId(ct: Buffer, strong: boolean): Buffer | null {
    if (strong) {
      const eidLen = ct.readUInt16BE(1);
      if (ct.length - 3 < eidLen) return null;
      return ct.slice(3, 3 + eidLen);
    } else {
      if (ct.length - 2 < constants.default_keyid_len) return null;
      return ct.slice(2, 2 + constants.default_keyid_len);
    }
  }

  /**
   * Validate token
   */
  private validateToken(): void {
    const now = Date.now();
    const tokenStart = this.token.start_ts - MINUTES_BUFFER;

    if (tokenStart > now) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_USE_INEFFECTIVE_TOKEN.code,
        tdeStatus.SDK_USE_INEFFECTIVE_TOKEN.message,
        '',
        'severe'
      );
      throw new InvalidTokenException(tdeStatus.SDK_USE_INEFFECTIVE_TOKEN.message);
    }

    let tokenState: TokenState;
    if (this.token.end_ts >= now) {
      tokenState = TokenState.VALID;
    } else if (this.token.end_ts + constants.token_exp_delta >= now) {
      tokenState = TokenState.EXPIREWARNING;
    } else {
      tokenState = TokenState.EXPIRED;
    }

    if (tokenState === TokenState.EXPIRED) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_USE_HARD_EXPIRED_TOKEN.code,
        tdeStatus.SDK_USE_HARD_EXPIRED_TOKEN.message,
        '',
        'severe'
      );
      throw new InvalidTokenException(tdeStatus.SDK_USE_HARD_EXPIRED_TOKEN.message);
    }

    if (tokenState === TokenState.EXPIREWARNING) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_USE_SOFT_EXPIRED_TOKEN.code,
        tdeStatus.SDK_USE_SOFT_EXPIRED_TOKEN.message,
        '',
        'warn'
      );
    }
  }

  /**
   * Check key status for encryption
   */
  private checkKeyStatusForEncryption(key: Mkey | null): void {
    if (key === null) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_HAS_NO_AVAILABLE_ENC_KEYS.code,
        tdeStatus.SDK_HAS_NO_AVAILABLE_ENC_KEYS.message,
        '',
        'severe'
      );
      this.hrlc.statistic[2] += 1;
      throw new NoValidKeyException(tdeStatus.SDK_HAS_NO_AVAILABLE_ENC_KEYS.message);
    }

    if (key.keyStatus !== constants.KeyStatuses.active()) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_OPERATE_WITH_INACTIVE_KEYS.code,
        tdeStatus.SDK_OPERATE_WITH_INACTIVE_KEYS.message,
        '',
        'severe'
      );
      this.hrlc.statistic[2] += 1;
      throw new InvalidKeyException(tdeStatus.SDK_OPERATE_WITH_INACTIVE_KEYS.message);
    }

    if (
      key.keyUsage === constants.KeyUsages.n() ||
      key.keyUsage === constants.KeyUsages.d()
    ) {
      this.hrlc.statistic[2] += 1;
      throw new InvalidKeyPermission('Key Permission Invalid.');
    }

    if (key.expired < Date.now()) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_OPERATE_WITH_EXPIRED_KEYS.code,
        tdeStatus.SDK_OPERATE_WITH_EXPIRED_KEYS.message,
        '',
        'warn'
      );
    }
  }

  /**
   * Check key status for decryption
   */
  private checkKeyStatusForDecryption(key: Mkey | null): void {
    if (key === null) {
      this.hrlc.insertErrReport(
        tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.code,
        tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.message,
        '',
        'severe'
      );
      this.hrlc.statistic[3] += 1;
      throw new NoValidKeyException(tdeStatus.SDK_HAS_NO_CORRESPONDING_DEC_KEYS.message);
    }
  }

  /**
   * Request voucher token
   */
  requestVoucherToken(): void {
    // Implementation would require the actual API request classes
    // This is a placeholder for the token request logic
  }

  /**
   * Fetch master keys from server
   */
  fetchMasterKeys(): void {
    // Implementation would require the actual API request classes
    // This is a placeholder for the key fetch logic
  }
}

/**
 * Runtime Error class
 */
class RuntimeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RuntimeError';
  }
}

/**
 * Dummy function for unused variables
 */
function dummy(_var: any): void {}
