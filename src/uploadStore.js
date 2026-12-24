/**
 * 上传任务的跨页面持久化。
 * 浏览器无法序列化 File 对象，因此这里只保存任务元数据；
 * 刷新后用户重新选择原文件（按名称/大小/修改时间匹配）即可从已上传分片继续。
 */
const STORAGE_KEY = 'r2_upload_tasks';
const MAX_TASKS = 50;

/** 规范化持久化的上传任务记录，并把运行中状态降级为可恢复状态。 */
function normalize(record) {
  if (!record || typeof record !== 'object') return null;
  if (typeof record.id !== 'number' || typeof record.key !== 'string') return null;
  const status = typeof record.status === 'string' ? record.status : 'error';
  // 刷新后内存中的 File 已丢失，运行中的任务统一降级为可恢复状态。
  const safeStatus = ['signing', 'uploading'].includes(status) ? 'paused' : status;
  if (!['paused', 'error', 'cancelled', 'success'].includes(safeStatus)) return null;
  return {
    id: record.id,
    name: String(record.name || record.key.split('/').pop() || record.key),
    size: Number(record.size) || 0,
    lastModified: Number(record.lastModified) || 0,
    type: typeof record.type === 'string' ? record.type : '',
    bucket: String(record.bucket || ''),
    targetPrefix: String(record.targetPrefix || ''),
    key: record.key,
    status: safeStatus,
    progress: Number(record.progress) || 0,
    error: '',
    uploadId: typeof record.uploadId === 'string' ? record.uploadId : '',
    partSize: Number(record.partSize) || 0,
    parts: Array.isArray(record.parts) ? record.parts : [],
    completedBytes: Number(record.completedBytes) || 0,
    createdAt: Number(record.createdAt) || Date.now(),
    // 本地压缩后的任务仍按原文件匹配，刷新重选原文件后再压缩一次即可续传。
    compressed: Boolean(record.compressed),
    sourceName: typeof record.sourceName === 'string' ? record.sourceName : '',
    sourceSize: Number(record.sourceSize) || 0,
    sourceLastModified: Number(record.sourceLastModified) || 0,
  };
}

/** 从 localStorage 读取可恢复的上传任务。 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalize)
      .filter(Boolean)
      .filter((task) => task.status !== 'success')
      .slice(0, MAX_TASKS);
  } catch {
    return [];
  }
}

/** 把上传任务元数据写入 localStorage，失败时静默降级。 */
export function saveTasks(tasks) {
  try {
    const payload = tasks
      .filter((task) => task.status !== 'success')
      .slice(0, MAX_TASKS)
      .map((task) => ({
        id: task.id,
        name: task.name,
        size: task.size,
        lastModified: task.lastModified,
        type: task.type,
        bucket: task.bucket,
        targetPrefix: task.targetPrefix,
        key: task.key,
        status: task.status,
        progress: task.progress,
        uploadId: task.uploadId,
        partSize: task.partSize,
        parts: task.parts,
        completedBytes: task.completedBytes,
        createdAt: task.createdAt,
        compressed: task.compressed,
        sourceName: task.sourceName,
        sourceSize: task.sourceSize,
        sourceLastModified: task.sourceLastModified,
      }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage 不可用（隐私模式/超额）时降级为会话内上传，不影响主流程。
  }
}

/** 按名称、大小和修改时间为恢复任务匹配原文件（压缩任务优先按原始文件信息匹配）。 */
export function matchFile(task, file) {
  const targetName = task.compressed && task.sourceName ? task.sourceName : task.name;
  const targetSize = task.compressed && task.sourceSize ? task.sourceSize : task.size;
  const targetTime = task.compressed && task.sourceLastModified ? task.sourceLastModified : task.lastModified;
  return (
    file.name === targetName &&
    file.size === targetSize &&
    (!targetTime || file.lastModified === targetTime)
  );
}
