import { andWhere, sqlString } from './queries.js';

const normalized = (value) =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

export function describeAttributeScope(values, fields, label) {
  const parts = ['phuong', 'tuyenDuong', 'loaiCay', 'tinhTrang']
    .filter((key) => values[key] && !(key === 'tinhTrang' && values.storm))
    .map((key) => label(fields[key], values[key]));
  if (values.keyword?.trim()) parts.push(`Từ khóa: ${values.keyword.trim()}`);
  if (values.storm) parts.push('Nguy hiểm / Cần cắt tỉa');
  return parts.join('; ');
}

export function buildWhere(values, fields, speciesLabels = []) {
  const clauses = [];
  const keyword = values.keyword?.trim();
  if (keyword) {
    const search = [fields.maCay, fields.tuyenDuong, fields.loaiCay].map(
      (field) => `${field} LIKE ${sqlString(`%${keyword}%`)}`,
    );
    const codes = speciesLabels
      .filter((item) => normalized(item.label).includes(normalized(keyword)))
      .map((item) => sqlString(item.code));
    if (codes.length) search.push(`${fields.loaiCay} IN (${codes.join(',')})`);
    clauses.push(search.join(' OR '));
  }
  for (const key of ['phuong', 'tuyenDuong', 'loaiCay'])
    if (values[key]) clauses.push(`${fields[key]} = ${sqlString(values[key])}`);
  if (values.storm) clauses.push(`${fields.tinhTrang} IN ('NguyHiem', 'CanCatTia')`);
  else if (values.tinhTrang) clauses.push(`${fields.tinhTrang} = ${sqlString(values.tinhTrang)}`);
  return andWhere(...clauses);
}
