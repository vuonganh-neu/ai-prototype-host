import { ANGLES } from '../data.js';
import { state } from '../editor/state.js';
import { fmtVnd, first } from '../editor/ui.js';
import { sanitizeImageUrl, hasVariantsOf, getDisplayPrice } from '../editor/catalog-rules.js';
import { renderVideo, renderDocBlocks } from '../editor/content.js';

const { clone, bind } = Mockup;

// Preview modal state
let previewVariantIdx = 0;
let previewMediaKey = 'front';

// ==================== WEBSITE PREVIEW MODAL ====================
export function openWebPreview() {
  if (!state.editingDraft) return;
  previewVariantIdx = 0;
  previewMediaKey = 'front';
  renderWebPreview();
  document.getElementById('previewBackdrop').classList.remove('hidden');
  document.getElementById('previewModal').classList.remove('hidden');
}

export function closeWebPreview() {
  document.getElementById('previewBackdrop').classList.add('hidden');
  document.getElementById('previewModal').classList.add('hidden');
}

function renderWebPreview() {
  const p = state.editingDraft;
  const hasVar = hasVariantsOf(p) && p.variants && p.variants.length > 0;
  const currentVar = hasVar ? (p.variants[previewVariantIdx] || p.variants[0]) : null;
  const mediaHolder = currentVar ? currentVar.media : p.media;
  const safeMediaUrl = previewMediaKey === 'video' ? '' : sanitizeImageUrl(mediaHolder[previewMediaKey]);
  const [stockCls, stockTxt] = currentVar
    ? (currentVar.stockQty > 0 ? ['badge-ok', `Còn ${currentVar.stockQty} chiếc`] : ['badge-err', 'Tạm hết màu này'])
    : (p.category === 'LENS_BLANK' && p.specs.stockMode === 'RX_ORDER' ? ['badge-info', `Đặt hãng (${p.specs.leadTimeDays} ngày)`] : ['badge-ok', 'Sẵn hàng tại cửa hàng']);

  const f = clone('tpl-web-preview');
  bind(f, { brand: p.brand, sku: currentVar ? currentVar.sku : p.sku, name: p.name, price: currentVar ? fmtVnd(currentVar.price) : getDisplayPrice(p), stock: stockTxt, variantLabel: currentVar ? `${currentVar.colorName} (${currentVar.sizeLabel})` : '' });
  f.querySelector('[data-bind="stock"]').classList.add(stockCls);
  const stage = f.querySelector('.web-stage');
  if (previewMediaKey === 'video') stage.replaceChildren(renderVideo(p.videoUrl));
  else if (safeMediaUrl) { const img = stage.querySelector('img'); img.src = safeMediaUrl; img.alt = p.name; stage.querySelector('[data-stage-empty]').remove(); }
  else stage.querySelector('img').remove();
  const thumb = (key, label) => { const b = first('tpl-thumb-btn'); b.dataset.prevMedia = key; b.textContent = label; b.classList.toggle('active', previewMediaKey === key); return b; };
  f.querySelector('.web-thumb-strip').append(...ANGLES.map((a) => thumb(a.key, a.label.replace(/^\d+\.\s*/, ''))), ...(p.videoUrl ? [thumb('video', 'Video 360°')] : []));
  if (hasVar) {
    f.querySelector('[data-variant-list]').append(...p.variants.map((v, i) => {
      const b = bind(first('tpl-variant-pill'), { name: v.colorName });
      b.dataset.prevVar = i; b.classList.toggle('active', i === previewVariantIdx);
      b.querySelector('.swatch-dot').style.background = v.colorHex;
      return b;
    }));
  } else f.querySelector('[data-variants]').remove();
  f.querySelector('[data-slot="doc"]').replaceWith(renderDocBlocks(p));
  document.getElementById('previewBody').replaceChildren(f);

  document.querySelectorAll('[data-prev-media]').forEach((b) => {
    b.onclick = () => { previewMediaKey = b.dataset.prevMedia; renderWebPreview(); };
  });
  document.querySelectorAll('[data-prev-var]').forEach((b) => {
    b.onclick = () => { previewVariantIdx = Number(b.dataset.prevVar); renderWebPreview(); };
  });
}
