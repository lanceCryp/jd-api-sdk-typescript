/**
 * TDE Status Codes and Messages
 */

export interface StatusInfo {
  code: number;
  message: string;
}

// SDK Status Codes
export const SDK_HAS_NO_AVAILABLE_KEYS: StatusInfo = {
  code: 1001,
  message: 'SDK has no available keys',
};

export const SDK_HAS_NO_CORRESPONDING_DEC_KEYS: StatusInfo = {
  code: 1002,
  message: 'SDK has no corresponding decryption keys',
};

export const SDK_TRIGGER_ROTATED_KEY_FETCH: StatusInfo = {
  code: 1003,
  message: 'SDK triggers rotated key fetch',
};

export const SDK_FAILS_TO_FETCH_UPDATED_KEYS: StatusInfo = {
  code: 1004,
  message: 'SDK fails to fetch updated keys',
};

export const SDK_HAS_CORRUPTED_CIPHER: StatusInfo = {
  code: 1005,
  message: 'SDK has corrupted cipher',
};

export const SDK_HAS_CORRUPTED_KEYS: StatusInfo = {
  code: 1006,
  message: 'SDK has corrupted keys',
};

export const SDK_HAS_NO_AVAILABLE_ENC_KEYS: StatusInfo = {
  code: 1007,
  message: 'SDK has no available encryption keys',
};

export const SDK_OPERATE_WITH_INACTIVE_KEYS: StatusInfo = {
  code: 1008,
  message: 'SDK operates with inactive keys',
};

export const SDK_OPERATE_WITH_EXPIRED_KEYS: StatusInfo = {
  code: 1009,
  message: 'SDK operates with expired keys',
};

export const SDK_USE_INEFFECTIVE_TOKEN: StatusInfo = {
  code: 1010,
  message: 'SDK uses ineffective token',
};

export const SDK_USE_HARD_EXPIRED_TOKEN: StatusInfo = {
  code: 1011,
  message: 'SDK uses hard expired token',
};

export const SDK_USE_SOFT_EXPIRED_TOKEN: StatusInfo = {
  code: 1012,
  message: 'SDK uses soft expired token',
};

export const SDK_THROW_JDK_EXCEPTION: StatusInfo = {
  code: 1013,
  message: 'SDK throws JDK exception',
};

export const SDK_USE_INVALID_TOKEN: StatusInfo = {
  code: 1014,
  message: 'SDK uses invalid token',
};

export const SDK_INTERNAL_ERROR: StatusInfo = {
  code: 1015,
  message: 'SDK internal error',
};

export const SDK_CANNOT_REACH_KMS: StatusInfo = {
  code: 1016,
  message: 'SDK cannot reach KMS',
};

export const SDK_RECEIVED_WRONG_KEYRESPONSE1: StatusInfo = {
  code: 1017,
  message: 'SDK received wrong key response - service mismatch',
};

export const SDK_RECEIVED_WRONG_KEYRESPONSE2: StatusInfo = {
  code: 1018,
  message: 'SDK received wrong key response - token ID mismatch',
};

export const SDK_REPORT_CUR_KEYVER: StatusInfo = {
  code: 1019,
  message: 'SDK report current key version',
};

// TMS Status Codes
export const TMS_REQUEST_VERIFY_FAILED: StatusInfo = {
  code: 2001,
  message: 'TMS request verification failed',
};

export const TMS_TOKEN_EXPIRE: StatusInfo = {
  code: 2002,
  message: 'TMS token expired',
};

export const TMS_NO_AVAILABLE_GRANTS_FOR_SERVICE: StatusInfo = {
  code: 2003,
  message: 'TMS no available grants for service',
};

export const TMS_TOKEN_IS_FROZEN: StatusInfo = {
  code: 2004,
  message: 'TMS token is frozen',
};

export const TMS_TOKEN_IS_REVOKE: StatusInfo = {
  code: 2005,
  message: 'TMS token is revoked',
};

export const TMS_DB_DATA_NOTFOUND_ERROR: StatusInfo = {
  code: 2006,
  message: 'TMS DB data not found error',
};
