export const $ = (id) => document.getElementById(id);
export const text = (id, value) => {
  const el = $(id);
  if (el) el.textContent = String(value ?? '');
};
export const show = (id, visible) => $(id)?.classList.toggle('hidden', !visible);

export function notify(message = '', isError = false) {
  text('appMessage', message);
  show('appMessage', Boolean(message));
  $('appMessage')?.classList.toggle('is-error', isError);
}

export function on(id, action, event = 'click') {
  $(id)?.addEventListener(event, (e) => {
    Promise.resolve()
      .then(() => action(e))
      .catch((error) => {
        if (error.name !== 'AbortError')
          notify(error.message || 'Không thể hoàn tất thao tác. Vui lòng thử lại.', true);
      });
  });
}

export function cell(value) {
  const td = document.createElement('td');
  td.textContent = String(value ?? '-');
  return td;
}

export function tableMessage(id, message, columns = 7) {
  const tr = document.createElement('tr');
  const td = cell(message);
  td.colSpan = columns;
  tr.append(td);
  $(id).replaceChildren(tr);
}

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
