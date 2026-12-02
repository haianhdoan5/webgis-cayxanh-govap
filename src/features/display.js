import Graphic from '@arcgis/core/Graphic.js';
import { setDisplayMode } from '../map/renderers.js';
import { on, notify } from '../utils/dom.js';

export function initDisplay(app) {
  document.querySelectorAll('.mode-btn').forEach((button) =>
    button.addEventListener('click', () => {
      setDisplayMode(app, button.dataset.mode);
      app.print.clear();
    }),
  );
  on(
    'basemapSelect',
    (event) => {
      app.map.basemap = app.basemaps[event.target.value];
      app.print.clear();
    },
    'change',
  );
  on('btnLocateMe', () => {
    if (!navigator.geolocation) throw new Error('Trình duyệt không hỗ trợ GPS.');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        app.locationLayer.removeAll();
        const geometry = { type: 'point', longitude: coords.longitude, latitude: coords.latitude };
        app.locationLayer.add(
          new Graphic({
            geometry,
            symbol: {
              type: 'simple-marker',
              color: '#2563eb',
              size: 13,
              outline: { color: 'white', width: 2 },
            },
          }),
        );
        try {
          await app.view.goTo({ target: [coords.longitude, coords.latitude], zoom: 17 });
        } catch (error) {
          app.handleError(error);
        }
      },
      () => notify('Không lấy được vị trí. Kiểm tra quyền GPS và kết nối HTTPS.', true),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}
