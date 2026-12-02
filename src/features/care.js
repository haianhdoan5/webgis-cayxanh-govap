import { $, on, text, notify } from '../utils/dom.js';
import { localDate } from '../utils/csv.js';

export function initCare(app) {
  let saving = false;
  $('careDate').value = localDate();
  function sync() {
    const ready = Boolean(
      app.layers?.relationship &&
      app.layers?.careFields &&
      app.auth?.permissions(app.layers.care).add,
    );
    $('btnAddCareLog').disabled = saving || !app.state.selected || !ready;
  }
  function select(feature) {
    app.state.selected = feature;
    text(
      'selectedTreeInfo',
      feature
        ? `Đang chọn cây: ${feature.attributes[app.fields.maCay] || feature.attributes[app.layers.trees.objectIdField]}`
        : 'Nhấp chọn một cây trên bản đồ để ghi nhật ký.',
    );
    sync();
  }
  on('btnAddCareLog', async () => {
    const layers = app.layers;
    const selected = app.state.selected;
    if (saving) return;
    if (!selected || !layers?.relationship || !layers.careFields)
      throw new Error('Chưa chọn cây hoặc chưa xác định được quan hệ chăm sóc.');
    if (!app.auth.permissions(layers.care).add)
      throw new Error('Tài khoản không có quyền thêm nhật ký hoặc phiên đã hết hạn.');
    const date = $('careDate').value;
    const dateValue = new Date(`${date}T12:00:00`).getTime();
    if (!date || !Number.isFinite(dateValue)) throw new Error('Ngày chăm sóc không hợp lệ.');
    const work = $('careWork').value;
    if (!work) throw new Error('Chưa chọn nội dung công việc.');
    saving = true;
    sync();
    text('careStatusMsg', 'Đang lưu nhật ký…');
    try {
      const q = layers.trees.createQuery();
      q.objectIds = [selected.attributes[layers.trees.objectIdField]];
      q.returnGeometry = false;
      const fresh = (await layers.trees.queryFeatures(q)).features[0];
      const key = fresh?.attributes[layers.relationship.primaryKey];
      if (key == null || key === '')
        throw new Error('Cây không còn tồn tại hoặc thiếu khóa liên kết. Hãy chọn lại cây.');
      if (layers !== app.layers || !app.auth.permissions(layers.care).add)
        throw new Error('Phiên làm việc đã thay đổi. Vui lòng chọn lại cây.');
      const f = layers.careFields;
      const attributes = {
        [layers.relationship.foreignKey]: key,
        [f.date]: dateValue,
        [f.work]: work,
      };
      if (f.unit) attributes[f.unit] = $('careUnit').value.trim() || app.session.user.username;
      if (f.note) attributes[f.note] = $('careNote').value;
      const result = await layers.care.applyEdits({ addFeatures: [{ attributes }] });
      const added = result.addFeatureResults?.[0];
      if (!added || added.error)
        throw new Error(added?.error?.message || 'Không lưu được nhật ký.');
      if (layers !== app.layers) return;
      layers.care.refresh();
      text('careStatusMsg', `Đã lưu nhật ký #${added.objectId}.`);
      $('careNote').value = '';
      // Reopen only if the same tree is still selected; otherwise leave the user's selection alone.
      if (app.state.selected === selected) {
        app.view.closePopup();
        app.view.openPopup({ features: [selected], location: selected.geometry });
      }
    } catch (error) {
      text('careStatusMsg', error.message);
      notify(error.message, true);
    } finally {
      saving = false;
      sync();
    }
  });
  return { select, sync };
}
