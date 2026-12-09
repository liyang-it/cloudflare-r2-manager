/** 后端错误码到 i18n key 的唯一映射入口；未知错误统一走本地化兜底文案。 */
import { t } from './i18n.js';

const ERROR_MAP = {
  INVALID_BUCKET: 'errInvalidBucket',
  INVALID_BUCKET_NAME: 'errInvalidBucketName',
  BUCKET_NOT_ALLOWED: 'errBucketNotAllowed',
  BUCKET_EXISTS: 'errBucketExists',
  BUCKET_NOT_EMPTY: 'errBucketNotEmpty',
  OBJECT_NOT_FOUND: 'errObjectNotFound',
  INVALID_FOLDER_PREFIX: 'errInvalidFolderPrefix',
  INVALID_FOLDER_RENAME: 'errInvalidFolderRename',
  INVALID_KEYS: 'errInvalidKeys',
  FOLDER_NOT_EMPTY: 'folderNotEmpty',
  FOLDER_NOT_FOUND: 'errFolderNotFound',
  FOLDER_TOO_LARGE: 'errFolderTooLarge',
  INVALID_FOLDER_NAME: 'errInvalidFolderName',
  'Invalid folder name': 'errInvalidFolderName',
  'Invalid folder prefix': 'errInvalidFolderPrefix',
  'Invalid request': 'errInvalidRequest',
  'No valid keys provided': 'errInvalidKeys',
  'Invalid source or destination': 'errInvalidSourceDestination',
  'Invalid folder rename': 'errInvalidFolderRename',
  PREVIEW_NOT_SUPPORTED: 'errPreviewUnsupported',
  PREVIEW_TOO_LARGE: 'errPreviewTooLarge',
  Unauthorized: 'errUnauthorized',
  LOGIN_TOO_MANY: 'errLoginTooMany',
  INVALID_SORT: 'errInvalidSort',
  INVALID_CONFIG: 'bucketSettingsFailed',
};

/** 把后端错误码映射为本地化文案，未知码使用兜底文案。 */
export function apiError(code, fallbackKey = 'operationFailed') {
  if (typeof code === 'string' && ERROR_MAP[code]) {
    return t(ERROR_MAP[code]);
  }
  return t(fallbackKey);
}
