import '@arcgis/core/assets/esri/themes/light/main.css';
import './styles/index.css';
import { mountLayout } from './ui/layout.js';
import { createApplication } from './app.js';
import { notify } from './utils/dom.js';

mountLayout();
createApplication().catch((error) => notify(`Không khởi tạo được bản đồ: ${error.message}`, true));
