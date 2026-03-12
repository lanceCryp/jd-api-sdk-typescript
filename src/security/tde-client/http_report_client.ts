/**
 * HTTP Report Client for TDE logging and metrics
 */
import * as os from 'os';
import * as crypto from 'crypto';
import { RestApi, AppInfo } from '../../api/base';
import { TdeClient } from './tde_client';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz=+-*/_|<>^~@?%&';

/**
 * HTTP Report Client for sending logs and metrics to server
 */
export class HttpReportClient {
  private reports: Map<string, any> = new Map();
  private hostInfo: string;
  private parent: TdeClient;
  private serverUrl: string;
  private accessToken: string;
  private appKey: string;
  private appSecret: string;
  private envLabel: string;
  private type: Record<string, number> = {
    init: 1,
    exception: 2,
    statistic: 3,
    event: 4,
  };
  private level: Record<string, number> = {
    info: 1,
    warn: 2,
    error: 3,
    severe: 4,
  };
  private lock: () => void = () => {};

  // Statistic record: [enccnt, deccnt, encerrcnt, decerrcnt]
  statistic: number[] = [0, 0, 0, 0];

  constructor(
    tdeClient: TdeClient,
    serverUrl: string,
    accessToken: string,
    appKey: string,
    appSecret: string
  ) {
    this.parent = tdeClient;
    this.serverUrl = serverUrl;
    this.accessToken = accessToken;
    this.appKey = appKey;
    this.appSecret = appSecret;
    this.hostInfo = HttpReportClient.getHostInfo();
    this.envLabel = this.getEnvLabel();
    this.addCpuInfo();
  }

  /**
   * Get host IP address
   */
  private static getHostInfo(): string {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      const iface = interfaces[name];
      if (!iface) continue;
      for (const info of iface) {
        if (info.family === 'IPv4' && !info.internal) {
          return info.address;
        }
      }
    }
    return 'Unknown host';
  }

  /**
   * Get environment label
   */
  private getEnvLabel(): string {
    return `${os.type()}|${os.release()}|${process.version}`;
  }

  /**
   * Add CPU info to environment label
   */
  private addCpuInfo(): void {
    const cpuInfo = os.cpus()[0]?.model || 'Unknown';
    this.envLabel = `${this.envLabel}|${cpuInfo}`;
  }

  /**
   * Flush all reports
   */
  flush(): void {
    this.insertStatisticReport();
    this.sendAllReports();
  }

  /**
   * Send all pending reports
   */
  async sendAllReports(): Promise<void> {
    for (const [key, val] of this.reports.entries()) {
      const request = new JosSecretApiReportRequest(this.serverUrl, 80);
      request.businessId = val.businessId;
      request.text = val.text;
      request.attribute = JSON.stringify(val.attributes);

      try {
        const res = await request.getResponse(this.accessToken);
        if (res && res.serviceCode === 0) {
          this.reports.delete(key);
        }
      } catch (e) {
        // Log error but continue sending other reports
      }
    }
  }

  /**
   * Insert initialization report
   */
  insertInitReport(): void {
    const initMsg = {
      businessId: this.randomString(40),
      text: 'INIT',
      attributes: {
        type: this.type.init,
        host: this.hostInfo,
        level: this.level.info,
        service: this.parent.token?.service || 'unknown',
        sdk_ver: this.parent.sdkVersion,
        env: this.envLabel,
        ts: Date.now(),
      },
    };
    this.reports.set(this.type.init.toString(), initMsg);
  }

  /**
   * Insert statistic report
   */
  insertStatisticReport(): void {
    const statisticMsg = {
      businessId: this.randomString(40),
      text: 'STATISTIC',
      attributes: {
        enccnt: String(this.statistic[0]),
        deccnt: String(this.statistic[1]),
        encerrcnt: String(this.statistic[2]),
        decerrcnt: String(this.statistic[3]),
        type: this.type.statistic,
        host: this.hostInfo,
        level: this.level.info,
        service: this.parent.token?.service || 'unknown',
        sdk_ver: this.parent.sdkVersion,
        env: this.envLabel,
        ts: Date.now(),
      },
    };
    this.reports.set(this.type.statistic.toString(), statisticMsg);
    // Reset statistics
    this.statistic = [0, 0, 0, 0];
  }

  /**
   * Insert event report
   * @param eventCode - Event code
   * @param eventDetail - Event detail
   */
  async insertEventReport(eventCode: string, eventDetail: string): Promise<void> {
    const eventMsg = {
      businessId: this.randomString(40),
      text: 'EVENT',
      attributes: {
        code: eventCode,
        event: eventDetail,
        type: this.type.event,
        host: this.hostInfo,
        level: this.level.info,
        service: this.parent.token?.service || 'unknown',
        sdk_ver: this.parent.sdkVersion,
        env: this.envLabel,
        ts: Date.now(),
      },
    };

    const request = new JosSecretApiReportRequest(this.serverUrl, 80);
    request.businessId = eventMsg.businessId;
    request.text = eventMsg.text;

    try {
      await request.getResponse(this.accessToken);
    } catch (e) {
      // Log error
    }
  }

  /**
   * Insert key update event report
   * @param eventCode - Event code
   * @param eventDetail - Event detail
   * @param majorKeyVer - Major key version
   * @param keyList - Key list
   */
  async insertKeyUpdateEventReport(
    eventCode: string,
    eventDetail: string,
    majorKeyVer: number,
    keyList: Map<string, number>
  ): Promise<void> {
    const keyUpdateEventMsg = {
      businessId: this.randomString(40),
      text: 'EVENT',
      attributes: {
        cur_key: majorKeyVer,
        keylist: Object.fromEntries(keyList),
        type: this.type.event,
        host: this.hostInfo,
        level: this.level.info,
        service: this.parent.token?.service || 'unknown',
        sdk_ver: this.parent.sdkVersion,
        env: this.envLabel,
        ts: Date.now(),
      },
    };

    const request = new JosSecretApiReportRequest(this.serverUrl, 80);
    request.businessId = keyUpdateEventMsg.businessId;
    request.text = keyUpdateEventMsg.text;
    request.attribute = JSON.stringify(keyUpdateEventMsg.attributes);

    try {
      await request.getResponse(this.accessToken);
    } catch (e) {
      // Log error
    }
  }

  /**
   * Insert error report
   * @param code - Error code
   * @param detail - Error detail
   * @param stackTrace - Stack trace
   * @param level - Error level (info, warn, error, severe)
   */
  async insertErrReport(
    code: number,
    detail: string,
    stackTrace: string,
    level: string
  ): Promise<void> {
    const errMsg = {
      businessId: this.randomString(40),
      text: 'EXCEPTION',
      attributes: {
        type: this.type.exception,
        host: this.hostInfo,
        level: this.level[level] || this.level.error,
        service: this.parent.token?.service || 'unknown',
        sdk_ver: this.parent.sdkVersion,
        env: this.envLabel,
        ts: Date.now(),
        code: code,
        msg: detail,
        heap: stackTrace,
      },
    };

    if (level === 'error' || level === 'severe') {
      const request = new JosSecretApiReportRequest(this.serverUrl, 80);
      request.businessId = errMsg.businessId;
      request.text = errMsg.text;
      request.attribute = JSON.stringify(errMsg.attributes);

      try {
        await request.getResponse(this.accessToken);
      } catch (e) {
        // Log error
      }
    } else {
      this.reports.set(code.toString(), errMsg);
    }
  }

  /**
   * Generate random string
   * @param length - Length of string
   * @returns Random string
   */
  private randomString(length: number): string {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    }
    return result;
  }
}

/**
 * Internal request class for secret API reports
 */
class JosSecretApiReportRequest extends RestApi {
  serverUrl?: string;
  businessId?: string;
  text?: string;
  attribute?: string;

  constructor(domain: string, port: number = 80) {
    super(domain, port);
  }

  process_with_url_before_request(url: string): void {
    this.serverUrl = url;
  }

  getapiname(): string {
    return 'jingdong.jos.secret.api.report.get';
  }
}
