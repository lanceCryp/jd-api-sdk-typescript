# 京东 CPS Open API SDK (TypeScript 版)

京东 CPS 开放平台 TypeScript/Node.js SDK

## 安装

```bash
npm install jos-open-api-sdk
# 或
pnpm add jos-open-api-sdk
# 或
yarn add jos-open-api-sdk
```

## 快速开始

### 1. 初始化 SDK

```typescript
import * as jd from 'jos-open-api-sdk';

// 设置应用凭证（只需调用一次）
jd.setDefaultAppInfo('your_app_key', 'your_app_secret');
```

### 2. 调用 API

```typescript
import { UnionOpenGoodsJingfenQueryRequest } from 'jos-open-api-sdk';

async function queryGoods() {
  const request = new UnionOpenGoodsJingfenQueryRequest('gw.api.360buy.com', 80);
  request.goodsReqDTO = {
    eliteId: 1,
    pageIndex: 1,
    pageSize: 20,
    pid: 'your_pid',
  };

  const response = await request.getResponse('your_access_token');
  console.log(response);
}
```

### 3. TDE 数据加密/解密

```typescript
import { TdeClientCache, TdeClient } from 'jos-open-api-sdk';

async function encryptData() {
  const cache = TdeClientCache.getInstance();
  const client = cache.instance(
    'api.m.jd.com',
    'your_access_token',
    'your_app_key',
    'your_app_secret'
  );

  // 加密敏感数据（如手机号）
  const cipherText = client.encryptString('16612341234');
  console.log('加密后:', cipherText);

  // 解密
  if (TdeClient.isEncryptData(cipherText)) {
    const plainText = client.decryptString(cipherText);
    console.log('解密后:', plainText);
  }
}
```

## 常用 API 示例

### 查询京粉商品

```typescript
import { UnionOpenGoodsJingfenQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenGoodsJingfenQueryRequest();
request.goodsReqDTO = {
  eliteId: 1,           // 频道 ID（1=热销，2=好物，...）
  pageIndex: 1,
  pageSize: 50,
  sortName: 'price',    // 排序字段
  sort: 'asc',          // asc=升序，desc=降序
  pid: 'your_pid',      // 推广位 ID
};

const response = await request.getResponse('your_access_token');
```

### 查询订单

```typescript
import { UnionOpenOrderQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenOrderQueryRequest();
request.orderReqDTO = {
  type: 3,                                    // 1=创建订单，2=付款订单，3=全部订单
  startTime: '2024-01-01 00:00:00',
  endTime: '2024-12-31 23:59:59',
  pageIndex: 1,
  pageSize: 100,
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

### 查询优惠券

```typescript
import { UnionOpenCouponQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenCouponQueryRequest();
request.couponReqDTO = {
  pageSize: 20,
  pageIndex: 1,
  couponStyle: 1,       // 优惠券类型：1=领券，2=抢券
  takeType: 1,          // 领取类型：1=所有人，2=会员
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

### 获取推广链接

```typescript
import { UnionOpenPromotionCommonGetRequest } from 'jos-open-api-sdk';

const request = new UnionOpenPromotionCommonGetRequest();
request.promotionReqDTO = {
  materialId: 12345,    // 商品/活动 ID
  siteId: '1',          // 联盟类型：1=京东，2=拼购
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

## 完整 API 列表

SDK 支持以下 API 类别：

| 类别 | API 前缀 | 说明 |
|------|----------|------|
| 商品 | UnionOpenGoods* | 商品查询、详情、素材等 |
| 订单 | UnionOpenOrder* | 订单查询、结算信息等 |
| 优惠券 | UnionOpenCoupon* | 优惠券查询、领取等 |
| 推广 | UnionOpenPromotion* | 推广链接、转链等 |
| 店铺 | UnionOpenShop* | 店铺信息查询 |
| 活动 | UnionOpenActivity* | 活动查询、报名等 |
| 会员 | UnionOpenMember* | 会员信息查询 |
| 结算 | UnionOpenSettlement* | 结算信息查询 |

## 开发指南

### 项目结构

```
ts-package/
├── src/
│   ├── api/
│   │   ├── base.ts              # RestApi 基类
│   │   └── rest/                # API 请求类
│   └── security/
│       ├── tde/                 # TDE 加密模块
│       └── tde-client/          # TDE 客户端
├── examples/                    # 使用示例
├── __tests__/                   # 单元测试
└── scripts/                     # 工具脚本
```

### 构建和测试

```bash
# 安装依赖
pnpm install

# 构建项目
pnpm run build

# 运行测试
pnpm test

# 代码检查
pnpm run lint

# 清理构建产物
pnpm run clean
```

### 生成所有 API 类

SDK 提供了自动生成脚本，可以从 Python 原版 SDK 生成所有 ~235 个 API 请求类：

```bash
pnpm run generate
```

## 错误处理

```typescript
import { JdException, RequestException } from 'jos-open-api-sdk';

try {
  const response = await request.getResponse('access_token');
} catch (error) {
  if (error instanceof JdException) {
    // JD API 业务错误
    console.error('错误码:', error.errorcode);
    console.error('错误信息:', error.message);
    console.error('子错误码:', error.subcode);
    console.error('子错误信息:', error.submsg);
  } else if (error instanceof RequestException) {
    // 网络请求错误
    console.error('请求失败:', error.message);
  } else {
    // 其他错误
    console.error('未知错误:', error);
  }
}
```

## TDE 加密说明

TDE（Transparent Data Encryption）是京东的透明数据加密方案，用于保护用户隐私数据（如手机号、地址等）。

### 加密流程

1. SDK 通过 `TdeClientCache` 获取/缓存 TDE 客户端
2. 客户端自动获取加密密钥和凭证
3. 使用 `encryptString()` 加密敏感数据
4. 使用 `decryptString()` 解密数据

### 注意事项

- TDE 客户端会自动管理密钥有效期，定期刷新
- 加密/解密操作会自动记录日志并上报到京东服务器
- 请确保您的应用有使用 TDE 的权限

## 常见问题

### 1. 如何获取 app_key 和 app_secret？

登录 [京东开放平台](https://open.jd.com/) 创建应用后获取。

### 2. 如何获取 access_token？

通过 OAuth 2.0 授权流程获取，详见 [京东开放平台文档](https://open.jd.com/helpcenter/1581/1582)。

### 3. pid 是什么？

pid 是推广位 ID，用于追踪推广效果。在京东联盟后台创建推广位后获取。

### 4. 如何调试 SDK？

启用详细日志：
```typescript
process.env.DEBUG = 'jos-sdk:*';
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 相关链接

- [京东开放平台](https://open.jd.com/)
- [京东联盟](https://union.jd.com/)
- [API 文档](https://open.jd.com/api)
