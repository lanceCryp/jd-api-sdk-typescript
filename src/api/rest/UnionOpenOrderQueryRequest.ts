import { RestApi } from '../base';

/**
 * Request class for jd.union.open.order.query API
 */
export class UnionOpenOrderQueryRequest extends RestApi {
  orderReqDTO?: OrderReqDTO;

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jd.union.open.order.query';
  }

  getVersion(): string {
    return '1.0';
  }
}

/**
 * Order Request DTO
 */
export class OrderReqDTO {
  type?: number;
  startTime?: string;
  endTime?: string;
  pageIndex?: number;
  pageSize?: number;
  optType?: string;
  orderIds?: string[];
  skuId?: number;
  pid?: string;
}
