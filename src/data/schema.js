import { DOMAIN_FALLBACK } from '../config/domains.js';

export function findField(fields, names) {
  return names
    .map((name) => fields.find((field) => field.name.toLowerCase() === name.toLowerCase())?.name)
    .find(Boolean);
}
const treeCandidates = {
  maCay: ['macay', 'ma_cay'],
  loaiCay: ['loaicay', 'tencay', 'loai_cay', 'ten_cay'],
  chieuCao: ['chieucao', 'chieu_cao'],
  duongKinhThan: ['duongkinhthan', 'duong_kinh_than'],
  duongKinhTan: ['duongkinhtan', 'duong_kinh_tan'],
  namTrong: ['namtrong', 'nam_trong'],
  tuyenDuong: ['tuyenduong', 'tenduong', 'tuyen_duong', 'ten_duong'],
  phuong: ['phuong', 'tenphuong', 'maphuong', 'ten_phuong'],
  tinhTrang: ['tinhtrang', 'tinh_trang'],
  donViQuanLy: ['donviquanly', 'don_vi_quan_ly'],
  globalId: ['globalid'],
};
export function treeFields(fields) {
  const mapping = Object.fromEntries(
    Object.entries(treeCandidates).map(([key, names]) => [key, findField(fields, names)]),
  );
  for (const key of [
    'maCay',
    'loaiCay',
    'tinhTrang',
    'tuyenDuong',
    'phuong',
    'chieuCao',
    'duongKinhTan',
  ]) {
    if (!mapping[key]) throw new Error(`Thiếu trường cây xanh: ${key}. Kiểm tra schema dịch vụ.`);
  }
  return mapping;
}
export function createDomainLabels(fields) {
  const domains = Object.fromEntries(
    fields.map((field) => [
      field.name,
      Object.fromEntries(
        (field.domain?.codedValues || []).map((item) => [String(item.code), item.name]),
      ),
    ]),
  );
  return (field, value) =>
    value == null || value === ''
      ? 'Chưa xác định'
      : domains[field]?.[String(value)] || DOMAIN_FALLBACK[value] || String(value);
}

// Use both sides of the published relationship; never guess a key from its name.
export function careRelationship(tree, table, relation) {
  const destination = (table.relationships || []).find(
    (r) => r.id === relation?.id && r.relatedTableId === tree.layerId,
  );
  const primaryKey = findField(tree.fields || [], [relation?.keyField || '']);
  const foreignKey = findField(table.fields || [], [destination?.keyField || '']);
  if (!primaryKey || !foreignKey)
    throw new Error(
      'Không xác định được khóa quan hệ chăm sóc từ metadata. Chức năng ghi nhật ký tạm khóa.',
    );
  return { primaryKey, foreignKey, relationshipId: relation.id };
}
export function careFields(fields) {
  const candidates = {
    date: ['ngaychamsoc', 'ngay_cham_soc', 'ngaythuchien', 'ngay'],
    work: ['noidung', 'noi_dung', 'congviec', 'loaicongviec', 'hangmuc'],
    unit: ['donvithuchien', 'donvi', 'nguoi_thuc_hien', 'nguoithuchien', 'nhanvien'],
    note: ['ghichu', 'ghi_chu', 'ketqua', 'mota'],
  };
  const mapping = Object.fromEntries(
    Object.entries(candidates).map(([key, names]) => [key, findField(fields, names)]),
  );
  if (!mapping.date || !mapping.work)
    throw new Error('Bảng chăm sóc thiếu trường ngày hoặc công việc.');
  return mapping;
}
