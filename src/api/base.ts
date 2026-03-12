import * as CryptoJS from 'crypto-js';

/**
 * Generate MD5 signature for API requests
 * @param secret - App secret key
 * @param parameters - Request parameters object
 * @returns Uppercase MD5 hash
 */
export function sign(secret: string, parameters: Record<string, any>): string {
  let strParameters = '';

  if (parameters) {
    const keys = Object.keys(parameters).sort();
    strParameters = keys.reduce((acc, key) => acc + key + parameters[key], '');
    strParameters = `${secret}${strParameters}${secret}`;
  }

  return CryptoJS.MD5(strParameters).toString().toUpperCase();
}

/**
 * Convert value to string
 */
export function mixStr(value: any): string {
  if (typeof value === 'string') {
    return value;
  } else if (Buffer.isBuffer(value)) {
    return value.toString('utf-8');
  } else {
    return String(value);
  }
}

/**
 * File item for multipart form uploads
 */
export class FileItem {
  filename?: string;
  content?: Buffer;

  constructor(filename?: string, content?: Buffer) {
    this.filename = filename;
    this.content = content;
  }
}

/**
 * Multipart form builder for file uploads
 */
export class MultiPartForm {
  private formFields: Array<[string, string]> = [];
  private files: Array<[string, string, string, Buffer]> = [];
  private boundary: string = 'NODE_SDK_BOUNDARY';

  getContentType(): string {
    return `multipart/form-data; boundary=${this.boundary}`;
  }

  addField(name: string, value: string): void {
    this.formFields.push([name, String(value)]);
  }

  addFile(
    fieldName: string,
    filename: string,
    fileHandle: Buffer,
    mimetype?: string
  ): void {
    if (!mimetype) {
      mimetype = 'application/octet-stream';
    }
    this.files.push([fieldName, filename, mimetype, fileHandle]);
  }

  toString(): Buffer {
    const parts: Buffer[] = [];
    const partBoundary = `--${this.boundary}`;

    // Add form fields
    for (const [name, value] of this.formFields) {
      parts.push(Buffer.from(`${partBoundary}\r\n`, 'utf-8'));
      parts.push(
        Buffer.from(`Content-Disposition: form-data; name="${name}"\r\n`, 'utf-8')
      );
      parts.push(Buffer.from('Content-Type: text/plain; charset=UTF-8\r\n', 'utf-8'));
      parts.push(Buffer.from(`\r\n${value}\r\n`, 'utf-8'));
    }

    // Add files
    for (const [fieldName, filename, contentType, body] of this.files) {
      parts.push(Buffer.from(`${partBoundary}\r\n`, 'utf-8'));
      parts.push(
        Buffer.from(
          `Content-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\n`,
          'utf-8'
        )
      );
      parts.push(Buffer.from(`Content-Type: ${contentType}\r\n`, 'utf-8'));
      parts.push(Buffer.from('Content-Transfer-Encoding: binary\r\n', 'utf-8'));
      parts.push(Buffer.from('\r\n', 'utf-8'));
      parts.push(body);
      parts.push(Buffer.from('\r\n', 'utf-8'));
    }

    // Add closing boundary
    parts.push(Buffer.from(`${partBoundary}--\r\n`, 'utf-8'));

    return Buffer.concat(parts);
  }
}

/**
 * JD API Exception
 */
export class JdException extends Error {
  errorcode: string = '';
  subcode: string = '';
  submsg: string = '';
  application_host: string = '';
  service_host: string = '';

  constructor(message?: string) {
    super(message);
    this.name = 'JdException';
  }

  toString(): string {
    return (
      `errorcode=${this.errorcode} ` +
      `message=${this.message} ` +
      `subcode=${this.subcode} ` +
      `submsg=${this.submsg} ` +
      `application_host=${this.application_host} ` +
      `service_host=${this.service_host}`
    );
  }
}

/**
 * Request Exception for network errors
 */
export class RequestException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RequestException';
  }
}

/**
 * Base class for all REST API requests
 */
export abstract class RestApi {
  private __domain: string;
  private __port: number;
  private __httpmethod: string = 'POST';
  protected __app_key?: string;
  protected __secret?: string;

  constructor(domain: string, port: number = 80) {
    this.__domain = domain;
    this.__port = port;

    // Try to get default app info if available
    const defaultInfo = getDefaultAppInfo();
    if (defaultInfo) {
      this.__app_key = defaultInfo.appkey;
      this.__secret = defaultInfo.secret;
    }
  }

  /**
   * Get request headers
   */
  protected getRequestHeader(): Record<string, string> {
    return {
      'Content-type': 'application/x-www-form-urlencoded',
      'Cache-Control': 'no-cache',
      'Connection': 'Keep-Alive',
    };
  }

  /**
   * Set app info (appkey and secret)
   * @param appinfo - App info object
   */
  setAppInfo(appinfo: AppInfo): void {
    this.__app_key = appinfo.appkey;
    this.__secret = appinfo.secret;
  }

  /**
   * Get API name (method name for JD API)
   */
  abstract getapiname(): string;

  /**
   * Get API version
   */
  getVersion(): string {
    return '2.0';
  }

  /**
   * Get multipart parameter names (for file uploads)
   */
  getMultipartParas(): string[] {
    return [];
  }

  /**
   * Get parameter translation map
   */
  getTranslateParas(): Record<string, string> {
    return {};
  }

  /**
   * Check request parameters before sending
   */
  protected _check_request(): void {
    // Override in subclasses for validation
  }

  /**
   * Process URL before request
   */
  protected process_with_url_before_request(url: string): void {
    // Override in subclasses if needed
  }

  /**
   * Send request and get response
   * @param access_token - OAuth access token
   * @param version - API version (optional)
   * @param timeout - Request timeout in seconds
   * @param ssl - Use HTTPS
   */
  async getResponse(
    access_token?: string,
    version?: string,
    timeout: number = 30,
    ssl: boolean = false
  ): Promise<any> {
    const axios = (await import('axios')).default;

    const sys_parameters: Record<string, any> = {
      app_key: this.__app_key!,
      v: version ?? this.getVersion(),
      method: this.getapiname(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 23) + '+0000',
    };

    if (access_token) {
      sys_parameters.access_token = access_token;
    }

    // Build URL
    let url = this.__domain;
    if (!url.startsWith('http')) {
      url = (ssl ? 'https://' : 'http://') + url;
    }

    // Ensure URL ends with /routerjson
    if (!url.endsWith('/routerjson')) {
      url = url.replace(/\/$/, '') + '/routerjson';
    }

    this.process_with_url_before_request(url);

    // Get application parameters
    const application_parameter = this.getApplicationParameters();

    // Encode application parameters as JSON
    sys_parameters['360buy_param_json'] = JSON.stringify(application_parameter);

    // Generate signature
    sys_parameters.sign = sign(this.__secret!, sys_parameters);

    // Send request
    try {
      let response;
      if (this.__httpmethod === 'POST') {
        response = await axios.post(url, sys_parameters, {
          headers: this.getRequestHeader(),
          timeout: timeout * 1000,
        });
      } else {
        const queryString = new URLSearchParams(sys_parameters).toString();
        response = await axios.get(`${url}?${queryString}`, {
          timeout: timeout * 1000,
        });
      }
      return response.data;
    } catch (error: any) {
      throw new RequestException(
        `HTTP request failed: ${error.message}`
      );
    }
  }

  /**
   * Get application parameters from instance properties
   */
  protected getApplicationParameters(): Record<string, any> {
    const application_parameter: Record<string, any> = {};
    const translate_parameter = this.getTranslateParas();

    for (const [key, value] of Object.entries(this)) {
      if (
        !key.startsWith('__') &&
        !this.getMultipartParas().includes(key) &&
        !key.startsWith('_RestApi__') &&
        value !== null &&
        value !== undefined
      ) {
        // Remove leading underscore if present
        const paramKey = key.startsWith('_') ? key.substring(1) : key;
        application_parameter[paramKey] = value;
      }
    }

    // Apply parameter translations
    for (const [key, value] of Object.entries(application_parameter)) {
      if (translate_parameter[key]) {
        application_parameter[translate_parameter[key]] = value;
        delete application_parameter[key];
      }
    }

    return application_parameter;
  }
}

/**
 * App info class for storing appkey and secret
 */
export class AppInfo {
  appkey: string;
  secret: string;

  constructor(appkey: string, secret: string) {
    this.appkey = appkey;
    this.secret = secret;
  }
}

// Global default app info
let defaultAppInfo: AppInfo | null = null;

/**
 * Get default app info
 */
export function getDefaultAppInfo(): AppInfo | null {
  return defaultAppInfo;
}

/**
 * Set default app info (only need to call once)
 * @param appkey - App key from JD Open Platform
 * @param secret - App secret from JD Open Platform
 */
export function setDefaultAppInfo(appkey: string, secret: string): void {
  defaultAppInfo = new AppInfo(appkey, secret);
}
