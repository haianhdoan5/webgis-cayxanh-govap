import test from 'node:test';
import assert from 'node:assert/strict';
import { createStatusRenderer, setDisplayMode } from '../src/map/renderers.js';

test('dangerous and pruning trees keep distinct colors after mode changes', () => {
  const previousDocument = globalThis.document;
  globalThis.document = { querySelectorAll: () => [] };
  try {
    const app = {
      layers: { trees: {} },
      state: {},
      fields: { tinhTrang: 'tinhtrang', duongKinhTan: 'duongkinhtan' },
      originalRenderer: {
        clone: () => ({
          type: 'unique-value',
          uniqueValueInfos: [
            { value: 'CanCatTia', symbol: { color: 'yellow' } },
            { value: 'NguyHiem', symbol: { color: 'yellow' } },
          ],
        }),
      },
    };
    for (const mode of ['standard', 'canopy', 'heatmap', 'cluster', 'standard']) {
      setDisplayMode(app, mode);
      const layer = app.layers.trees;
      assert.equal(app.state.displayMode, mode);
      if (mode === 'heatmap') {
        assert.equal(layer.renderer.type, 'heatmap');
        continue;
      }
      const colors = Object.fromEntries(
        layer.renderer.uniqueValueInfos.map((i) => [i.value, i.symbol.color]),
      );
      assert.equal(colors.NguyHiem, '#dc2626');
      assert.notEqual(colors.NguyHiem, colors.CanCatTia);
      assert.equal(new Set(Object.values(colors)).size, 4);
      assert.equal(layer.renderer.field, 'tinhtrang');
      assert.equal(layer.featureReduction?.type || null, mode === 'cluster' ? 'cluster' : null);
    }
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});

test('canopy uses mapped size field without affecting a later standard renderer', () => {
  const fields = { tinhTrang: 'status', duongKinhTan: 'canopy_diameter' };
  const canopy = createStatusRenderer(fields, true);
  assert.equal(canopy.visualVariables[0].field, 'canopy_diameter');
  canopy.uniqueValueInfos[0].symbol.color = 'purple';
  const standard = createStatusRenderer(fields);
  assert.equal(standard.visualVariables, undefined);
  assert.equal(standard.uniqueValueInfos[0].symbol.color, '#16a34a');
});
