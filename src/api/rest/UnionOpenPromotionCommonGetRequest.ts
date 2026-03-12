import { RestApi } from '../base';

/**
 * Request class for jd.union.open.promotion.common.get API
 */
export class UnionOpenPromotionCommonGetRequest extends RestApi {
  promotionReqDTO?: PromotionReqDTO;

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jd.union.open.promotion.common.get';
  }

  getVersion(): string {
    return '1.0';
  }
}

/**
 * Promotion Request DTO
 */
export class PromotionReqDTO {
  materialId?: number;
  siteId?: string;
  unionId?: string;
  pid?: string;
  subUnionId?: string;
  chainId?: string;
  activityId?: number;
  couponUrl?: string;
  skuId?: number;
  goodsId?: number;
  eliteId?: number;
}
