import { activeQuery, queryAllFeatures } from '../data/queries.js';
import { makeCsv, localDate } from '../utils/csv.js';
import { $, on, notify, download } from '../utils/dom.js';

export function initExportCsv(app) {
  let exporting = false;
  const columns = [
    ['maCay', 'Mã cây'],
    ['loaiCay', 'Loài cây'],
    ['chieuCao', 'Chiều cao (m)'],
    ['duongKinhThan', 'Đường kính thân (cm)'],
    ['duongKinhTan', 'Đường kính tán (m)'],
    ['namTrong', 'Năm trồng'],
    ['tinhTrang', 'Tình trạng'],
    ['tuyenDuong', 'Tuyến đường'],
    ['phuong', 'Phường'],
    ['donViQuanLy', 'Đơn vị quản lý'],
  ];
  async function exportCsv() {
    if (exporting) return;
    const snapshot = activeQuery(app); // Filters/geometry fixed at the moment the user clicks.
    const layer = app.layers.trees,
      fields = { ...app.fields },
      label = app.label;
    snapshot.outFields = columns.map(([key]) => fields[key]).filter(Boolean);
    exporting = true;
    const buttons = ['btnExportCsv', 'btnStatsExportCsv'].map($);
    buttons.forEach((button) => {
      button.disabled = true;
    });
    try {
      const features = await queryAllFeatures(layer, snapshot);
      if (!features.length) {
        notify('Không có cây nào trong phạm vi đã chọn.');
        return;
      }
      const rows = features.map(({ attributes }) =>
        columns.map(([key]) => {
          const value = attributes[fields[key]];
          return ['loaiCay', 'tinhTrang'].includes(key) ? label(fields[key], value) : value;
        }),
      );
      download(
        new Blob(
          [
            makeCsv(
              columns.map(([, title]) => title),
              rows,
            ),
          ],
          { type: 'text/csv;charset=utf-8;' },
        ),
        `DanhSachCayXanh_${localDate()}.csv`,
      );
      notify(`Đã xuất ${features.length.toLocaleString('vi-VN')} cây theo bộ lọc lúc bắt đầu.`);
    } finally {
      exporting = false;
      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  }
  on('btnExportCsv', exportCsv);
  on('btnStatsExportCsv', exportCsv);
}
