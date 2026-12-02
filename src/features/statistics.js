import { activeQuery, queryStormPriority } from '../data/queries.js';
import { STATUS_COLORS } from '../config/domains.js';
import { $, on, text, show, cell, tableMessage } from '../utils/dom.js';

export function initStatistics(app) {
  let version = 0;
  const charts = new Map();
  function clear() {
    version++;
    charts.forEach((chart) => chart.destroy());
    charts.clear();
    [
      'kpiTotal',
      'kpiGood',
      'kpiWarn',
      'kpiDanger',
      'kpiAvgSize',
      'kpiGoodPct',
      'kpiWarnPct',
      'kpiDangerPct',
    ].forEach((id) => text(id, '—'));
    tableMessage('stormTableBody', 'Chưa có dữ liệu thống kê.');
  }
  async function refresh() {
    clear();
    if (!app.layers) return;
    const run = version,
      revision = app.state.revision;
    const layer = app.layers.trees,
      fields = app.fields,
      label = app.label;
    const snapshot = activeQuery(app);
    text('statsScopeLabel', app.scope());
    tableMessage('stormTableBody', 'Đang tải thống kê…');
    async function grouped(field) {
      const q = snapshot.clone();
      q.groupByFieldsForStatistics = [field];
      q.outFields = [];
      q.outStatistics = [
        {
          statisticType: 'count',
          onStatisticField: layer.objectIdField,
          outStatisticFieldName: 'tree_count',
        },
      ];
      const result = await layer.queryFeatures(q);
      if (result.exceededTransferLimit)
        throw new Error('Thống kê vượt giới hạn dịch vụ; chưa thể hiển thị đầy đủ.');
      return result.features
        .map(({ attributes: a }) => ({
          code: a[field],
          label: label(field, a[field]),
          count: Number(a.tree_count || 0),
        }))
        .sort((a, b) => b.count - a.count);
    }
    const avgQuery = snapshot.clone();
    avgQuery.outFields = [];
    avgQuery.outStatistics = [
      { statisticType: 'avg', onStatisticField: fields.chieuCao, outStatisticFieldName: 'height' },
      {
        statisticType: 'avg',
        onStatisticField: fields.duongKinhTan,
        outStatisticFieldName: 'canopy',
      },
    ];
    try {
      const [status, wards, species, averages, priority, { default: Chart }] = await Promise.all([
        grouped(fields.tinhTrang),
        grouped(fields.phuong),
        grouped(fields.loaiCay),
        layer.queryFeatures(avgQuery),
        queryStormPriority(layer, activeQuery(app, true), fields),
        import('chart.js/auto'),
      ]);
      if (run !== version || revision !== app.state.revision || layer !== app.layers?.trees) return;
      const total = status.reduce((sum, item) => sum + item.count, 0);
      const count = (code) => status.find((s) => s.code === code)?.count || 0;
      const good = count('Tot'),
        warn = count('CanCatTia') + count('SauBenh'),
        danger = count('NguyHiem');
      const pct = (n) => `${total ? ((n / total) * 100).toFixed(1) : '0.0'}% tổng số cây`;
      Object.entries({ kpiTotal: total, kpiGood: good, kpiWarn: warn, kpiDanger: danger }).forEach(
        ([id, value]) => text(id, value.toLocaleString('vi-VN')),
      );
      text('kpiGoodPct', pct(good));
      text('kpiWarnPct', pct(warn));
      text('kpiDangerPct', pct(danger));
      const avg = averages.features[0]?.attributes || {};
      const metric = (v) => (v == null ? '—' : Number(v).toFixed(1));
      text('kpiAvgSize', `Cao TB: ${metric(avg.height)} m; Tán TB: ${metric(avg.canopy)} m`);
      function draw(id, data, type, colors, horizontal = false) {
        charts.set(
          id,
          new Chart($(id), {
            type,
            data: {
              labels: data.map((s) => s.label),
              datasets: [
                { label: 'Số cây', data: data.map((s) => s.count), backgroundColor: colors },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              ...(horizontal ? { indexAxis: 'y' } : {}),
              plugins: { legend: { display: type === 'doughnut', position: 'right' } },
              ...(type === 'bar'
                ? { scales: { [horizontal ? 'x' : 'y']: { beginAtZero: true } } }
                : {}),
            },
          }),
        );
      }
      draw(
        'chartStatus',
        status,
        'doughnut',
        status.map((s) => STATUS_COLORS[s.code] || '#64748b'),
      );
      draw('chartWard', wards, 'bar', '#2e7d32');
      draw('chartSpecies', species, 'bar', '#0f766e', true);
      if (!priority.length) {
        tableMessage(
          'stormTableBody',
          'Không có cây nguy hiểm hoặc cần cắt tỉa trong phạm vi này.',
        );
        return;
      }
      const rows = priority.map((feature) => {
        const a = feature.attributes,
          row = document.createElement('tr');
        row.append(
          ...[
            a[fields.maCay],
            label(fields.loaiCay, a[fields.loaiCay]),
            a[fields.tuyenDuong],
            a[fields.phuong],
            a[fields.chieuCao],
            label(fields.tinhTrang, a[fields.tinhTrang]),
          ].map(cell),
        );
        const td = document.createElement('td'),
          button = document.createElement('button');
        button.textContent = 'Xem';
        button.className = 'btn-zoom-tree';
        button.addEventListener('click', () => {
          show('statsModal', false);
          app.focusTree(feature).catch(app.handleError);
        });
        td.append(button);
        row.append(td);
        return row;
      });
      $('stormTableBody').replaceChildren(...rows);
    } catch (error) {
      if (run === version) {
        tableMessage('stormTableBody', error.message);
        app.handleError(error);
      }
    }
  }
  on('btnOpenStats', () => {
    show('statsModal', true);
    return refresh();
  });
  on('btnCloseStats', () => {
    show('statsModal', false);
    version++;
  });
  on('btnRefreshStats', refresh);
  on('btnApplyStormFromStats', () => {
    show('statsModal', false);
    app.state.storm = true;
    $('filterTinhTrang').value = '';
    $('btnStormFilter').classList.add('active');
    return app.filters.apply();
  });
  return { refresh, clear, visible: () => !$('statsModal').classList.contains('hidden') };
}
