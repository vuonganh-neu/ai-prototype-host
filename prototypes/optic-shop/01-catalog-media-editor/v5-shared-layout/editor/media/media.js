import { ANGLES, SAMPLE_ART } from '../../data.js';
import { state } from '../state.js';
import { first, dropAll, setVal, showToast, markDirty } from '../ui.js';
import { isValidHttpsUrl, sanitizeImageUrl, hasVariantsOf } from '../catalog-rules.js';
import { renderVideo } from '../content.js';

const { clone, bind } = Mockup;

// Nút Ảnh mẫu dùng lại hình trong images/ và đổi màu, nhãn theo bản nháp.
async function makeSampleImage(shape, color, angle, label) {
  const view = ['lens', 'contact'].includes(shape) ? shape
    : angle !== 'front' ? angle : shape === 'round' ? 'round' : 'rectangle';
  const response = await fetch(SAMPLE_ART[view]);
  if (!response.ok) throw new Error(response.statusText);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  svg.setAttribute('color', color);
  svg.querySelector('[data-label]').textContent = label;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
    .replaceAll("'", '%27');
}

// ==================== TAB 2: VARIANT MEDIA & VIDEO 360° ====================
function getActiveMediaHolder() {
  if (hasVariantsOf(state.editingDraft) && state.editingDraft.variants && state.editingDraft.variants.length) {
    let v = state.editingDraft.variants.find((x) => x.id === state.activeMediaVariantId);
    if (!v) {
      v = state.editingDraft.variants[0];
      state.activeMediaVariantId = v.id;
    }
    return { holder: v.media, label: `${v.colorName} (${v.sizeLabel})`, hex: v.colorHex };
  }
  return { holder: state.editingDraft.media, label: state.editingDraft.name || 'Sản phẩm', hex: '#0F766E' };
}

export function renderTabMedia() {
  const d = state.editingDraft;
  const active = getActiveMediaHolder();
  const f = clone('tpl-media-tab');
  const bar = f.querySelector('[data-variant-bar]');
  if (hasVariantsOf(d) && d.variants.length) {
    bar.append(...d.variants.map((v) => {
      const b = bind(first('tpl-variant-pill'), { name: v.colorName });
      b.dataset.mediaVar = v.id; b.classList.toggle('active', v.id === state.activeMediaVariantId);
      b.querySelector('.swatch-dot').style.background = v.colorHex;
      return b;
    }));
  } else bar.remove();
  f.querySelector('.media-grid').replaceChildren(...ANGLES.map((a) => {
    const safeUrl = sanitizeImageUrl(active.holder[a.key] || '');
    const slot = bind(first('tpl-media-slot'), { label: a.label });
    dropAll(slot, safeUrl ? '[data-empty]' : '[data-has]');
    const img = slot.querySelector('img'); if (img) { img.src = safeUrl; img.alt = `${a.label} — ${active.label}`; }
    const up = slot.querySelector('[data-upload-angle]'); up.dataset.uploadAngle = a.key; up.setAttribute('aria-label', `Tải ảnh lên cho ${a.label}`);
    slot.querySelector('[data-sample-angle]').dataset.sampleAngle = a.key;
    const clr = slot.querySelector('[data-clear-angle]'); if (clr) clr.dataset.clearAngle = a.key;
    const url = slot.querySelector('input[type="url"]');
    url.id = `urlInput_${a.key}`; url.setAttribute('aria-label', `Dán đường dẫn ảnh cho ${a.label}`); url.value = safeUrl.startsWith('https://') ? safeUrl : '';
    slot.querySelector('[data-apply-url]').dataset.applyUrl = a.key;
    return slot;
  }));
  setVal(f, 'videoUrlInput', d.videoUrl || '');
  f.querySelector('[data-video-box]').replaceChildren(renderVideo(d.videoUrl));
  return f;
}

export function bindTabMediaEvents(renderDrawerBody) {
  const active = getActiveMediaHolder();

  document.querySelectorAll('[data-media-var]').forEach((btn) => {
    btn.onclick = () => {
      state.activeMediaVariantId = btn.dataset.mediaVar;
      renderDrawerBody();
    };
  });

  document.querySelectorAll('[data-upload-angle]').forEach((inp) => {
    inp.onchange = () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const key = inp.dataset.uploadAngle;
      const prev = active.holder[key] || '';
      const reader = new FileReader();
      reader.onload = () => {
        active.holder[key] = reader.result;
        markDirty();
        renderDrawerBody();
        showToast('Đã thay ảnh mới cho góc này.', () => {
          active.holder[key] = prev;
          renderDrawerBody();
        });
      };
      reader.readAsDataURL(file);
    };
  });

  document.querySelectorAll('[data-sample-angle]').forEach((btn) => {
    btn.onclick = async () => {
      const key = btn.dataset.sampleAngle;
      const prev = active.holder[key] || '';
      const shapeKey = state.editingDraft.category === 'LENS_BLANK' ? 'lens' : (state.editingDraft.category === 'CONTACT_LENS' ? 'contact' : (state.editingDraft.specs.shape || 'round'));
      const draft = state.editingDraft;
      try {
        const image = await makeSampleImage(shapeKey, active.hex, key, active.label);
        if (state.editingDraft !== draft || (active.holder[key] || '') !== prev) return;
        active.holder[key] = image;
      } catch {
        showToast('Không tải được ảnh mẫu.');
        return;
      }
      markDirty();
      renderDrawerBody();
      showToast('Đã áp dụng ảnh mẫu.', () => {
        active.holder[key] = prev;
        renderDrawerBody();
      });
    };
  });

  document.querySelectorAll('[data-clear-angle]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.clearAngle;
      const prev = active.holder[key] || '';
      active.holder[key] = '';
      markDirty();
      renderDrawerBody();
      showToast('Đã xóa ảnh khỏi góc này.', () => {
        active.holder[key] = prev;
        renderDrawerBody();
      });
    };
  });

  document.querySelectorAll('[data-apply-url]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.applyUrl;
      const val = document.getElementById(`urlInput_${key}`).value.trim();
      if (val && !isValidHttpsUrl(val)) {
        showToast('URL ảnh không hợp lệ. Chỉ chấp nhận đường dẫn https:// sạch (không chứa khoảng trắng hoặc ký tự đặc biệt).');
        return;
      }
      const prev = active.holder[key] || '';
      active.holder[key] = val ? new URL(val).href : '';
      markDirty();
      renderDrawerBody();
      showToast('Đã cập nhật URL ảnh.', () => {
        active.holder[key] = prev;
        renderDrawerBody();
      });
    };
  });

  const videoBtn = document.getElementById('applyVideoBtn');
  if (videoBtn) {
    videoBtn.onclick = () => {
      const raw = document.getElementById('videoUrlInput').value.trim();
      if (raw && !isValidHttpsUrl(raw)) {
        showToast('URL video không hợp lệ. Chỉ chấp nhận đường dẫn https:// hợp lệ.');
        return;
      }
      state.editingDraft.videoUrl = raw ? new URL(raw).href : '';
      markDirty();
      renderDrawerBody();
      showToast('Đã cập nhật đường dẫn Video 360°.');
    };
  }
}
