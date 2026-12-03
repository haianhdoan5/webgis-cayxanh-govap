import { $, on, text } from '../utils/dom.js';
import { activeQuery } from '../data/queries.js';
import { buildWhere, describeAttributeScope } from '../data/filters.js';

export function initFilters(app) {
  const ids = {
    phuong: 'filterPhuong',
    tuyenDuong: 'filterTuyenDuong',
    loaiCay: 'filterLoaiCay',
    tinhTrang: 'filterTinhTrang',
  };
  let speciesLabels = [];
  async function populate() {
    const layer = app.layers?.trees;
    if (!layer) return;
    await Promise.all(
      Object.entries(ids).map(async ([key, id]) => {
        const field = app.fields[key];
        const q = layer.createQuery();
        q.where = '1=1';
        q.outFields = [field];
        q.returnGeometry = false;
        q.returnDistinctValues = true;
        q.orderByFields = [`${field} ASC`];
        const result = await layer.queryFeatures(q);
        if (app.layers?.trees !== layer) return;
        if (result.exceededTransferLimit)
          throw new Error('Danh mục bộ lọc vượt giới hạn dịch vụ. Cần phân trang danh mục.');
        const select = $(id);
        const previous = select.value;
        const items = [
          ...new Set(
            result.features.map((f) => f.attributes[field]).filter((v) => v != null && v !== ''),
          ),
        ];
        select.replaceChildren(new Option('-- Tất cả --', ''));
        items.forEach((code) => select.add(new Option(app.label(field, code), code)));
        if (items.map(String).includes(previous)) select.value = previous;
        if (key === 'loaiCay')
          speciesLabels = items.map((code) => ({ code, label: app.label(field, code) }));
      }),
    );
  }
  async function apply(zoom = true) {
    if (!app.layers) throw new Error('Dữ liệu chưa sẵn sàng để lọc.');
    const values = Object.fromEntries(Object.entries(ids).map(([key, id]) => [key, $(id).value]));
    values.keyword = $('searchInput').value;
    values.storm = app.state.storm;
    app.state.where = buildWhere(values, app.fields, speciesLabels);
    app.state.attributeDescription = describeAttributeScope(values, app.fields, app.label);
    app.layers.trees.definitionExpression = app.state.where;
    app.care.select(null);
    app.table.select(null);
    const layer = app.layers.trees;
    await app.refresh();
    const version = app.state.revision;
    if (!zoom || layer !== app.layers?.trees) return;
    const q = activeQuery(app, true);
    q.num = 2;
    const res = await layer.queryFeatures(q);
    if (version !== app.state.revision) return;
    if (res.features.length === 1 && !res.exceededTransferLimit)
      await app.focusTree(res.features[0]);
    else if (res.features.length) {
      const extent = await layer.queryExtent(activeQuery(app));
      if (version === app.state.revision && extent.extent)
        await app.view.goTo(extent.extent.expand(1.2));
    }
  }
  function resetInputs() {
    $('searchInput').value = '';
    Object.values(ids).forEach((id) => {
      $(id).value = '';
    });
    app.state.storm = false;
    app.state.attributeDescription = '';
    $('btnStormFilter').classList.remove('active');
    text('spatialStatus', 'Chưa chọn vùng không gian.');
  }
  on('btnSearch', () => apply());
  on(
    'searchInput',
    (e) => {
      if (e.key === 'Enter') return apply();
    },
    'keydown',
  );
  on('btnApplyFilter', () => {
    app.state.storm = false;
    $('btnStormFilter').classList.remove('active');
    return apply();
  });
  on('btnStormFilter', () => {
    app.state.storm = !app.state.storm;
    $('btnStormFilter').classList.toggle('active', app.state.storm);
    if (app.state.storm) $('filterTinhTrang').value = '';
    return apply();
  });
  on('btnResetFilter', async () => {
    resetInputs();
    app.spatial.clear(false);
    app.view.closePopup();
    await apply();
  });
  return { populate, apply, resetInputs };
}
