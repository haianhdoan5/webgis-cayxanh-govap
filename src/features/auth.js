import IdentityManager from '@arcgis/core/identity/IdentityManager.js';
import esriConfig from '@arcgis/core/config.js';
import { config } from '../config/services.js';
import { editingPermissions } from '../data/permissions.js';
import { requestJson } from '../data/rest.js';
import { $, on, show, text, notify } from '../utils/dom.js';

export function initAuth(app) {
  esriConfig.portalUrl = config.portalUrl;
  let editor = null,
    expiryTimer,
    loginController,
    version = 0;
  function permissions(layer = app.layers?.trees) {
    return editingPermissions(
      app.session?.user,
      layer?.effectiveCapabilities,
      app.session?.expires || 0,
    );
  }
  function destroyEditor() {
    version++;
    editor?.destroy();
    editor = null;
    if (!$('editorDiv')) {
      const el = document.createElement('div');
      el.id = 'editorDiv';
      $('adminPanel').prepend(el);
    }
    show('adminPanel', false);
  }
  async function syncEditor() {
    destroyEditor();
    const run = version;
    const p = permissions();
    const canCare =
      permissions(app.layers?.care).add &&
      Boolean(app.layers?.relationship && app.layers?.careFields);
    const canEdit = p.add || p.update || p.delete;
    text(
      'roleBadge',
      app.session
        ? `${app.session.user.username} (${canEdit || canCare ? 'Có quyền cập nhật' : 'Chỉ xem'})`
        : 'Người dân (Chỉ xem)',
    );
    $('roleBadge').className = `role-badge ${canEdit || canCare ? 'admin-mode' : 'public-mode'}`;
    text('btnAuthAction', app.session ? 'Đăng xuất' : 'Đăng nhập');
    show('adminPanel', canEdit || canCare);
    app.care.sync();
    if (!canEdit) return;
    const { default: Editor } = await import('@arcgis/core/widgets/Editor.js');
    if (run !== version || !app.session || app.session.expires <= Date.now()) return;
    editor = new Editor({
      view: app.view,
      container: 'editorDiv',
      layerInfos: app.layers.all.map((layer) => ({
        layer,
        enabled: layer === app.layers.trees,
        addEnabled: p.add,
        updateEnabled: p.update,
        deleteEnabled: p.delete,
        attachmentsOnCreateEnabled: p.add,
        attachmentsOnUpdateEnabled: p.update,
      })),
    });
  }
  async function logout(expired = false) {
    clearTimeout(expiryTimer);
    destroyEditor();
    app.session = null;
    IdentityManager.destroyCredentials();
    $('portalPassword').value = '';
    app.care.select(null);
    await app.loadService(config.readServiceUrl);
    await syncEditor();
    if (expired) notify('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để cập nhật.', true);
  }
  const close = () => {
    loginController?.abort();
    show('loginModal', false);
    $('portalPassword').value = '';
  };
  on('btnAuthAction', async () => {
    if (app.session) return logout();
    text('loginErrorMsg', '');
    show('loginModal', true);
    $('portalUsername').focus();
  });
  on('btnCloseModal', close);
  on('btnCancelLogin', close);
  async function login() {
    if ($('btnSubmitLogin').disabled) return;
    const username = $('portalUsername').value.trim();
    const password = $('portalPassword').value; // Spaces can be part of a valid password.
    if (!username || !password) {
      text('loginErrorMsg', 'Vui lòng nhập tài khoản và mật khẩu.');
      return;
    }
    $('btnSubmitLogin').disabled = true;
    loginController = new AbortController();
    const signal = loginController.signal;
    text('loginErrorMsg', '');
    try {
      const credential = await requestJson(
        `${config.portalUrl}/sharing/rest/generateToken`,
        {
          username,
          password,
          client: 'referer',
          referer: location.origin,
          expiration: '120',
        },
        { post: true, signal },
      );
      if (
        !credential.token ||
        !Number.isFinite(credential.expires) ||
        credential.expires <= Date.now()
      )
        throw new Error('Thông tin phiên đăng nhập không hợp lệ.');
      const user = await requestJson(
        `${config.portalUrl}/sharing/rest/community/self`,
        { token: credential.token },
        { post: true, signal },
      );
      signal.throwIfAborted();
      if (!user.username) throw new Error('Không xác định được người dùng Portal.');
      for (const server of new Set([
        `${config.portalUrl}/sharing/rest`,
        config.editServiceUrl.split('/rest/services')[0] + '/rest/services',
        config.readServiceUrl.split('/rest/services')[0] + '/rest/services',
      ])) {
        IdentityManager.registerToken({
          server,
          userId: user.username,
          token: credential.token,
          expires: credential.expires,
          ssl: true,
        });
      }
      app.session = { token: credential.token, expires: credential.expires, user };
      close();
      clearTimeout(expiryTimer);
      expiryTimer = setTimeout(
        () => logout(true).catch(app.handleError),
        Math.min(credential.expires - Date.now(), 2147483647),
      );
      await app.loadService(config.editServiceUrl);
      await syncEditor();
    } catch (error) {
      if (error.name !== 'AbortError') text('loginErrorMsg', error.message);
      $('portalPassword').value = '';
    } finally {
      $('btnSubmitLogin').disabled = false;
    }
  }
  on('btnSubmitLogin', login);
  on(
    'portalPassword',
    (event) => {
      if (event.key === 'Enter') return login();
    },
    'keydown',
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && app.session?.expires <= Date.now()) logout(true).catch(app.handleError);
  });
  return { permissions, destroyEditor, syncEditor, logout };
}
