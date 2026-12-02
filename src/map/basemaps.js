import Basemap from '@arcgis/core/Basemap.js';
import WebTileLayer from '@arcgis/core/layers/WebTileLayer.js';

export function createBasemaps() {
  const basemaps = {
    osm: new Basemap({
      baseLayers: [
        new WebTileLayer({
          urlTemplate: 'https://{subDomain}.tile.openstreetmap.org/{level}/{col}/{row}.png',
          subDomains: ['a', 'b', 'c'],
          copyright: '© OpenStreetMap contributors',
        }),
      ],
      title: 'Bản đồ đường phố (OSM)',
      id: 'osm-custom',
    }),
    satellite: new Basemap({
      baseLayers: [
        new WebTileLayer({
          urlTemplate:
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{level}/{row}/{col}',
          copyright: 'Tiles © Esri — World Imagery',
        }),
      ],
      title: 'Ảnh vệ tinh (Esri Imagery)',
      id: 'esri-imagery-custom',
    }),
    light: new Basemap({
      baseLayers: [
        new WebTileLayer({
          urlTemplate:
            'https://{subDomain}.basemaps.cartocdn.com/light_all/{level}/{col}/{row}.png',
          subDomains: ['a', 'b', 'c', 'd'],
          copyright: '© OpenStreetMap contributors © CARTO',
        }),
      ],
      title: 'Nền sáng tối giản (Carto Light)',
      id: 'carto-light-custom',
    }),
  };

  return basemaps;
}
