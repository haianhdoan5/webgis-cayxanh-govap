import Graphic from '@arcgis/core/Graphic.js';
import Circle from '@arcgis/core/geometry/Circle.js';
import SketchViewModel from '@arcgis/core/widgets/Sketch/SketchViewModel.js';
import { $, on, text, show } from '../utils/dom.js';

export function initSpatial(app) {
  const sketch = new SketchViewModel({
    view: app.view,
    layer: app.spatialLayer,
    updateOnGraphicClick: false,
    polygonSymbol: {
      type: 'simple-fill',
      color: [37, 99, 235, 0.16],
      outline: { color: '#1d4ed8', width: 2 },
    },
  });
  let mode = null;
  function stop() {
    mode = null;
    sketch.cancel();
    show('btnFinishPolygon', false);
    $('viewDiv').classList.remove('drawing-cursor');
    $('btnSpatialPolygon').classList.remove('active');
  }
  function clear(refresh = true) {
    stop();
    app.spatialLayer.removeAll();
    app.state.geometry = null;
    app.state.spatialDescription = '';
    app.state.revision++;
    text('spatialStatus', 'Chưa chọn vùng không gian.');
    if (refresh) return app.refresh();
  }
  async function apply(geometry, description) {
    app.state.geometry = geometry;
    app.state.spatialDescription = description;
    await app.refresh();
    text('spatialStatus', `${description}: ${$('treeCountVal').textContent}`);
    if (geometry.extent) await app.view.goTo(geometry.extent.expand(1.25));
  }
  sketch.on('create', (event) => {
    if (event.state !== 'complete') return;
    mode = null;
    show('btnFinishPolygon', false);
    $('btnSpatialPolygon').classList.remove('active');
    $('viewDiv').classList.remove('drawing-cursor');
    apply(event.graphic.geometry, 'Vùng chọn đa giác').catch(app.handleError);
  });
  on('btnSpatialRadius', () => {
    if (!app.layers) throw new Error('Dữ liệu chưa sẵn sàng.');
    const radius = Number($('radiusInput').value);
    if (!Number.isFinite(radius) || radius < 50 || radius > 3000)
      throw new Error('Bán kính phải từ 50 đến 3000 mét.');
    stop();
    mode = 'radius';
    app.care.select(null);
    $('viewDiv').classList.add('drawing-cursor');
    text('spatialStatus', `Chọn tâm bán kính ${radius} m trên bản đồ.`);
  });
  on('btnSpatialPolygon', () => {
    if (!app.layers) throw new Error('Dữ liệu chưa sẵn sàng.');
    stop();
    mode = 'polygon';
    app.care.select(null);
    app.spatialLayer.removeAll();
    show('btnFinishPolygon', true);
    $('btnSpatialPolygon').classList.add('active');
    text('spatialStatus', 'Nhấp các đỉnh; nhấp đúp hoặc chọn Hoàn tất để kết thúc.');
    sketch.create('polygon');
  });
  on('btnFinishPolygon', () => sketch.complete());
  on('btnClearSpatial', () => clear());
  app.view.on('click', async (event) => {
    try {
      if (mode === 'polygon') return; // Sketch owns these pointer events.
      if (mode === 'radius') {
        event.stopPropagation();
        const radius = Number($('radiusInput').value);
        if (!Number.isFinite(radius) || radius < 50 || radius > 3000)
          throw new Error('Bán kính phải từ 50 đến 3000 mét.');
        const geometry = new Circle({
          center: event.mapPoint,
          radius,
          radiusUnit: 'meters',
          geodesic: true,
        });
        stop();
        app.spatialLayer.removeAll();
        app.spatialLayer.add(new Graphic({ geometry, symbol: sketch.polygonSymbol }));
        await apply(geometry, `Bán kính ${radius} m`);
        return;
      }
      const trees = app.layers?.trees;
      if (!trees) return;
      const hit = await app.view.hitTest(event, { include: trees });
      if (trees !== app.layers?.trees || mode) return;
      const feature = hit.results.find(
        (r) => r.graphic?.layer === trees && !r.graphic.isAggregate,
      )?.graphic;
      app.care.select(feature || null);
      app.table.select(feature || null);
    } catch (error) {
      app.handleError(error);
    }
  });
  return {
    clear,
    get drawing() {
      return mode !== null;
    },
  };
}
