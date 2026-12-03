import {
  DEFAULT_PORTAL_URL,
  DEFAULT_READ_SERVICE_URL,
  DEFAULT_EDIT_SERVICE_URL,
} from './defaults.js';
const env = import.meta.env;
const clean = (value) => value.replace(/\/+$/, '');

// VITE_* is public browser configuration. Never put credentials here.
export const config = {
  portalUrl: clean(env.VITE_PORTAL_URL || DEFAULT_PORTAL_URL),
  readServiceUrl: clean(env.VITE_READ_SERVICE_URL || DEFAULT_READ_SERVICE_URL),
  editServiceUrl: clean(env.VITE_EDIT_SERVICE_URL || DEFAULT_EDIT_SERVICE_URL),
  treeLayerId: Number(env.VITE_TREE_LAYER_ID || 0),
  careTableId: Number(env.VITE_CARE_TABLE_ID || 4),
};
