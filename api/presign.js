/**
 * 预签名接口：浏览器直连 R2 的上传、下载、分片任务与 ListParts。
 * 所有签名有效期 1 小时；文件二进制不经过 Serverless 函数。
 */
import {
  PutObjectCommand,
  GetObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
  ListPartsCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3, resolveBucket } from './_lib/r2.js';
import { verifyRequest } from './_lib/auth.js';
import { json, readJson } from './_lib/http.js';

/** 生成下载用的 Content-Disposition 附件响应头。 */
function attachmentDisposition(key) {
  const filename = String(key).split('/').pop() || 'download';
  const asciiName = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

/** 根据下载方式构造 GetObjectCommand 及响应头覆盖参数。 */
function getObjectCommand(bucket, key, disposition, responseContentType) {
  return new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    ResponseContentDisposition:
      disposition === 'attachment' ? attachmentDisposition(key) : 'inline',
    ResponseContentType:
      typeof responseContentType === 'string' && responseContentType
        ? responseContentType
        : undefined,
  });
}

const OPERATIONS = [
  'put',
  'get',
  'createMultipart',
  'uploadPart',
  'completeMultipart',
  'abortMultipart',
  'listParts',
];

/** 预签名入口：上传/下载/分片任务与 ListParts 查询。 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }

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

  const { key, keys, operation, contentType, disposition, responseContentType, uploadId, partNumber, parts } = body;

  try {
    if (operation === 'get' && Array.isArray(keys)) {
      if (
        keys.length === 0 ||
        keys.length > 100 ||
        keys.some((item) => typeof item !== 'string' || !item)
      ) {
        return json(res, 400, { error: 'INVALID_KEYS' });
      }
      const urls = await Promise.all(
        keys.map((item) =>
          getSignedUrl(
            s3,
            getObjectCommand(bucket, item, 'attachment', responseContentType),
            { expiresIn: 3600 }
          )
        )
      );
      return json(res, 200, { urls });
    }

    if (typeof key !== 'string' || !key || !OPERATIONS.includes(operation)) {
      return json(res, 400, { error: `key and operation (${OPERATIONS.join('|')}) are required` });
    }

    if (operation === 'put') {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: contentType || 'application/octet-stream',
      });
      const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
      return json(res, 200, { url });
    }

    if (operation === 'createMultipart') {
      const out = await s3.send(
        new CreateMultipartUploadCommand({
          Bucket: bucket,
          Key: key,
          ContentType: contentType || 'application/octet-stream',
        })
      );
      return json(res, 200, { uploadId: out.UploadId });
    }

    if (operation === 'uploadPart') {
      if (typeof uploadId !== 'string' || !uploadId || !Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000) {
        return json(res, 400, { error: 'uploadId and partNumber (1-10000) are required' });
      }
      const command = new UploadPartCommand({
        Bucket: bucket,
        Key: key,
        UploadId: uploadId,
        PartNumber: partNumber,
      });
      const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
      return json(res, 200, { url });
    }

    if (operation === 'completeMultipart') {
      if (
        typeof uploadId !== 'string' ||
        !uploadId ||
        !Array.isArray(parts) ||
        parts.length === 0 ||
        parts.some(
          (part) =>
            !part ||
            !Number.isInteger(part.partNumber) ||
            typeof part.etag !== 'string' ||
            !part.etag
        )
      ) {
        return json(res, 400, { error: 'uploadId and parts are required' });
      }
      await s3.send(
        new CompleteMultipartUploadCommand({
          Bucket: bucket,
          Key: key,
          UploadId: uploadId,
          MultipartUpload: {
            Parts: parts
              .slice()
              .sort((a, b) => a.partNumber - b.partNumber)
              .map((part) => ({ PartNumber: part.partNumber, ETag: part.etag })),
          },
        })
      );
      return json(res, 200, { ok: true });
    }

    if (operation === 'listParts') {
      if (typeof uploadId !== 'string' || !uploadId) {
        return json(res, 400, { error: 'uploadId is required' });
      }
      // 单次最多 1000 片；大文件（最多 10000 片）需按 PartNumberMarker 翻页取全。
      const parts = [];
      let partNumberMarker;
      let truncated = false;
      do {
        const out = await s3.send(
          new ListPartsCommand({
            Bucket: bucket,
            Key: key,
            UploadId: uploadId,
            MaxParts: 1000,
            PartNumberMarker: partNumberMarker,
          })
        );
        for (const part of out.Parts || []) {
          parts.push({ partNumber: part.PartNumber, etag: part.ETag, size: part.Size || 0 });
        }
        truncated = Boolean(out.IsTruncated);
        partNumberMarker = out.NextPartNumberMarker;
      } while (truncated && partNumberMarker);
      return json(res, 200, { parts, truncated });
    }

    if (operation === 'abortMultipart') {
      if (typeof uploadId !== 'string' || !uploadId) {
        return json(res, 400, { error: 'uploadId is required' });
      }
      await s3.send(
        new AbortMultipartUploadCommand({ Bucket: bucket, Key: key, UploadId: uploadId })
      );
      return json(res, 200, { ok: true });
    }

    const command = getObjectCommand(bucket, key, disposition, responseContentType);
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    return json(res, 200, { url });
  } catch (err) {
    return json(res, 500, { error: err.message });
  }
}
