const env = import.meta.env;
const defaultService =
  'https://hcmgis.esrivn.net/server/rest/services/Hosted/CayXanh_GoVap_HaiAnh/FeatureServer';
const clean = (value) => value.replace(/\/+$/, '');

// VITE_* is public browser configuration. Never put credentials here.
export const config = {
  portalUrl: clean(env.VITE_PORTAL_URL || 'https://hcmgis.esrivn.net/portal'),
  readServiceUrl: clean(env.VITE_READ_SERVICE_URL || defaultService),
  editServiceUrl: clean(env.VITE_EDIT_SERVICE_URL || defaultService),
  treeLayerId: Number(env.VITE_TREE_LAYER_ID || 0),
  careTableId: Number(env.VITE_CARE_TABLE_ID || 4),
};
