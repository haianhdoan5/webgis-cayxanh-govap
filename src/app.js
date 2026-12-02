import { createMap } from './map/createMap.js';
import { createServiceLoader } from './data/loadService.js';
import { activeQuery } from './data/queries.js';
import { config } from './config/services.js';
import { initTable } from './features/table.js';
import { initCare } from './features/care.js';
import { initFilters } from './features/filters.js';
import { initSpatial } from './features/spatial.js';
import { initAuth } from './features/auth.js';
import { initStatistics } from './features/statistics.js';
import { initExportCsv } from './features/exportCsv.js';
import { initPrint } from './features/print.js';
import { initDisplay } from './features/display.js';
import { $, notify, text } from './utils/dom.js';

export async function createApplication() {
  const app = {
    ...createMap(),
    session: null,
    layers: null,
    state: {
      where: '1=1',
      geometry: null,
      spatialDescription: '',
      storm: false,
      selected: null,
      displayMode: 'standard',
      revision: 0,
    },
    handleError(error) {
      if (error.name !== 'AbortError')
        notify(error.message || 'Thao tác thất bại. Vui lòng thử lại.', true);
    },
    scope() {
      const parts = ['filterPhuong', 'filterTuyenDuong', 'filterLoaiCay', 'filterTinhTrang']
        .filter((id) => $(id).value)
        .map((id) => $(id).selectedOptions[0].text);
      if ($('searchInput').value.trim()) parts.push(`Từ khóa: ${$('searchInput').value.trim()}`);
      if (app.state.storm) parts.push('Nguy hiểm / Cần cắt tỉa');
      if (app.state.spatialDescription) parts.push(app.state.spatialDescription);
      return parts.length ? `Phạm vi: ${parts.join('; ')}` : 'Phạm vi: toàn bộ dữ liệu hiện tại';
    },
    async focusTree(feature, syncTable = true) {
      const trees = app.layers?.trees;
      app.care.select(feature);
      if (syncTable) app.table.select(feature);
      await app.view.goTo({ target: feature.geometry, zoom: 18 });
      if (trees === app.layers?.trees && app.state.selected === feature)
        app.view.openPopup({ features: [feature], location: feature.geometry });
    },
    async refresh() {
      const revision = ++app.state.revision;
      app.print.clear();
      if (!app.layers) return;
      const trees = app.layers.trees,
        query = activeQuery(app);
      const layerView = await app.view.whenLayerView(trees);
      if (revision !== app.state.revision || trees !== app.layers?.trees) return;
      layerView.filter = app.state.geometry
        ? { geometry: app.state.geometry, spatialRelationship: 'intersects' }
        : null;
      app.table.filter(app.state.geometry);
      const count = await trees.queryFeatureCount(query);
      if (revision !== app.state.revision || trees !== app.layers?.trees) return;
      text('treeCountVal', `${count.toLocaleString('vi-VN')} cây`);
      if (app.stats.visible()) await app.stats.refresh();
    },
  };
  app.table = initTable(app);
  app.care = initCare(app);
  app.filters = initFilters(app);
  app.spatial = initSpatial(app);
  app.stats = initStatistics(app);
  app.print = initPrint(app);
  app.loadService = createServiceLoader(app);
  app.auth = initAuth(app);
  initExportCsv(app);
  initDisplay(app);
  await app.view.when();
  await app.loadService(config.readServiceUrl);
  return app;
}
