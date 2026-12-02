import FeatureTable from '@arcgis/core/widgets/FeatureTable.js';
import { $ } from '../utils/dom.js';

export function initTable(app) {
  let widget,
    handle,
    syncing = false,
    selectionVersion = 0;
  return {
    get widget() {
      return widget;
    },
    attach(layer) {
      this.destroy();
      widget = new FeatureTable({
        layer,
        view: app.view,
        container: 'tableDiv',
        editingEnabled: false,
        visibleElements: { header: true, menu: true, selectionColumn: true },
      });
      handle = widget.highlightIds.on('change', async (event) => {
        if (syncing) return;
        const run = ++selectionVersion;
        if (!event.added.length) {
          if (!widget.highlightIds.length) app.care.select(null);
          return;
        }
        const q = layer.createQuery();
        q.objectIds = [event.added[0]];
        q.returnGeometry = true;
        try {
          const result = await layer.queryFeatures(q);
          if (run === selectionVersion && app.layers?.trees === layer && result.features[0])
            await app.focusTree(result.features[0], false);
        } catch (error) {
          app.handleError(error);
        }
      });
    },
    select(feature) {
      if (!widget) return;
      selectionVersion++;
      syncing = true;
      widget.highlightIds.removeAll();
      if (feature) widget.highlightIds.add(feature.attributes[app.layers.trees.objectIdField]);
      syncing = false;
    },
    refresh() {
      widget?.refresh();
    },
    filter(geometry) {
      if (widget) {
        widget.filterGeometry = geometry;
        widget.refresh();
      }
    },
    destroy() {
      selectionVersion++;
      handle?.remove();
      widget?.destroy();
      widget = null;
      // ArcGIS widgets can remove their container on destroy.
      if (!$('tableDiv')) {
        const el = document.createElement('div');
        el.id = 'tableDiv';
        $('tablePanel').append(el);
      }
    },
  };
}
