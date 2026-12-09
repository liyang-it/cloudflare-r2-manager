/**
 * R2/S3 客户端与桶名校验。
 * 配置中保留的 buckets/bucket 兼容字段已废弃，仅在旧配置存在时作为白名单生效。
 */
import { S3Client } from '@aws-sdk/client-s3';
import config from './config.js';

const raw = config.r2.buckets ?? (config.r2.bucket ? [config.r2.bucket] : []);
export const BUCKETS = Array.isArray(raw) ? raw.filter(Boolean) : [];

/** 校验存储桶名称是否符合 S3/R2 命名规则。 */
export function isValidBucketName(name) {
  return typeof name === 'string' && /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(name);
}

/** 校验桶名并应用旧配置白名单，非法返回 null。 */
export function resolveBucket(name) {
  if (!isValidBucketName(name)) return null;
  if (BUCKETS.length && !BUCKETS.includes(name)) return null;
  return name;
}

export const s3 = new S3Client({
  region: 'auto',
  endpoint:
    config.r2.endpoint ||
    `https://${config.r2.accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: config.r2.accessKeyId,
    secretAccessKey: config.r2.secretAccessKey,
  },
  forcePathStyle: true,
});
