# JD CPS Open API SDK (TypeScript/Node.js)

JD.com CPS Affiliate Platform TypeScript SDK

## Installation

```bash
npm install jos-open-api-sdk
# or
pnpm add jos-open-api-sdk
# or
yarn add jos-open-api-sdk
```

## Quick Start

### 1. Initialize SDK

```typescript
import * as jd from 'jos-open-api-sdk';

// Set app credentials (call once)
jd.setDefaultAppInfo('your_app_key', 'your_app_secret');
```

### 2. Call API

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

### 3. TDE Encryption/Decryption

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

  // Encrypt sensitive data (e.g., phone number)
  const cipherText = client.encryptString('16612341234');
  console.log('Encrypted:', cipherText);

  // Decrypt
  if (TdeClient.isEncryptData(cipherText)) {
    const plainText = client.decryptString(cipherText);
    console.log('Decrypted:', plainText);
  }
}
```

## API Examples

### Query Jingfen Goods

```typescript
import { UnionOpenGoodsJingfenQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenGoodsJingfenQueryRequest();
request.goodsReqDTO = {
  eliteId: 1,           // Channel ID (1=hot sales, 2=good items, ...)
  pageIndex: 1,
  pageSize: 50,
  sortName: 'price',    // Sort field
  sort: 'asc',          // asc=ascending, desc=descending
  pid: 'your_pid',      // Promotion position ID
};

const response = await request.getResponse('your_access_token');
```

### Query Orders

```typescript
import { UnionOpenOrderQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenOrderQueryRequest();
request.orderReqDTO = {
  type: 3,                                    // 1=created orders, 2=paid orders, 3=all orders
  startTime: '2024-01-01 00:00:00',
  endTime: '2024-12-31 23:59:59',
  pageIndex: 1,
  pageSize: 100,
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

### Query Coupons

```typescript
import { UnionOpenCouponQueryRequest } from 'jos-open-api-sdk';

const request = new UnionOpenCouponQueryRequest();
request.couponReqDTO = {
  pageSize: 20,
  pageIndex: 1,
  couponStyle: 1,       // Coupon type: 1=get coupon, 2=grab coupon
  takeType: 1,          // Receive type: 1=everyone, 2=members
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

### Get Promotion Link

```typescript
import { UnionOpenPromotionCommonGetRequest } from 'jos-open-api-sdk';

const request = new UnionOpenPromotionCommonGetRequest();
request.promotionReqDTO = {
  materialId: 12345,    // Product/Activity ID
  siteId: '1',          // Affiliate type: 1=JD, 2=PinGou
  pid: 'your_pid',
};

const response = await request.getResponse('your_access_token');
```

## Available API Categories

| Category | API Prefix | Description |
|----------|------------|-------------|
| Goods | UnionOpenGoods* | Product search, details, materials |
| Orders | UnionOpenOrder* | Order query, settlement info |
| Coupons | UnionOpenCoupon* | Coupon search, claiming |
| Promotion | UnionOpenPromotion* | Promotion links, conversion |
| Shop | UnionOpenShop* | Shop info query |
| Activity | UnionOpenActivity* | Activity query, registration |
| Member | UnionOpenMember* | Member info query |
| Settlement | UnionOpenSettlement* | Settlement info query |

## Development Guide

### Project Structure

```
ts-package/
├── src/
│   ├── api/
│   │   ├── base.ts              # RestApi base class
│   │   └── rest/                # API request classes
│   └── security/
│       ├── tde/                 # TDE encryption module
│       └── tde-client/          # TDE client
├── examples/                    # Usage examples
├── __tests__/                   # Unit tests
└── scripts/                     # Utility scripts
```

### Build and Test

```bash
# Install dependencies
pnpm install

# Build project
pnpm run build

# Run tests
pnpm test

# Lint code
pnpm run lint

# Clean build artifacts
pnpm run clean
```

### Generate All API Classes

The SDK provides an automatic generation script to create all ~235 API request classes from the Python SDK:

```bash
pnpm run generate
```

## Error Handling

```typescript
import { JdException, RequestException } from 'jos-open-api-sdk';

try {
  const response = await request.getResponse('access_token');
} catch (error) {
  if (error instanceof JdException) {
    // JD API business error
    console.error('Error code:', error.errorcode);
    console.error('Error message:', error.message);
    console.error('Sub code:', error.subcode);
    console.error('Sub message:', error.submsg);
  } else if (error instanceof RequestException) {
    // Network request error
    console.error('Request failed:', error.message);
  } else {
    // Other errors
    console.error('Unknown error:', error);
  }
}
```

## TDE Encryption

TDE (Transparent Data Encryption) is JD's encryption solution for protecting user privacy data (phone numbers, addresses, etc.).

### Encryption Flow

1. SDK gets/caches TDE client via `TdeClientCache`
2. Client automatically retrieves encryption keys and credentials
3. Use `encryptString()` to encrypt sensitive data
4. Use `decryptString()` to decrypt data

### Notes

- TDE client automatically manages key validity and refreshes periodically
- Encryption/decryption operations automatically log and report to JD servers
- Ensure your application has TDE usage permissions

## FAQ

### 1. How to get app_key and app_secret?

Log in to [JD Open Platform](https://open.jd.com/) and create an application to obtain credentials.

### 2. How to get access_token?

Obtain through OAuth 2.0 authorization flow. See [JD Open Platform Documentation](https://open.jd.com/helpcenter/1581/1582).

### 3. What is pid?

pid is the promotion position ID used to track promotion performance. Create a promotion position in the JD Union backend to obtain it.

### 4. How to debug the SDK?

Enable verbose logging:
```typescript
process.env.DEBUG = 'jos-sdk:*';
```

## License

MIT License

## Contributing

Issues and Pull Requests are welcome!

## Related Links

- [JD Open Platform](https://open.jd.com/)
- [JD Union](https://union.jd.com/)
- [API Documentation](https://open.jd.com/api)
