/**
 * 桶管理接口：动态列表/创建/删除桶，以及桶级 CORS 与生命周期配置。
 * 删除桶前检查非空；配置项缺失时返回空规则而不是报错。
 */
import {
  ListBucketsCommand,
  ListObjectsV2Command,
  CreateBucketCommand,
  DeleteBucketCommand,
  GetBucketCorsCommand,
  PutBucketCorsCommand,
  DeleteBucketCorsCommand,
  GetBucketLifecycleConfigurationCommand,
  PutBucketLifecycleConfigurationCommand,
  DeleteBucketLifecycleCommand,
} from '@aws-sdk/client-s3';
import { BUCKETS, s3, resolveBucket, isValidBucketName } from './_lib/r2.js';
import config from './_lib/config.js';
import { verifyRequest } from './_lib/auth.js';
import { json, readJson } from './_lib/http.js';

const CONFIG_TYPES = ['cors', 'lifecycle'];
const CORS_METHODS = ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'];

/** 统计非目录标记对象数量。 */
async function countObjects(bucket) {
  let cursor;
  let total = 0;
  do {
    const out = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: cursor,
        MaxKeys: 1000,
      })
    );
    total += (out.Contents || []).filter((item) => !item.Key.endsWith('/')).length;
    cursor = out.IsTruncated ? out.NextContinuationToken : undefined;
  } while (cursor);
  return total;
}

/** 把 R2 桶操作异常映射到稳定的前端错误码与 HTTP 状态。 */
function bucketError(err) {
  const code = String(err?.name || err?.Code || err?.code || '');
  if (/BucketAlready|BucketExists/i.test(code) || err?.$metadata?.httpStatusCode === 409) {
    return { status: 409, error: 'BUCKET_EXISTS' };
  }
  if (/BucketNotEmpty/i.test(code)) {
    return { status: 409, error: 'BUCKET_NOT_EMPTY' };
  }
  return { status: 500, error: err.message };
}

/** 把字符串数组归一化，过滤空值并去除首尾空格。 */
function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim());
}

/** 校验并转换前端 CORS 规则为 S3 API 结构，非法返回 null。 */
function toCorsRules(rules) {
  if (!Array.isArray(rules) || rules.length === 0 || rules.length > 100) return null;
  const converted = [];
  for (const rule of rules) {
    if (!rule || typeof rule !== 'object') return null;
    const allowedOrigins = toStringArray(rule.allowedOrigins);
    const allowedMethods = toStringArray(rule.allowedMethods).map((m) => m.toUpperCase());
    if (!allowedOrigins.length || allowedMethods.some((m) => !CORS_METHODS.includes(m))) {
      return null;
    }
    converted.push({
      AllowedOrigins: allowedOrigins,
      AllowedMethods: allowedMethods,
      AllowedHeaders: toStringArray(rule.allowedHeaders),
      ExposeHeaders: toStringArray(rule.exposeHeaders),
      MaxAgeSeconds: Number.isFinite(Number(rule.maxAgeSeconds))
        ? Number(rule.maxAgeSeconds)
        : 3600,
    });
  }
  return converted;
}

/** 把 S3 CORS 规则转换为页面表单使用的扁平结构。 */
function fromCorsRules(rules) {
  return (rules || []).map((rule) => ({
    allowedOrigins: rule.AllowedOrigins || [],
    allowedMethods: rule.AllowedMethods || [],
    allowedHeaders: rule.AllowedHeaders || [],
    exposeHeaders: rule.ExposeHeaders || [],
    maxAgeSeconds: rule.MaxAgeSeconds || 3600,
  }));
}

/** 校验并转换生命周期规则为 S3 API 结构。 */
function toLifecycleRules(rules) {
  if (!Array.isArray(rules) || rules.length === 0 || rules.length > 100) return null;
  const result = rules.map((rule) => {
    if (!rule || typeof rule !== 'object') return null;
    const days = Number(rule.days);
    if (!Number.isInteger(days) || days < 1) return null;
    const status = rule.status === 'Disabled' ? 'Disabled' : 'Enabled';
    return {
      ID: typeof rule.id === 'string' && rule.id ? rule.id : `rule-${Date.now()}`,
      Status: status,
      Filter: { Prefix: typeof rule.prefix === 'string' ? rule.prefix : '' },
      Expiration: { Days: days },
    };
  });
  return result.every(Boolean) ? result : null;
}

/** 把 S3 生命周期规则转换为页面表单结构。 */
function fromLifecycleRules(rules) {
  return (rules || []).map((rule) => ({
    id: rule.ID || '',
    status: rule.Status || 'Enabled',
    prefix: rule.Filter?.Prefix || '',
    days: rule.Expiration?.Days || 30,
  }));
}

/** 配置类请求不存在时返回空规则，而不是把「尚未配置」当成错误。 */
function isMissingConfig(err) {
  const code = String(err?.name || err?.Code || err?.code || '');
  return /NoSuch.*Configuration|NoSuchBucket/i.test(code) || err?.$metadata?.httpStatusCode === 404;
}

/** 桶管理入口：列表/创建/删除及 CORS/生命周期配置读写删。 */
export default async function handler(req, res) {
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const requestUrl = new URL(req.url, 'http://localhost');
      const configType = requestUrl.searchParams.get('config');
      if (configType && CONFIG_TYPES.includes(configType)) {
        const bucket = resolveBucket(requestUrl.searchParams.get('bucket'));
        if (!bucket) return json(res, 400, { error: 'INVALID_BUCKET' });
        try {
          if (configType === 'cors') {
            const out = await s3.send(new GetBucketCorsCommand({ Bucket: bucket }));
            return json(res, 200, { rules: fromCorsRules(out.CORSRules) });
          }
          const out = await s3.send(
            new GetBucketLifecycleConfigurationCommand({ Bucket: bucket })
          );
          return json(res, 200, { rules: fromLifecycleRules(out.Rules) });
        } catch (err) {
          if (isMissingConfig(err)) return json(res, 200, { rules: [] });
          return json(res, 500, { error: err.message });
        }
      }

      const out = await s3.send(new ListBucketsCommand({}));
      const all = (out.Buckets || []).map((item) => item.Name).filter(Boolean);
      const buckets = BUCKETS.length ? all.filter((name) => BUCKETS.includes(name)) : all;
      const bucketStats = {};
      if (requestUrl.searchParams.get('stats') === '1') {
        await Promise.all(
          buckets.map(async (name) => {
            bucketStats[name] = await countObjects(name);
          })
        );
      }
      return json(res, 200, {
        buckets,
        bucketStats,
        accountId: config.r2.accountId,
        restricted: BUCKETS.length > 0,
      });
    }

    if (req.method === 'POST') {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: 'Invalid request' });
      }

      if (CONFIG_TYPES.includes(body.action)) {
        const bucket = resolveBucket(body.bucket);
        if (!bucket) return json(res, 400, { error: 'INVALID_BUCKET' });
        if (body.action === 'cors') {
          const rules = toCorsRules(body.rules);
          if (!rules) return json(res, 400, { error: 'INVALID_CONFIG' });
          await s3.send(
            new PutBucketCorsCommand({
              Bucket: bucket,
              CORSConfiguration: { CORSRules: rules },
            })
          );
        } else {
          const rules = toLifecycleRules(body.rules);
          if (!rules) return json(res, 400, { error: 'INVALID_CONFIG' });
          await s3.send(
            new PutBucketLifecycleConfigurationCommand({
              Bucket: bucket,
              LifecycleConfiguration: { Rules: rules },
            })
          );
        }
        return json(res, 200, { ok: true });
      }

      const name = typeof body.name === 'string' ? body.name.trim().toLowerCase() : '';
      if (!isValidBucketName(name)) {
        return json(res, 400, { error: 'INVALID_BUCKET_NAME' });
      }
      if (BUCKETS.length && !BUCKETS.includes(name)) {
        return json(res, 400, { error: 'BUCKET_NOT_ALLOWED' });
      }
      try {
        await s3.send(new CreateBucketCommand({ Bucket: name }));
        return json(res, 201, { ok: true, name });
      } catch (err) {
        const mapped = bucketError(err);
        return json(res, mapped.status, { error: mapped.error });
      }
    }

    if (req.method === 'DELETE') {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: 'Invalid request' });
      }

      if (CONFIG_TYPES.includes(body.action)) {
        const bucket = resolveBucket(body.bucket);
        if (!bucket) return json(res, 400, { error: 'INVALID_BUCKET' });
        try {
          if (body.action === 'cors') {
            await s3.send(new DeleteBucketCorsCommand({ Bucket: bucket }));
          } else {
            await s3.send(new DeleteBucketLifecycleCommand({ Bucket: bucket }));
          }
          return json(res, 200, { ok: true });
        } catch (err) {
          if (isMissingConfig(err)) return json(res, 200, { ok: true });
          return json(res, 500, { error: err.message });
        }
      }

      const name = resolveBucket(body.name);
      if (!name) {
        return json(res, 400, { error: 'INVALID_BUCKET' });
      }
      try {
        const existing = await s3.send(
          new ListObjectsV2Command({ Bucket: name, MaxKeys: 1 })
        );
        if ((existing.Contents || []).length > 0) {
          return json(res, 409, { error: 'BUCKET_NOT_EMPTY' });
        }
        await s3.send(new DeleteBucketCommand({ Bucket: name }));
        return json(res, 200, { ok: true, name });
      } catch (err) {
        const mapped = bucketError(err);
        return json(res, mapped.status, { error: mapped.error });
      }
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return json(res, 500, { error: err.message });
  }
}
