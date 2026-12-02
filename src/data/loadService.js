import FeatureLayer from '@arcgis/core/layers/FeatureLayer.js';
import { config } from '../config/services.js';
import { requestJson, serviceError } from './rest.js';
import { treeFields, createDomainLabels, careFields, careRelationship } from './schema.js';
import { configurePopup } from '../map/popup.js';
import { setDisplayMode } from '../map/renderers.js';
import { notify, text } from '../utils/dom.js';

export function createServiceLoader(app) {
  let generation = 0;
  function clear() {
    app.view.closePopup();
    app.table.destroy();
    app.auth?.destroyEditor();
    app.care.select(null);
    app.stats?.clear();
    app.print?.clear();
    app.editHandle?.remove();
    for (const layer of app.layers?.all || []) {
      app.map.remove(layer);
      layer.destroy();
    }
    if (app.layers?.care) {
      app.map.tables.remove(app.layers.care);
      app.layers.care.destroy();
    }
    app.layers = null;
    app.state.where = '1=1';
    app.filters.resetInputs();
    app.spatial.clear(false);
    text('treeCountVal', 'Chưa có dữ liệu');
  }
  return async function loadService(url) {
    const run = ++generation;
    clear();
    notify('Đang kết nối dữ liệu cây xanh…');
    const session = app.session;
    const params = session ? { token: session.token } : {};
    const created = [];
    async function loadLayer(id, title, extras = {}) {
      // Preflight prevents an unexpected SDK sign-in dialog for anonymous visitors.
      await requestJson(`${url}/${id}`, params, { post: Boolean(session) });
      const layer = new FeatureLayer({ url: `${url}/${id}`, title, outFields: ['*'], ...extras });
      created.push(layer);
      await layer.load();
      return layer;
    }
    try {
      const trees = await loadLayer(config.treeLayerId, 'Cây xanh đô thị');
      const fields = treeFields(trees.fields);
      const background = await Promise.allSettled([
        loadLayer(3, 'Ranh giới phường', { opacity: 0.5 }),
        loadLayer(2, 'Công viên - Mảng xanh', { opacity: 0.75 }),
        loadLayer(1, 'Tuyến đường'),
      ]);
      const relation = trees.relationships?.find((r) => r.relatedTableId === config.careTableId);
      let care = null,
        careSchema = null,
        relationship = null,
        careWarning = '';
      try {
        care = await loadLayer(relation?.relatedTableId ?? config.careTableId, 'Lịch sử chăm sóc');
        relationship = careRelationship(trees, care, relation);
        careSchema = careFields(care.fields);
      } catch (error) {
        careWarning = 'Nhật ký chăm sóc chưa sẵn sàng: ' + error.message;
      }
      if (run !== generation) {
        created.forEach((l) => l.destroy());
        return false;
      }
      const backgrounds = background.filter((r) => r.status === 'fulfilled').map((r) => r.value);
      const all = [...backgrounds, trees];
      app.fields = fields;
      app.label = createDomainLabels(trees.fields);
      app.layers = { trees, care, all, relationship, careFields: careSchema };
      app.originalRenderer = trees.renderer?.clone();
      app.map.addMany(all, 0);
      if (care) app.map.tables.add(care);
      configurePopup(app, trees, relation);
      app.table.attach(trees);
      setDisplayMode(app, app.state.displayMode);
      await app.filters.populate();
      if (run !== generation) return false;
      await app.refresh();
      const extent = await trees.queryExtent();
      if (run !== generation) return false;
      if (extent.extent) await app.view.goTo(extent.extent.expand(1.15)).catch(() => {});
      app.editHandle = trees.on('edits', async (event) => {
        if (app.layers?.trees !== trees) return;
        const selected = app.state.selected?.attributes[trees.objectIdField];
        if (event.deletedFeatures?.some((f) => f.objectId === selected)) app.care.select(null);
        try {
          await app.filters.populate();
          await app.refresh();
        } catch (error) {
          app.handleError(error);
        }
      });
      await app.auth?.syncEditor();
      const warnings = [
        careWarning,
        background.some((r) => r.status === 'rejected') ? 'Một số lớp nền chưa tải được.' : '',
      ].filter(Boolean);
      notify(warnings.join(' '), Boolean(warnings.length));
      // Destroy failed optional layers that were never added to the map.
      created.filter((l) => !all.includes(l) && l !== care).forEach((l) => l.destroy());
      return true;
    } catch (error) {
      if (run === generation) {
        clear();
        notify(serviceError(error), true);
      }
      created.forEach((l) => {
        if (!l.destroyed) l.destroy();
      });
      return false;
    }
  };
}
