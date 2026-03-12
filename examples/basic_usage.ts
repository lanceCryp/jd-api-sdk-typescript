/**
 * Basic Usage Example for JD Open API SDK
 *
 * This example demonstrates how to use the SDK to call JD Open APIs
 */

import * as jd from './index';

// Initialize app credentials (only need to call once)
jd.setDefaultAppInfo('your_app_key', 'your_app_secret');

async function example(): Promise<void> {
  // Example 1: Query Jingfen goods
  const goodsRequest = new jd.UnionOpenGoodsJingfenQueryRequest('gw.api.360buy.com', 80);
  goodsRequest.goodsReqDTO = {
    eliteId: 1,
    pageIndex: 1,
    pageSize: 20,
    sortName: 'price',
    sort: 'asc',
    pid: 'your_pid_here',
  };

  try {
    const goodsResponse = await goodsRequest.getResponse('your_access_token');
    console.log('Goods Response:', JSON.stringify(goodsResponse, null, 2));
  } catch (error) {
    console.error('Goods query failed:', error);
  }

  // Example 2: Query orders
  const orderRequest = new jd.UnionOpenOrderQueryRequest('gw.api.360buy.com', 80);
  orderRequest.orderReqDTO = {
    type: 3, // 3 = all orders
    startTime: '2024-01-01 00:00:00',
    endTime: '2024-12-31 23:59:59',
    pageIndex: 1,
    pageSize: 50,
    pid: 'your_pid_here',
  };

  try {
    const orderResponse = await orderRequest.getResponse('your_access_token');
    console.log('Order Response:', JSON.stringify(orderResponse, null, 2));
  } catch (error) {
    console.error('Order query failed:', error);
  }

  // Example 3: Query coupons
  const couponRequest = new jd.UnionOpenCouponQueryRequest('gw.api.360buy.com', 80);
  couponRequest.couponReqDTO = {
    pageSize: 20,
    pageIndex: 1,
    pid: 'your_pid_here',
  };

  try {
    const couponResponse = await couponRequest.getResponse('your_access_token');
    console.log('Coupon Response:', JSON.stringify(couponResponse, null, 2));
  } catch (error) {
    console.error('Coupon query failed:', error);
  }
}

// Run example
example().catch(console.error);
