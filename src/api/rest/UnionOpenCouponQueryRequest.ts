import { RestApi } from '../base';

/**
 * Request class for jd.union.open.coupon.query API
 */
export class UnionOpenCouponQueryRequest extends RestApi {
  couponReqDTO?: CouponReqDTO;

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jd.union.open.coupon.query';
  }

  getVersion(): string {
    return '1.0';
  }
}

/**
 * Coupon Request DTO
 */
export class CouponReqDTO {
  activityId?: number;
  couponTitle?: string;
  pageSize?: number;
  pageIndex?: number;
  couponStyle?: number;
  takeType?: number;
  freeType?: number[];
  discount?: number;
  price?: number;
  isBest?: number;
  rangeType?: number;
  cateIds?: number[];
  brandIds?: number[];
  hotCats?: number[];
  startTime?: number;
  endTime?: number;
  isHot?: number;
  forceOrientation?: number;
  goodsId?: number;
  pid?: string;
}
