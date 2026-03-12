import { RestApi } from '../base';

/**
 * Request class for jd.union.open.goods.jingfen.query API
 */
export class UnionOpenGoodsJingfenQueryRequest extends RestApi {
  goodsReqDTO?: JingfenGoodsReqDTO;

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jd.union.open.goods.jingfen.query';
  }

  getVersion(): string {
    return '1.0';
  }
}

/**
 * Jingfen Goods Request DTO
 */
export class JingfenGoodsReqDTO {
  eliteId?: number;
  eliteIdList?: number[];
  pageIndex?: number;
  pageSize?: number;
  sortName?: string;
  sort?: number;
  forbidTypes?: number[];
  goodsIdList?: string[];
  xId?: string;
  ts?: number;
  pid?: string;
}
