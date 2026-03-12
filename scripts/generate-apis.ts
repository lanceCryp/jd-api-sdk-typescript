#!/usr/bin/env node

/**
 * Script to generate all REST API request classes from Python source files
 *
 * Usage: npm run generate
 */

import * as fs from 'fs';
import * as path from 'path';

const PYTHON_REST_DIR = path.join(__dirname, '..', '..', 'jd', 'api', 'rest');
const TS_OUTPUT_DIR = path.join(__dirname, '..', 'src', 'api', 'rest');

// Map of Python class names to their parameter DTOs
const apiMappings: Record<string, { dtoName: string; dtoFields: string[] }> = {
  UnionOpenGoodsQueryRequest: {
    dtoName: 'GoodsReqDTO',
    dtoFields: [
      'cid1?: number;', 'cid2?: number;', 'cid3?: number;',
      'pageIndex?: number;', 'pageSize?: number;',
      'skuIds?: string;', 'keyword?: string;',
      'pricefrom?: number;', 'priceto?: number;',
      'commissionShareStart?: number;', 'commissionShareEnd?: number;',
      'owner?: number;', 'sortName?: string;', 'sort?: number;',
      'isCoupon?: number;', 'isPG?: number;',
      'pingouPriceStart?: number;', 'pingouPriceEnd?: number;',
      'isHot?: number;', 'brandCode?: string;', 'shopId?: number;',
      'hasContent?: number;', 'hasBestCoupon?: number;',
      'pid?: number;', 'fields?: string;',
      'forbidTypes?: number[];', 'jxFlags?: number[];',
      'shopLevelFrom?: number;', 'isbn?: string;', 'spuId?: number;',
      'couponUrl?: string;', 'deliveryType?: number;',
      'eliteType?: number;', 'isSeckill?: number;',
      'isPresale?: number;', 'isReserve?: number;',
      'bonusId?: number;', 'area?: number;', 'isOversea?: number;',
      'userIdType?: number;', 'userId?: string;',
      'channelId?: number;', 'ip?: string;',
      'provinceId?: number;', 'cityId?: number;',
      'countryId?: number;', 'townId?: number;',
      'itemIds?: string;', 'sceneId?: number;',
      'searchPosition?: number;', 'cPin?: string;',
      'open_id_buyer?: string;', 'xid_buyer?: string;',
    ],
  },
  UnionOpenGoodsJingfenQueryRequest: {
    dtoName: 'JingfenGoodsReqDTO',
    dtoFields: [
      'eliteId?: number;', 'eliteIdList?: number[];',
      'pageIndex?: number;', 'pageSize?: number;',
      'sortName?: string;', 'sort?: string;',
      'forbidTypes?: number[];', 'goodsIdList?: string[];',
      'xId?: string;', 'ts?: number;', 'pid?: string;',
    ],
  },
  UnionOpenOrderQueryRequest: {
    dtoName: 'OrderReqDTO',
    dtoFields: [
      'type?: number;', 'startTime?: string;', 'endTime?: string;',
      'pageIndex?: number;', 'pageSize?: number;',
      'optType?: string;', 'orderIds?: string[];',
      'skuId?: number;', 'pid?: string;',
    ],
  },
  UnionOpenCouponQueryRequest: {
    dtoName: 'CouponReqDTO',
    dtoFields: [
      'activityId?: number;', 'couponTitle?: string;',
      'pageSize?: number;', 'pageIndex?: number;',
      'couponStyle?: number;', 'takeType?: number;',
      'freeType?: number[];', 'discount?: number;',
      'price?: number;', 'isBest?: number;',
      'rangeType?: number;', 'cateIds?: number[];',
      'brandIds?: number[];', 'hotCats?: number[];',
      'startTime?: number;', 'endTime?: number;',
      'isHot?: number;', 'forceOrientation?: number;',
      'goodsId?: number;', 'pid?: string;',
    ],
  },
  UnionOpenPromotionCommonGetRequest: {
    dtoName: 'PromotionReqDTO',
    dtoFields: [
      'materialId?: number;', 'siteId?: string;',
      'unionId?: string;', 'pid?: string;',
      'subUnionId?: string;', 'chainId?: string;',
      'activityId?: number;', 'couponUrl?: string;',
      'skuId?: number;', 'goodsId?: number;',
      'eliteId?: number;',
    ],
  },
};

// Default DTO fields for APIs without specific mappings
const defaultDtoFields: string[] = [
  '// Add request parameters here',
  '// Example: fieldName?: string;',
];

/**
 * Convert Python class name to TypeScript
 * (Strip "Request" suffix for API name extraction)
 */
function extractApiName(className: string): string {
  return className.replace('Request', '');
}

/**
 * Parse Python file to extract fields
 */
function parsePythonFile(filePath: string): { className: string; apiName: string; fields: string[]; version: string } {
  const content = fs.readFileSync(filePath, 'utf-8');

  // Extract class name
  const classMatch = content.match(/class\s+(\w+Request)\s*\(/);
  const className = classMatch ? classMatch[1] : 'UnknownRequest';

  // Extract API name from getapiname method
  const apiNameMatch = content.match(/return\s+['"]([^'"]+)['"]/);
  const apiName = apiNameMatch ? apiNameMatch[1] : '';

  // Extract version from get_version method
  const versionMatch = content.match(/return\s+['"](\d+\.\d+)['"]/);
  const version = versionMatch ? versionMatch[1] : '1.0';

  // Extract fields from DTO class
  const fields: string[] = [];
  const dtoClassMatch = content.match(/class\s+\w+DTO\s*\([^)]*\)\s*:(?:\s*\n\s*[^#\n]*)*([\s\S]*?)(?=\nclass|\Z)/);

  if (dtoClassMatch) {
    const dtoContent = dtoClassMatch[1];
    const fieldMatches = dtoContent.matchAll(/self\.(\w+)\s*=\s*None/g);

    for (const match of fieldMatches) {
      fields.push(`${match[1]}?: any;`);
    }
  }

  return { className, apiName, fields, version };
}

/**
 * Generate TypeScript class for a single API
 */
function generateTsClass(className: string, apiName: string, version: string, fields: string[]): string {
  const dtoName = `${className.replace('Request', '')}DTO`;

  return `import { RestApi } from '../base';

/**
 * Request class for ${apiName} API
 * Auto-generated by generate-apis.ts
 */
export class ${className} extends RestApi {
  ${dtoName.toLowerCase()}?: ${dtoName};

  constructor(domain: string = 'gw.api.360buy.com', port: number = 80) {
    super(domain, port);
  }

  getapiname(): string {
    return '${apiName}';
  }

  getVersion(): string {
    return '${version}';
  }
}

/**
 * Request DTO for ${apiName}
 */
export class ${dtoName} {
  ${fields.length > 0 ? fields.join('\n  ') : '// TODO: Add request parameters'}
}
`;
}

/**
 * Main function to generate all APIs
 */
function generateAllApis(): void {
  // Ensure output directory exists
  if (!fs.existsSync(TS_OUTPUT_DIR)) {
    fs.mkdirSync(TS_OUTPUT_DIR, { recursive: true });
  }

  const generatedClasses: string[] = [];
  const exports: string[] = [];

  // Read all Python files
  const pythonFiles = fs.readdirSync(PYTHON_REST_DIR).filter(f => f.endsWith('Request.py'));

  console.log(`Found ${pythonFiles.length} Python API files to process...\n`);

  for (const pyFile of pythonFiles) {
    try {
      const filePath = path.join(PYTHON_REST_DIR, pyFile);
      const { className, apiName, fields, version } = parsePythonFile(filePath);

      // Skip if class already exists or is a duplicate
      if (generatedClasses.includes(className)) {
        console.log(`Skipping duplicate: ${className}`);
        continue;
      }

      // Use predefined fields if available, otherwise use parsed fields
      const mapping = apiMappings[className];
      const finalFields = mapping?.dtoFields || (fields.length > 0 ? fields : defaultDtoFields);

      // Generate TypeScript class
      const tsContent = generateTsClass(className, apiName, version, finalFields);
      const outputPath = path.join(TS_OUTPUT_DIR, `${className}.ts`);

      fs.writeFileSync(outputPath, tsContent);
      generatedClasses.push(className);
      exports.push(`export { ${className}, ${mapping?.dtoName || className.replace('Request', '') + 'DTO' } } from './${className}';`);

      console.log(`Generated: ${className}`);
    } catch (error) {
      console.error(`Error processing ${pyFile}:`, error);
    }
  }

  // Generate index.ts with all exports
  const indexContent = `// Auto-generated REST API exports
// Generated by generate-apis.ts

${exports.join('\n')}
`;

  fs.writeFileSync(path.join(TS_OUTPUT_DIR, 'index.ts'), indexContent);
  console.log(`\n✅ Generated ${generatedClasses.length} API classes successfully!`);
  console.log(`Output directory: ${TS_OUTPUT_DIR}`);
}

// Run the generator
generateAllApis();
