import test from 'node:test';
import assert from 'node:assert/strict';
import { initFilters } from '../src/features/filters.js';
import { describeAttributeScope } from '../src/data/filters.js';

test('applied scope stays unchanged when the user edits controls without applying', async () => {
  const controls = Object.fromEntries(
    [
      'filterPhuong',
      'filterTuyenDuong',
      'filterLoaiCay',
      'filterTinhTrang',
      'searchInput',
      'btnSearch',
      'btnApplyFilter',
      'btnStormFilter',
      'btnResetFilter',
    ].map((id) => [id, { value: '', addEventListener() {} }]),
  );
  const previousDocument = globalThis.document;
  globalThis.document = { getElementById: (id) => controls[id] };
  try {
    controls.filterPhuong.value = 'P1';
    const app = {
      layers: { trees: {} },
      fields: { phuong: 'Phuong' },
      state: { storm: false },
      label: (field, value) => (value === 'P1' ? 'Phường 1' : 'Phường 2'),
      care: { select() {} },
      table: { select() {} },
      async refresh() {},
    };
    const filters = initFilters(app);
    await filters.apply(false);
    assert.equal(app.state.attributeDescription, 'Phường 1');
    controls.filterPhuong.value = 'P2';
    assert.equal(app.state.attributeDescription, 'Phường 1');
    assert.ok(app.state.where.includes('P1'));
    await filters.apply(false);
    assert.equal(app.state.attributeDescription, 'Phường 2');
    assert.ok(app.state.where.includes('P2'));
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});

test('storm scope omits a status ignored by the query and preserves the keyword', () => {
  assert.equal(
    describeAttributeScope(
      { storm: true, tinhTrang: 'Tot', keyword: '  CX01  ' },
      {},
      (_, value) => value,
    ),
    'Từ khóa: CX01; Nguy hiểm / Cần cắt tỉa',
  );
});
