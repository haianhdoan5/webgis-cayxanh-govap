import { STATUS_COLORS, DOMAIN_FALLBACK } from '../config/domains.js';

export function setDisplayMode(app, mode) {
  const cayXanhLayer = app.layers?.trees;
  if (!cayXanhLayer) return;
  const FIELD_MAP = app.fields;
  app.state.displayMode = mode;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  if (mode === 'standard' || mode === 'canopy') {
    cayXanhLayer.featureReduction = null;
    cayXanhLayer.renderer = createStatusRenderer(FIELD_MAP, mode === 'canopy');
    return;
  }

  if (mode === 'cluster') {
    cayXanhLayer.renderer = createStatusRenderer(FIELD_MAP);
    cayXanhLayer.featureReduction = {
      type: 'cluster',
      clusterRadius: '60px',
      clusterMinSize: '24px',
      clusterMaxSize: '52px',
      popupTemplate: {
        title: '🔵 Cụm cây xanh đô thị',
        content:
          'Khu vực này tập trung <strong>{cluster_count}</strong> cây xanh. Phóng to bản đồ để xem chi tiết từng cây.',
      },
      labelingInfo: [
        {
          deconflictionStrategy: 'none',
          labelExpressionInfo: {
            expression: "Text($feature.cluster_count, '#,###')",
          },
          symbol: {
            type: 'text',
            color: '#ffffff',
            haloColor: '#1b5e20',
            haloSize: '1.5px',
            font: {
              weight: 'bold',
              family: 'Segoe UI',
              size: '12px',
            },
          },
          labelPlacement: 'center-center',
        },
      ],
    };
    return;
  }

  if (mode === 'heatmap') {
    cayXanhLayer.featureReduction = null;
    cayXanhLayer.renderer = {
      type: 'heatmap',
      colorStops: [
        { ratio: 0, color: 'rgba(34, 197, 94, 0)' },
        { ratio: 0.25, color: 'rgba(134, 239, 172, 0.78)' },
        { ratio: 0.5, color: 'rgba(250, 204, 21, 0.86)' },
        { ratio: 0.75, color: 'rgba(249, 115, 22, 0.92)' },
        { ratio: 1, color: 'rgba(220, 38, 38, 0.96)' },
      ],
      maxDensity: 0.04,
      minDensity: 0,
    };
  }
}

// Keep map points, legend and print consistent even if published symbology uses duplicate colors.
export function createStatusRenderer(fields, canopy = false) {
  const renderer = {
    type: 'unique-value',
    field: fields.tinhTrang,
    defaultLabel: 'Chưa xác định',
    defaultSymbol: {
      type: 'simple-marker',
      size: 9,
      color: '#64748b',
      outline: { color: '#ffffff', width: 1 },
    },
    uniqueValueInfos: Object.entries(STATUS_COLORS).map(([value, color]) => ({
      value,
      label: DOMAIN_FALLBACK[value],
      symbol: {
        type: 'simple-marker',
        size: 9,
        color,
        outline: { color: '#ffffff', width: 1 },
      },
    })),
  };
  if (canopy)
    renderer.visualVariables = [
      {
        type: 'size',
        field: fields.duongKinhTan,
        minDataValue: 1,
        maxDataValue: 14,
        minSize: 7,
        maxSize: 22,
      },
    ];
  return renderer;
}
