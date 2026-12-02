import test from 'node:test';
import assert from 'node:assert/strict';
import { queryAllFeatures, queryStormPriority } from '../src/data/queries.js';
import { buildWhere } from '../src/data/filters.js';
import { careRelationship, treeFields, createDomainLabels } from '../src/data/schema.js';
import { editingPermissions } from '../src/data/permissions.js';
import { escapeCsv, makeCsv } from '../src/utils/csv.js';
import { requestJson } from '../src/data/rest.js';

class Query {
  constructor(values = {}) {
    Object.assign(this, { where: '1=1', outFields: ['*'], returnGeometry: false }, values);
  }
  clone() {
    return new Query(structuredClone({ ...this }));
  }
}
const fields = {
  maCay: 'macay',
  loaiCay: 'loaicay',
  tinhTrang: 'tinhtrang',
  chieuCao: 'chieucao',
  phuong: 'phuong',
  tuyenDuong: 'tenduong',
};
const feature = (id, attrs = {}) => ({ attributes: { oid: id, ...attrs } });
function mockLayer(total, maxRecordCount = 1000) {
  return {
    objectIdField: 'oid',
    async queryObjectIds() {
      return Array.from({ length: total }, (_, i) => i + 1);
    },
    async queryFeatures(q) {
      return {
        features: q.objectIds.slice(0, maxRecordCount).map((id) => feature(id)),
        exceededTransferLimit: q.objectIds.length > maxRecordCount,
      };
    },
  };
}
for (const total of [0, 1, 1000, 2001, 3000, 22000]) {
  test(`CSV query exports all ${total} IDs exactly once`, async () => {
    const result = await queryAllFeatures(mockLayer(total), new Query());
    assert.equal(result.length, total);
    assert.equal(new Set(result.map((f) => f.attributes.oid)).size, total);
  });
}
test('small transfer limits split batches without dropping records', async () => {
  assert.equal((await queryAllFeatures(mockLayer(355, 17), new Query())).length, 355);
});
test('missing records fail explicitly', async () => {
  const layer = mockLayer(3);
  layer.queryFeatures = async () => ({ features: [feature(1)] });
  await assert.rejects(queryAllFeatures(layer, new Query()), /thiếu bản ghi/);
});
test('export uses a cloned query even if UI changes while querying', async () => {
  const original = new Query({ where: "phuong='A'", geometry: { x: 1 } });
  const layer = mockLayer(2);
  const read = layer.queryFeatures;
  layer.queryObjectIds = async (q) => {
    assert.equal(q.where, "phuong='A'");
    original.where = "phuong='B'";
    original.geometry.x = 9;
    return [1, 2];
  };
  layer.queryFeatures = async (q) => {
    assert.equal(q.where, "phuong='A'");
    assert.equal(q.geometry.x, 1);
    return read(q);
  };
  await queryAllFeatures(layer, original);
});
test('priority includes short dangerous tree before 30 tall pruning trees', async () => {
  const data = Array.from({ length: 30 }, (_, i) =>
    feature(i, { tinhtrang: 'CanCatTia', chieucao: 40 - i / 10 }),
  );
  data.push(feature(100, { tinhtrang: 'NguyHiem', chieucao: 2 }));
  const queries = [];
  const layer = {
    objectIdField: 'oid',
    async queryFeatures(q) {
      queries.push(q);
      const status = q.where.includes("= 'NguyHiem'") ? 'NguyHiem' : 'CanCatTia';
      const rows = data
        .filter((f) => f.attributes.tinhtrang === status)
        .sort((a, b) => b.attributes.chieucao - a.attributes.chieucao);
      return {
        features: rows.slice(q.start, q.start + q.num),
        exceededTransferLimit: rows.length > q.start + q.num,
      };
    },
  };
  const result = await queryStormPriority(
    layer,
    new Query({ where: "phuong='A'", geometry: { x: 1 } }),
    fields,
  );
  assert.equal(result.length, 30);
  assert.equal(result[0].attributes.oid, 100);
  assert.ok(queries.every((q) => q.where.includes("phuong='A'") && q.geometry.x === 1));
});
test('priority handles tiny service pages', async () => {
  const layer = {
    objectIdField: 'oid',
    async queryFeatures(q) {
      const count = q.where.includes("= 'NguyHiem'") ? 25 : 10;
      const items = Array.from({ length: count }, (_, i) => feature(i));
      const size = Math.min(7, q.num);
      return {
        features: items.slice(q.start, q.start + size),
        exceededTransferLimit: q.start + size < count,
      };
    },
  };
  assert.equal((await queryStormPriority(layer, new Query(), fields)).length, 30);
});
test('anonymous and viewer remain read-only even when service advertises editing', () => {
  const capabilities = {
    operations: { supportsAdd: true, supportsUpdate: true, supportsDelete: true },
  };
  assert.deepEqual(editingPermissions(null, capabilities), {
    add: false,
    update: false,
    delete: false,
  });
  assert.deepEqual(editingPermissions({ role: 'org_user', privileges: [] }, capabilities), {
    add: false,
    update: false,
    delete: false,
  });
});
test('editor permissions intersect user privileges, effective capabilities and expiry', () => {
  const user = { privileges: ['features:user:edit'] };
  assert.deepEqual(
    editingPermissions(user, {
      operations: { supportsAdd: true, supportsUpdate: true, supportsDelete: false },
    }),
    { add: true, update: true, delete: false },
  );
  assert.equal(editingPermissions(user, { operations: { supportsAdd: true } }, 5, 10).add, false);
  assert.equal(editingPermissions(user, null).add, false);
});
test('care key is read from relationship metadata, not ambiguous MaCay column', () => {
  const tree = { layerId: 0, fields: [{ name: 'globalid' }, { name: 'macay' }] };
  const table = {
    fields: [{ name: 'parentglobalid' }, { name: 'macay' }],
    relationships: [{ id: 0, relatedTableId: 0, keyField: 'parentglobalid' }],
  };
  assert.deepEqual(careRelationship(tree, table, { id: 0, keyField: 'globalid' }), {
    primaryKey: 'globalid',
    foreignKey: 'parentglobalid',
    relationshipId: 0,
  });
  assert.throws(
    () => careRelationship(tree, { ...table, relationships: [] }, { id: 0, keyField: 'globalid' }),
    /khóa quan hệ/,
  );
});
test('search finds displayed species names and escapes quotes', () => {
  const where = buildWhere({ keyword: 'Sao đen', phuong: "O'Brien" }, fields, [
    { code: 'SAO_DEN', label: 'Sao đen' },
  ]);
  assert.ok(where.includes("loaicay IN ('SAO_DEN')"));
  assert.ok(where.includes("phuong = 'O''Brien'"));
  assert.ok(where.includes(' AND '));
});
test('storm filter takes precedence over regular status and combines ward', () => {
  const where = buildWhere({ storm: true, tinhTrang: 'Tot', phuong: 'A' }, fields);
  assert.ok(where.includes("IN ('NguyHiem', 'CanCatTia')"));
  assert.ok(!where.includes("= 'Tot'"));
});
test('CSV preserves Vietnamese, quotes, commas and newlines, neutralizes formulas', () => {
  assert.equal(escapeCsv('Gò Vấp, "A"\nB'), '"Gò Vấp, ""A""\nB"');
  assert.equal(escapeCsv('=1+1'), '"\'=1+1"');
  assert.equal(escapeCsv(-3), '"-3"');
  assert.ok(makeCsv(['Tên'], [['Cây xanh']]).startsWith('\uFEFF'));
});
test('missing required schema fails rather than querying imaginary fallback fields', () => {
  assert.throws(() => treeFields([{ name: 'OBJECTID' }]), /Thiếu trường/);
  const label = createDomainLabels([
    { name: 'kind', domain: { codedValues: [{ code: 0, name: 'Không' }] } },
  ]);
  assert.equal(label('kind', 0), 'Không');
  assert.equal(label('kind', null), 'Chưa xác định');
});
test('REST HTTP 200 with ArcGIS error 499 is a failure', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => ({ error: { code: 499, message: 'Token Required' } }),
  }));
  await assert.rejects(requestJson('https://example.test/service'), (error) => error.code === 499);
});
