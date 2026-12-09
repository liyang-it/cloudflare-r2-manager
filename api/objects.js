/**
 * 对象主接口：列表/详情/全桶搜索排序、建目录、删除、批量 key 检查、复制移动与文件夹重命名。
 * 删除目录只删标记并复查残留，避免误删并发上传的新对象。
 */
import {
  ListObjectsV2Command,
  DeleteObjectsCommand,
  CopyObjectCommand,
  DeleteObjectCommand,
  PutObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { s3, resolveBucket } from './_lib/r2.js';
import { getCustomDomains } from './_lib/domains.js';
import { checkDomains } from './_lib/domain-health.js';
import { verifyRequest } from './_lib/auth.js';
import { json, readJson } from './_lib/http.js';

/** 判断路径是否包含 .. 段，防止目录穿越。 */
function hasDotDotSegment(value) {
  return value.split('/').some((segment) => segment === '..');
}

/** 通过 HeadObject 判断对象是否存在。 */
async function objectExists(bucket, key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (err) {
    if (err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404) return false;
    throw err;
  }
}

const DEEP_SCAN_LIMIT = 5000;
const SEARCH_RESULT_LIMIT = 200;
const SEARCH_MAX_LIMIT = 500;
const FOLDER_RENAME_MAX_KEYS = 10000;
const COPY_CONCURRENCY = 5;
const DELETE_BATCH_SIZE = 1000;

/** 分批并发复制，避免串行逐对象复制拖到函数超时。 */
async function copyKeys(bucket, keys, sourcePrefix, destinationPrefix) {
  for (let index = 0; index < keys.length; index += COPY_CONCURRENCY) {
    const batch = keys.slice(index, index + COPY_CONCURRENCY);
    await Promise.all(
      batch.map((key) =>
        s3.send(
          new CopyObjectCommand({
            Bucket: bucket,
            CopySource: encodeURIComponent(`${bucket}/${key}`),
            Key: destinationPrefix + key.slice(sourcePrefix.length),
          })
        )
      )
    );
  }
}

/**
 * 全桶搜索/排序：R2 没有服务端检索能力，这里在函数中分页遍历并在内存过滤。
 * 为避免函数超时，最多扫描 5000 个对象；命中结果通过 offset/limit 分页返回，
 * hasMore 表示还有更多命中，scanTruncated 表示扫描窗口未覆盖整个桶。
 */
async function searchObjects(bucket, search, sortBy, order, offset, limit) {
  const query = search.trim().toLowerCase();
  const entries = [];
  const folderSet = new Set();
  let cursor;
  let scanned = 0;

  do {
    const listed = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: cursor,
        MaxKeys: 1000,
      })
    );
    for (const item of listed.Contents || []) {
      scanned += 1;
      if (!item.Key || item.Key.endsWith('/')) continue;
      if (query && !item.Key.toLowerCase().includes(query)) continue;
      entries.push({
        key: item.Key,
        size: item.Size || 0,
        lastModified: item.LastModified,
      });
      const slash = item.Key.indexOf('/');
      if (slash > 0) folderSet.add(item.Key.slice(0, slash + 1));
    }
    cursor =
      listed.IsTruncated && scanned < DEEP_SCAN_LIMIT
        ? listed.NextContinuationToken
        : undefined;
  } while (cursor);

  const direction = order === 'desc' ? -1 : 1;
  const folders = [...folderSet]
    .sort((a, b) => a.localeCompare(b) * direction)
    .slice(0, 100);
  entries.sort((a, b) => {
    let result = 0;
    if (sortBy === 'size') result = a.size - b.size;
    else if (sortBy === 'lastModified') {
      result = new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime();
    } else result = a.key.localeCompare(b.key);
    return result * direction;
  });

  const start = Math.max(0, Math.min(offset, entries.length));
  const pageSize = Math.max(1, Math.min(limit, SEARCH_MAX_LIMIT));
  const scanTruncated = scanned >= DEEP_SCAN_LIMIT;
  return {
    folders,
    objects: entries.slice(start, start + pageSize),
    matched: entries.length,
    scanned,
    offset: start,
    limit: pageSize,
    hasMore: start + pageSize < entries.length,
    scanTruncated,
    truncated: scanTruncated || start + pageSize < entries.length,
  };
}

/** 对象主入口：列表/详情/搜索排序/建目录/删除/复制移动/重命名。 */
export default async function handler(req, res) {
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const bucket = resolveBucket(url.searchParams.get('bucket'));
      if (!bucket) {
        return json(res, 400, { error: 'INVALID_BUCKET' });
      }
      const objectKey = url.searchParams.get('key');

      if (url.searchParams.get('checkDomains') === '1') {
        return json(res, 200, { results: await checkDomains(getCustomDomains(bucket)) });
      }

      if (objectKey) {
        let head;
        try {
          head = await s3.send(
            new HeadObjectCommand({ Bucket: bucket, Key: objectKey })
          );
        } catch (err) {
          if (err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404) {
            return json(res, 404, { error: 'OBJECT_NOT_FOUND' });
          }
          throw err;
        }
        return json(res, 200, {
          key: objectKey,
          size: head.ContentLength,
          lastModified: head.LastModified,
          contentType: head.ContentType || 'application/octet-stream',
          etag: head.ETag,
          metadata: head.Metadata || {},
          storageClass: head.StorageClass || 'STANDARD',
          customDomains: getCustomDomains(bucket),
        });
      }

      const prefix = url.searchParams.get('prefix') || '';
      const cursor = url.searchParams.get('cursor') || undefined;
      const search = (url.searchParams.get('search') || '').slice(0, 200);
      const sortBy = url.searchParams.get('sortBy') || '';
      const order = url.searchParams.get('order') === 'desc' ? 'desc' : 'asc';
      const offset = Number(url.searchParams.get('offset') || 0);
      const limit = Number(url.searchParams.get('limit') || SEARCH_RESULT_LIMIT);

      if (search || sortBy) {
        if (sortBy && !['name', 'size', 'lastModified'].includes(sortBy)) {
          return json(res, 400, { error: 'INVALID_SORT' });
        }
        const found = await searchObjects(
          bucket,
          search,
          sortBy,
          order,
          Number.isFinite(offset) ? offset : 0,
          Number.isFinite(limit) ? limit : SEARCH_RESULT_LIMIT
        );
        return json(res, 200, {
          bucket,
          ...found,
          mode: 'search',
          search,
          sortBy,
          order,
          cursor: null,
          marker: false,
          customDomains: getCustomDomains(bucket),
        });
      }

      const out = await s3.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: prefix,
          Delimiter: '/',
          ContinuationToken: cursor,
          MaxKeys: 100,
        })
      );

      return json(res, 200, {
        bucket,
        folders: (out.CommonPrefixes || []).map((p) => p.Prefix),
        objects: (out.Contents || [])
          .filter((o) => o.Key !== prefix)
          .map((o) => ({
            key: o.Key,
            size: o.Size,
            lastModified: o.LastModified,
          })),
        cursor: out.NextContinuationToken || null,
        truncated: out.IsTruncated || false,
        marker: (out.Contents || []).some((item) => item.Key === prefix),
        customDomains: getCustomDomains(bucket),
      });
    }

    if (req.method === 'DELETE') {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: 'Invalid request' });
      }
      const bucket = resolveBucket(body.bucket);
      if (!bucket) {
        return json(res, 400, { error: 'INVALID_BUCKET' });
      }

      if (body.prefix) {
        const prefix = body.prefix;
        if (
          typeof prefix !== 'string' ||
          !prefix.endsWith('/') ||
          prefix === '/' ||
          hasDotDotSegment(prefix)
        ) {
          return json(res, 400, { error: 'INVALID_FOLDER_PREFIX' });
        }

        const existing = await s3.send(
          new ListObjectsV2Command({
            Bucket: bucket,
            Prefix: prefix,
            MaxKeys: 2,
          })
        );
        const hasContent = (existing.Contents || []).some((o) => o.Key !== prefix);
        if (hasContent) {
          return json(res, 409, { error: 'FOLDER_NOT_EMPTY' });
        }

        // 已确认目录下只有标记对象，只删除标记，避免并发上传的新对象被误删。
        await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: prefix }));
        const remaining = await s3.send(
          new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, MaxKeys: 1 })
        );
        return json(res, 200, {
          ok: true,
          remains: (remaining.Contents || []).length > 0,
        });
      }

      const keys = body.keys;
      if (
        !Array.isArray(keys) ||
        keys.length === 0 ||
        keys.length > 1000 ||
        keys.some((key) => typeof key !== 'string' || !key)
      ) {
        return json(res, 400, { error: 'No valid keys provided' });
      }
      await s3.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: keys.map((key) => ({ Key: key })), Quiet: true },
        })
      );
      return json(res, 200, { ok: true });
    }

    if (req.method === 'POST') {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: 'Invalid request' });
      }
      const bucket = resolveBucket(body.bucket);
      if (!bucket) {
        return json(res, 400, { error: 'INVALID_BUCKET' });
      }
      if (Array.isArray(body.checkKeys)) {
        const keys = body.checkKeys;
        if (
          keys.length === 0 ||
          keys.length > 50 ||
          keys.some((key) => typeof key !== 'string' || !key)
        ) {
          return json(res, 400, { error: 'INVALID_KEYS' });
        }
        const existing = (
          await Promise.all(
            keys.map(async (key) => ((await objectExists(bucket, key)) ? key : null))
          )
        ).filter(Boolean);
        return json(res, 200, { existing });
      }
      const name = (typeof body.name === 'string' ? body.name : '')
        .trim()
        .replace(/^\/+|\/+$/g, '');
      if (
        !name ||
        name.length > 255 ||
        name.includes('/') ||
        name === '.' ||
        name === '..' ||
        name.includes('\0')
      ) {
        return json(res, 400, { error: 'Invalid folder name' });
      }
      const cleanPrefix = (typeof body.prefix === 'string' ? body.prefix : '').replace(
        /^\/+|\/+$/g,
        ''
      );
      if (hasDotDotSegment(cleanPrefix)) {
        return json(res, 400, { error: 'Invalid folder prefix' });
      }
      const prefix = cleanPrefix ? cleanPrefix + '/' : '';
      const key = prefix + name + '/';
      await s3.send(
        new PutObjectCommand({ Bucket: bucket, Key: key, Body: '' })
      );
      return json(res, 200, { ok: true, key });
    }

    if (req.method === 'PATCH') {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: 'Invalid request' });
      }
      const bucket = resolveBucket(body.bucket);
      if (!bucket) {
        return json(res, 400, { error: 'INVALID_BUCKET' });
      }

      if (body.sourcePrefix || body.destinationPrefix) {
        const { sourcePrefix, destinationPrefix } = body;
        if (
          typeof sourcePrefix !== 'string' ||
          typeof destinationPrefix !== 'string' ||
          !sourcePrefix.endsWith('/') ||
          !destinationPrefix.endsWith('/') ||
          sourcePrefix === '/' ||
          destinationPrefix === '/' ||
          hasDotDotSegment(sourcePrefix) ||
          hasDotDotSegment(destinationPrefix) ||
          destinationPrefix.startsWith(sourcePrefix) ||
          sourcePrefix.startsWith(destinationPrefix)
        ) {
          return json(res, 400, { error: 'Invalid folder rename' });
        }

        const keys = [];
        let cursor;
        do {
          const listed = await s3.send(
            new ListObjectsV2Command({
              Bucket: bucket,
              Prefix: sourcePrefix,
              ContinuationToken: cursor,
              MaxKeys: 1000,
            })
          );
          keys.push(...(listed.Contents || []).map((item) => item.Key));
          cursor = listed.IsTruncated ? listed.NextContinuationToken : undefined;
        } while (cursor);

        if (keys.length === 0) {
          return json(res, 404, { error: 'FOLDER_NOT_FOUND' });
        }
        if (keys.length > FOLDER_RENAME_MAX_KEYS) {
          return json(res, 413, { error: 'FOLDER_TOO_LARGE' });
        }

        await copyKeys(bucket, keys, sourcePrefix, destinationPrefix);
        for (let index = 0; index < keys.length; index += DELETE_BATCH_SIZE) {
          await s3.send(
            new DeleteObjectsCommand({
              Bucket: bucket,
              Delete: {
                Objects: keys.slice(index, index + DELETE_BATCH_SIZE).map((key) => ({ Key: key })),
                Quiet: true,
              },
            })
          );
        }
        return json(res, 200, { ok: true, count: keys.length });
      }

      const { source, destination, mode } = body;
      if (
        typeof source !== 'string' ||
        typeof destination !== 'string' ||
        !source ||
        !destination ||
        source === destination
      ) {
        return json(res, 400, { error: 'Invalid source or destination' });
      }
      await s3.send(
        new CopyObjectCommand({
          Bucket: bucket,
          CopySource: encodeURIComponent(`${bucket}/${source}`),
          Key: destination,
        })
      );
      if (mode !== 'copy') {
        await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: source }));
      }
      return json(res, 200, { ok: true, mode: mode === 'copy' ? 'copy' : 'move' });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return json(res, 500, { error: err.message });
  }
}
