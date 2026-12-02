import Map from '@arcgis/core/Map.js';
import MapView from '@arcgis/core/views/MapView.js';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import Home from '@arcgis/core/widgets/Home.js';
import ScaleBar from '@arcgis/core/widgets/ScaleBar.js';
import LayerList from '@arcgis/core/widgets/LayerList.js';
import Legend from '@arcgis/core/widgets/Legend.js';
import { createBasemaps } from './basemaps.js';

export function createMap() {
  const basemaps = createBasemaps();
  const spatialLayer = new GraphicsLayer({ title: 'Vùng truy vấn', listMode: 'hide' });
  const locationLayer = new GraphicsLayer({ title: 'Vị trí GPS', listMode: 'hide' });
  const map = new Map({ basemap: basemaps.osm, layers: [spatialLayer, locationLayer] });
  const view = new MapView({ container: 'viewDiv', map, center: [106.665, 10.838], zoom: 13 });
  view.ui.add(new Home({ view }), 'top-left');
  view.ui.add(new ScaleBar({ view, unit: 'metric' }), 'bottom-left');
  new LayerList({ view, container: 'layerListDiv' });
  new Legend({ view, container: 'legendDiv' });
  return { map, view, basemaps, spatialLayer, locationLayer };
}
