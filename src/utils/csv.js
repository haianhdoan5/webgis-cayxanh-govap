// Quote every cell and neutralize formulas when opened in a spreadsheet.
export function escapeCsv(value) {
  let str = value == null ? '' : String(value);
  if (typeof value === 'string' && /^[\s]*[=+@-]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
}
export function makeCsv(headers, rows) {
  return '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
