import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import { DEFAULT_READ_SERVICE_URL } from '../src/config/defaults.js';

// Only anonymous metadata/count GET requests; never generate tokens or apply edits.
export async function inspectPublicLayer(serviceUrl, layerId, fetchImpl = fetch) {
  const base = new URL(serviceUrl);
  if (
    !['http:', 'https:'].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  )
    throw new Error('URL dịch vụ phải là HTTP(S), không chứa tài khoản, query hoặc token.');
  if (!/\/FeatureServer\/?$/.test(base.pathname))
    throw new Error('URL phải kết thúc bằng /FeatureServer, chưa kèm ID lớp.');
  if (!Number.isSafeInteger(layerId) || layerId < 0)
    throw new Error('ID lớp phải là số nguyên không âm.');
  const layerUrl = `${base.href.replace(/\/$/, '')}/${layerId}`;
  const checks = [];
  for (const [name, suffix] of [
    ['metadata', '?f=json'],
    ['count', '/query?where=1%3D1&returnCountOnly=true&f=json'],
  ]) {
    const start = performance.now();
    let httpStatus = null;
    try {
      const response = await fetchImpl(layerUrl + suffix, {
        signal: AbortSignal.timeout(15000),
        credentials: 'omit',
        redirect: 'error',
      });
      httpStatus = response.status;
      const body = await response.json();
      const arcgisCode = body?.error?.code;
      let status = 'PASS';
      if ([498, 499].includes(arcgisCode)) status = 'BLOCKED_AUTH';
      else if (!response.ok || body?.error) status = 'FAIL';
      else if (name === 'metadata' && (!body?.objectIdField || !Array.isArray(body?.fields)))
        status = 'INVALID_RESPONSE';
      else if (name === 'count' && (!Number.isSafeInteger(body?.count) || body.count < 0))
        status = 'INVALID_RESPONSE';
      const result = { name, status, httpStatus, arcgisCode: arcgisCode ?? null };
      if (status === 'PASS' && name === 'count') result.count = body.count;
      if (status === 'PASS' && name === 'metadata') {
        result.advertisedCapabilities = String(body.capabilities || '');
        result.editingAdvertised = /\b(Create|Update|Delete|Editing)\b/i.test(
          result.advertisedCapabilities,
        );
      }
      checks.push({ ...result, durationMs: Math.round(performance.now() - start) });
    } catch {
      checks.push({
        name,
        status: 'NETWORK_OR_RESPONSE_ERROR',
        httpStatus,
        durationMs: Math.round(performance.now() - start),
      });
    }
  }
  return { layerUrl, checks, anonymousReadPassed: checks.every((c) => c.status === 'PASS') };
}

async function main() {
  const mode = process.argv[2] || 'production';
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const report = await inspectPublicLayer(
    env.VITE_READ_SERVICE_URL || DEFAULT_READ_SERVICE_URL,
    Number(env.VITE_TREE_LAYER_ID || 0),
  );
  console.log(JSON.stringify({ checkedAt: new Date().toISOString(), mode, ...report }, null, 2));
  console.log(
    'Chỉ kiểm tra đọc ẩn danh từ Node; chưa kiểm chứng CORS, quyền ghi, tài khoản hoặc giao diện.',
  );
  if (!report.anonymousReadPassed) process.exitCode = 1;
  else if (report.checks.some((c) => c.editingAdvertised)) {
    console.log(
      'Cần rà soát: metadata quảng bá khả năng biên tập. Chưa thử ghi để kết luận quyền thực tế.',
    );
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error(
      'Không kiểm tra được cấu hình. Kiểm tra URL FeatureServer, ID lớp và mode trong .env.local.',
    );
    process.exitCode = 1;
  });
}
