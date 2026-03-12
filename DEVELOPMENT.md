# TypeScript SDK 开发指南

## 项目概述

本项目是京东 CPS Python SDK 的 TypeScript 移植版本，用于 Node.js 环境访问京东开放平台 API。

## 已完成的工作

### 1. 项目结构配置 ✅

创建了完整的 TypeScript 项目结构:

```
ts-package/
├── src/
│   ├── index.ts                    # 主导出文件
│   ├── api/
│   │   ├── index.ts
│   │   ├── base.ts                 # RestApi 基类、签名、异常
│   │   └── rest/                   # API 请求类 (自动生成)
│   └── security/
│       ├── index.ts
│       ├── tde/
│       │   ├── constants.ts        # TDE 常量
│       │   ├── tde_exceptions.ts   # TDE 异常类
│       │   ├── tde_status.ts       # TDE 状态码
│       │   └── util/
│       │       ├── base64_util.ts  # Base64 工具
│       │       └── key_encryption.ts # AES 加密工具
│       └── tde-client/
│           ├── index.ts
│           ├── tde_client.ts       # TDE 客户端核心
│           └── http_report_client.ts # 日志报告客户端
├── examples/
│   ├── basic_usage.ts              # 基础使用示例
│   └── tde_example.ts              # TDE 使用示例
├── __tests__/
│   ├── base.test.ts
│   └── tde_utils.test.ts
├── scripts/
│   └── generate-apis.ts            # API 类生成脚本
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

### 2. 核心模块实现 ✅

#### API 基础模块 (`src/api/base.ts`)
- `sign()` - MD5 签名函数
- `FileItem` - 文件上传项
- `MultiPartForm` - 多部分表单构建器
- `JdException` - JD 异常类
- `RequestException` - 请求异常类
- `RestApi` - 所有 API 请求的基类
- `AppInfo` - 应用信息类
- `setDefaultAppInfo()` / `getDefaultAppInfo()` - 全局应用配置

#### TDE 加密模块 (`src/security/tde/`)
- 常量定义 (CipherTypes, AlgoTypes, KeyUsages, KeyStatuses 等)
- 异常类定义
- Base64 编码/解码工具
- AES CBC 128 加密/解密工具

#### TDE Client 模块 (`src/security/tde-client/`)
- `Mkey` - 主密钥类
- `CacheKeyStore` - 密钥缓存存储
- `TdeClientCache` - TDE 客户端单例缓存
- `TdeClient` - TDE 客户端核心 (加密/解密)
- `HttpReportClient` - HTTP 日志报告客户端

### 3. REST API 请求类 ✅

已创建示例 API 请求类:
- `UnionOpenGoodsQueryRequest` - 商品查询
- `UnionOpenGoodsJingfenQueryRequest` - 京粉商品查询
- `UnionOpenOrderQueryRequest` - 订单查询
- `UnionOpenCouponQueryRequest` - 优惠券查询
- `UnionOpenPromotionCommonGetRequest` - 推广链接获取

### 4. 工具脚本 ✅

`scripts/generate-apis.ts` - 自动从 Python 文件生成 TypeScript API 类

### 5. 测试和示例 ✅

- 单元测试示例
- 基础使用示例
- TDE 加密示例

## 安装和构建

### 安装依赖

```bash
cd ts-package
npm install
```

### 构建项目

```bash
npm run build
```

### 运行测试

```bash
npm test
```

### 生成所有 API 类

```bash
npm run generate
```

## 使用示例

### 初始化 SDK

```typescript
import * as jd from 'jos-open-api-sdk';

// 设置应用凭证 (只需调用一次)
jd.setDefaultAppInfo('your_app_key', 'your_app_secret');
```

### 调用 API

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

### TDE 加密/解密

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

  // 加密
  const cipherText = client.encryptString('16612341234');

  // 解密
  if (TdeClient.isEncryptData(cipherText)) {
    const plainText = client.decryptString(cipherText);
    console.log(plainText);
  }
}
```

## 待完成的工作

### 1. 完善 TDE Client

- [ ] 实现 `requestVoucherToken()` 方法的完整逻辑
- [ ] 实现 `fetchMasterKeys()` 方法的完整逻辑
- [ ] 添加 RSA 签名验证

### 2. 生成所有 API 类

运行生成脚本自动创建所有 ~235 个 API 请求类:

```bash
npm run generate
```

### 3. 添加更多测试

- [ ] RestApi 集成测试
- [ ] TDE Client 完整流程测试
- [ ] 所有 API 请求类的类型测试

### 4. 文档完善

- [ ] API 参考文档
- [ ] 中文使用指南
- [ ] 常见问题 FAQ

## 与 Python 原版的差异

| 特性 | Python 版 | TypeScript 版 |
|------|----------|--------------|
| HTTP 客户端 | httpx | axios |
| 加密库 | pycryptodome | crypto-js |
| RSA | rsa | rsa-pem-from-mod-exp |
| 定时任务 | apscheduler | node-cron / setInterval |
| 系统信息 | psutil | os (Node.js 内置) |

## 发布流程

1. 更新 `package.json` 版本号
2. 运行 `npm run build`
3. 运行 `npm test` 确保测试通过
4. 运行 `npm publish` 发布到 npm

## License

MIT
