export function setDisplayMode(app, mode) {
  const cayXanhLayer = app.layers?.trees;
  if (!cayXanhLayer) return;
  const originalRenderer = app.originalRenderer;
  const FIELD_MAP = app.fields;
  app.state.displayMode = mode;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  if (mode === 'standard') {
    cayXanhLayer.featureReduction = null;
    if (originalRenderer) cayXanhLayer.renderer = originalRenderer.clone();
    return;
  }

  if (mode === 'canopy') {
    cayXanhLayer.featureReduction = null;
    cayXanhLayer.renderer = {
      type: 'unique-value',
      field: FIELD_MAP.tinhTrang,
      defaultSymbol: {
        type: 'simple-marker',
        color: '#64748b',
        outline: { color: '#ffffff', width: 1 },
      },
      uniqueValueInfos: [
        {
          value: 'Tot',
          label: 'Tốt',
          symbol: {
            type: 'simple-marker',
            color: '#16a34a',
            outline: { color: '#ffffff', width: 1 },
          },
        },
        {
          value: 'CanCatTia',
          label: 'Cần cắt tỉa',
          symbol: {
            type: 'simple-marker',
            color: '#eab308',
            outline: { color: '#ffffff', width: 1 },
          },
        },
        {
          value: 'SauBenh',
          label: 'Sâu bệnh',
          symbol: {
            type: 'simple-marker',
            color: '#f97316',
            outline: { color: '#ffffff', width: 1 },
          },
        },
        {
          value: 'NguyHiem',
          label: 'Nguy hiểm',
          symbol: {
            type: 'simple-marker',
            color: '#dc2626',
            outline: { color: '#ffffff', width: 1.2 },
          },
        },
      ],
      visualVariables: [
        {
          type: 'size',
          field: FIELD_MAP.duongKinhTan,
          minDataValue: 1,
          maxDataValue: 14,
          minSize: 7,
          maxSize: 22,
        },
      ],
    };
    return;
  }

  if (mode === 'cluster') {
    if (originalRenderer) cayXanhLayer.renderer = originalRenderer.clone();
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
