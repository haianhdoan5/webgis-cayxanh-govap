import CustomContent from '@arcgis/core/popup/content/CustomContent.js';

export function configurePopup(app, layer, relation) {
  const content = [
    {
      type: 'fields',
      fieldInfos: layer.fields
        .filter((f) => !['geometry', 'global-id'].includes(f.type))
        .map((f) => ({ fieldName: f.name, label: f.alias || f.name })),
    },
    { type: 'attachments' },
  ];
  if (relation)
    content.push(
      new CustomContent({
        outFields: ['*'],
        creator: async ({ graphic }) => {
          const container = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = 'Lịch sử chăm sóc';
          container.append(title);
          try {
            const oid = graphic.attributes[layer.objectIdField];
            const response = await layer.queryRelatedFeatures({
              objectIds: [oid],
              relationshipId: relation.id,
              outFields: ['*'],
            });
            const result = response[oid];
            const fields = app.layers?.care?.fields || [];
            if (!result?.features.length)
              container.append(document.createTextNode(' — Chưa có bản ghi.'));
            for (const record of result?.features || []) {
              const block = document.createElement('div');
              block.className = 'care-record';
              for (const [key, value] of Object.entries(record.attributes)) {
                if (
                  value == null ||
                  ['objectid', 'globalid', 'parentglobalid'].includes(key.toLowerCase())
                )
                  continue;
                const field = fields.find((f) => f.name === key);
                const row = document.createElement('p');
                row.textContent = `${field?.alias || key}: ${field?.type === 'date' ? new Date(value).toLocaleDateString('vi-VN') : value}`;
                block.append(row);
              }
              container.append(block);
            }
            if (result?.exceededTransferLimit)
              container.append(
                document.createTextNode('Danh sách còn bản ghi chưa hiển thị do giới hạn dịch vụ.'),
              );
          } catch {
            container.append(
              document.createTextNode(
                ' — Không tải được nhật ký hoặc tài khoản không có quyền xem.',
              ),
            );
          }
          return container;
        },
      }),
    );
  layer.popupTemplate = { title: `Cây xanh: {${app.fields.maCay}}`, content };
}
