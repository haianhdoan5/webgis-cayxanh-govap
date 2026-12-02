import { whenOnce } from '@arcgis/core/core/reactiveUtils.js';
import { $, on, show, notify } from '../utils/dom.js';

function wrapText(ctx, value, x, y, maxWidth, lineHeight) {
  let line = '';
  for (const word of value.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else line = next;
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}
export function initPrint(app) {
  let dataUrl = null,
    version = 0;
  function clear() {
    version++;
    dataUrl = null;
    $('btnDownloadPng').disabled = true;
    $('btnBrowserPrint').disabled = true;
    $('printPreviewWrap').textContent = 'Nhấn Cập nhật ảnh để tạo bản đồ theo phạm vi hiện tại.';
  }
  async function generate() {
    clear();
    const run = version;
    $('printPreviewWrap').textContent = 'Đang kết xuất bản đồ…';
    try {
      await whenOnce(() => !app.view.updating, { signal: AbortSignal.timeout(20000) });
      const screenshot = await app.view.takeScreenshot({ format: 'png', width: 1600 });
      if (run !== version) return;
      const image = new Image();
      const loaded = new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
      image.src = screenshot.dataUrl;
      await loaded;
      const canvas = document.createElement('canvas');
      const header = 230,
        footer = 145;
      canvas.width = image.width;
      canvas.height = image.height + header + footer;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#14532d';
      ctx.font = 'bold 28px Arial';
      const title = $('printTitleInput').value.trim().slice(0, 180) || 'BẢN ĐỒ CÂY XANH GÒ VẤP';
      let y = wrapText(ctx, title, 24, 40, canvas.width - 48, 36);
      ctx.font = '20px Arial';
      ctx.fillStyle = '#334155';
      y = wrapText(ctx, app.scope().slice(0, 350), 24, y + 6, canvas.width - 48, 26);
      ctx.fillText(
        `Ngày xuất: ${new Date().toLocaleString('vi-VN')} — ${$('treeCountVal').textContent}`,
        24,
        Math.min(y + 8, 205),
      );
      ctx.drawImage(image, 0, header);
      y = header + image.height + 30;
      const mode = app.state.displayMode;
      if (mode === 'heatmap') {
        ctx.fillText('Mật độ cây: thấp → cao (không thể hiện tình trạng cây)', 24, y);
        const gradient = ctx.createLinearGradient(24, 0, 600, 0);
        (app.layers?.trees.renderer.colorStops || []).forEach((stop) =>
          gradient.addColorStop(stop.ratio, stop.color.toCss(true)),
        );
        ctx.fillStyle = gradient;
        ctx.fillRect(24, y + 12, 576, 18);
      } else if (mode === 'cluster') {
        ctx.fillText(
          'Gom cụm: nhãn số thể hiện số cây trong cụm; màu cụm không phải mức nguy hiểm.',
          24,
          y,
        );
      } else {
        const renderer = app.layers?.trees.renderer;
        let x = 24;
        for (const item of renderer?.uniqueValueInfos || []) {
          ctx.fillStyle = item.symbol?.color?.toCss(true) || '#64748b';
          ctx.fillRect(x, y - 16, 16, 16);
          ctx.fillStyle = '#334155';
          ctx.fillText(item.label || String(item.value), x + 24, y);
          x += Math.max(220, ctx.measureText(item.label || String(item.value)).width + 55);
        }
        if (mode === 'canopy') ctx.fillText('Kích thước ký hiệu theo đường kính tán.', 24, y + 32);
      }
      ctx.fillStyle = '#475569';
      ctx.font = '17px Arial';
      const copyright = app.map.basemap.baseLayers.map((layer) => layer.copyright || '').join('; ');
      wrapText(ctx, copyright, 24, canvas.height - 35, canvas.width - 48, 20);
      if (run !== version) return;
      dataUrl = canvas.toDataURL('image/png');
      const preview = new Image();
      preview.src = dataUrl;
      preview.alt = title;
      $('printPreviewWrap').replaceChildren(preview);
      $('btnDownloadPng').disabled = false;
      $('btnBrowserPrint').disabled = false;
    } catch (error) {
      if (run === version) {
        clear();
        notify(`Không thể xuất bản đồ: ${error.message}`, true);
      }
    }
  }
  on('btnPrintMap', () => {
    show('printModal', true);
    return generate();
  });
  on('btnClosePrint', () => {
    show('printModal', false);
  });
  on('btnRegeneratePrint', generate);
  on('btnDownloadPng', () => {
    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `BanDoCayXanh_${Date.now()}.png`;
      a.click();
    }
  });
  on('btnBrowserPrint', () => {
    if (!dataUrl) return;
    const win = window.open('', '_blank');
    if (!win) throw new Error('Hãy cho phép cửa sổ bật lên để in bản đồ.');
    win.document.title = 'In bản đồ cây xanh';
    const style = win.document.createElement('style');
    style.textContent =
      '@page {size:A4 landscape;margin:10mm} body{margin:0;text-align:center} img{max-width:100%;max-height:185mm;object-fit:contain}';
    win.document.head.append(style);
    const image = win.document.createElement('img');
    image.onload = () => {
      win.focus();
      win.print();
    };
    win.addEventListener('afterprint', () => win.close());
    image.src = dataUrl;
    win.document.body.append(image);
  });
  return { clear };
}
