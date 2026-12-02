import header from './templates/header.html?raw';
import sidebar from './templates/sidebar.html?raw';
import map from './templates/map.html?raw';
import login from './templates/login.html?raw';
import statistics from './templates/statistics.html?raw';
import print from './templates/print.html?raw';
import { $, on } from '../utils/dom.js';

export function mountLayout() {
  // These are repository-owned static templates, never service/user content.
  $('root').innerHTML =
    `<div id="app-container">${header}<div id="appMessage" role="status" class="app-message hidden"></div><div class="main-content">${sidebar}${map}</div></div>${login}${statistics}${print}`;
  on('btnToggleSidebar', () => $('sidebar').classList.toggle('mobile-closed'));
  on('btnToggleTable', () => $('tablePanel').classList.toggle('hidden'));
  const mobile = matchMedia('(max-width: 820px)');
  const sync = () => $('sidebar').classList.toggle('mobile-closed', mobile.matches);
  sync();
  mobile.addEventListener('change', sync);
}
