import { RestApi } from '../base';

/**
 * Request class for jd.union.open.goods.query API
 */
export class UnionOpenGoodsQueryRequest extends RestApi {
  goodsReqDTO?: GoodsReqDTO;

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return 'jd.union.open.goods.query';
  }

  getVersion(): string {
    return '1.0';
  }
}

/**
 * Goods Request DTO
 */
export class GoodsReqDTO {
  cid1?: number;
  cid2?: number;
  cid3?: number;
  pageIndex?: number;
  pageSize?: number;
  skuIds?: string;
  keyword?: string;
  pricefrom?: number;
  priceto?: number;
  commissionShareStart?: number;
  commissionShareEnd?: number;
  owner?: number;
  sortName?: string;
  sort?: number;
  isCoupon?: number;
  isPG?: number;
  pingouPriceStart?: number;
  pingouPriceEnd?: number;
  isHot?: number;
  brandCode?: string;
  shopId?: number;
  hasContent?: number;
  hasBestCoupon?: number;
  pid?: number;
  fields?: string;
  forbidTypes?: number[];
  jxFlags?: number[];
  shopLevelFrom?: number;
  isbn?: string;
  spuId?: number;
  couponUrl?: string;
  deliveryType?: number;
  eliteType?: number;
  isSeckill?: number;
  isPresale?: number;
  isReserve?: number;
  bonusId?: number;
  area?: number;
  isOversea?: number;
  userIdType?: number;
  userId?: string;
  channelId?: number;
  ip?: string;
  provinceId?: number;
  cityId?: number;
  countryId?: number;
  townId?: number;
  itemIds?: string;
  sceneId?: number;
  searchPosition?: number;
  cPin?: string;
  open_id_buyer?: string;
  xid_buyer?: string;
}
