export const sqlString = (value) => `'${String(value).replace(/'/g, "''")}'`;
export const andWhere = (...parts) =>
  parts
    .filter((p) => p && p !== '1=1')
    .map((p) => `(${p})`)
    .join(' AND ') || '1=1';

export function activeQuery(app, geometry = false) {
  if (!app.layers?.trees)
    throw new Error('Dữ liệu cây xanh chưa sẵn sàng. Hãy đăng nhập hoặc tải lại.');
  const q = app.layers.trees.createQuery();
  q.where = app.state.where || '1=1';
  q.returnGeometry = geometry;
  if (app.state.geometry) {
    q.geometry = app.state.geometry.clone();
    q.spatialRelationship = 'intersects';
  }
  return q;
}

// Capture IDs once. Split chunks if a service has a smaller transfer limit.
// Missing records cause an explicit error instead of a silently incomplete CSV.
export async function queryAllFeatures(layer, query, pageSize = 200) {
  const snapshot = query.clone();
  const ids = [...new Set((await layer.queryObjectIds(snapshot)) || [])].sort((a, b) => a - b);
  const oid = layer.objectIdField;
  if (!oid) throw new Error('Dịch vụ không khai báo trường ObjectID.');
  const byId = new Map();
  async function readBatch(batch) {
    const q = snapshot.clone();
    q.objectIds = batch;
    q.outFields = [...new Set([...(snapshot.outFields || ['*']), oid])];
    q.start = 0;
    q.num = batch.length;
    const result = await layer.queryFeatures(q);
    if (result.exceededTransferLimit) {
      if (batch.length === 1) throw new Error('Dịch vụ giới hạn dữ liệu ngay cả với một bản ghi.');
      const middle = Math.ceil(batch.length / 2);
      await readBatch(batch.slice(0, middle));
      await readBatch(batch.slice(middle));
      return;
    }
    for (const feature of result.features) {
      const id = feature.attributes[oid];
      if (batch.includes(id)) byId.set(id, feature);
    }
    if (batch.some((id) => !byId.has(id)))
      throw new Error('Dữ liệu đã thay đổi hoặc trả về thiếu bản ghi. Hãy thử xuất lại.');
  }
  for (let start = 0; start < ids.length; start += pageSize)
    await readBatch(ids.slice(start, start + pageSize));
  return ids.map((id) => byId.get(id));
}

export async function queryStormPriority(layer, snapshot, fields, limit = 30) {
  const result = [];
  for (const status of ['NguyHiem', 'CanCatTia']) {
    if (result.length >= limit) break;
    const q = snapshot.clone();
    q.where = andWhere(snapshot.where, `${fields.tinhTrang} = ${sqlString(status)}`);
    q.orderByFields = [`${fields.chieuCao} DESC`, `${layer.objectIdField} ASC`];
    q.num = limit - result.length;
    q.start = 0;
    // Normally <=30 records; pagination also handles unusually small service limits.
    while (result.length < limit) {
      const page = await layer.queryFeatures(q);
      result.push(...page.features.slice(0, limit - result.length));
      if (!page.exceededTransferLimit) break;
      if (!page.features.length) throw new Error('Dịch vụ không trả được danh sách ưu tiên.');
      q.start += page.features.length;
      q.num = limit - result.length;
    }
  }
  return result;
}
