import { CATEGORIES, FRAME_SHAPES, RIM_TYPES } from '../data.js';
import { products } from '../editor/state.js';
import { first, keepIf, showToast, openConfirmDialog } from '../editor/ui.js';
import { sanitizeImageUrl, getTotalStock, getDisplayPrice, getPrimaryThumb, countMediaSlots } from '../editor/catalog-rules.js';

const { clone, bind } = Mockup;

let filterCat = 'ALL';
let filterWeb = 'ALL';
let searchQuery = '';
let tablePage = 1;
const PAGE_SIZE = 8; // = pageSize của frontend đang chạy

// ==================== MAIN LIST RENDERING ====================
export function renderFilterPills() {
  const live = products.filter((p) => !p.archived);
  const counts = { ALL: live.length };
  Object.keys(CATEGORIES).forEach((k) => { counts[k] = live.filter((p) => p.category === k).length; });
  const wrap = document.getElementById('catFilterPills');
  wrap.replaceChildren(...[
    { key: 'ALL', label: `Tất cả (${counts.ALL})` },
    ...Object.entries(CATEGORIES).map(([k, label]) => ({ key: k, label: `${label} (${counts[k]})` }))
  ].map((item) => {
    const b = first('tpl-cat-pill');
    b.dataset.cat = item.key; b.textContent = item.label; b.classList.toggle('active', filterCat === item.key);
    return b;
  }));
  wrap.querySelectorAll('.pill').forEach((btn) => {
    btn.onclick = () => {
      filterCat = btn.dataset.cat;
      tablePage = 1;
      renderFilterPills();
      renderTable();
    };
  });
}

function specBadgeTexts(p) {
  const s = p.specs || {};
  const chips = [];
  if (p.category === 'FRAME' || p.category === 'SUNGLASSES') {
    chips.push(FRAME_SHAPES[s.shape] || s.shape);
    chips.push(s.rimType === 'RIMLESS' ? 'Không viền (≤±' + s.maxSphLimit + 'D)' : (RIM_TYPES[s.rimType] || ''));
    chips.push(`${s.aMm}-${s.dblMm}-${s.templeMm} · ED ${s.edMm}`);
    chips.push(`${s.weightG}g`);
  } else if (p.category === 'LENS_BLANK') {
    chips.push(`Chiết suất ${s.refractiveIndex}`);
    chips.push(`${(s.powerTiers || []).length} dải độ`);
    chips.push(s.stockMode === 'RX_ORDER' ? `Đặt hãng ${s.leadTimeDays}d` : 'Ma trận SPH×CYL');
    if (s.coatings && s.coatings.length) chips.push(`${s.coatings.length} váng phủ`);
  } else if (p.category === 'CONTACT_LENS') {
    chips.push(`BC ${s.bcMm} · DIA ${s.diaMm}`);
    chips.push(s.wearSchedule);
    chips.push(`Dk/t ${s.dkT}`);
  } else if (p.category === 'READING_GLASSES') {
    chips.push(`Độ ${s.readPower}`);
    chips.push(`PD ${s.standardPdMm} mm`);
  } else {
    chips.push(s.unitSpec || 'Tiêu chuẩn');
  }
  return chips;
}

function productRow(p) {
  const tr = first('tpl-product-row');
  const thumb = sanitizeImageUrl(getPrimaryThumb(p));
  const totalStock = getTotalStock(p);
  const vars = p.variants || [];
  bind(tr, { name: p.name, sku: p.sku, brand: p.brand, variantCount: vars.length, category: CATEGORIES[p.category], mediaCount: countMediaSlots(p), price: getDisplayPrice(p) });
  if (thumb) { const img = tr.querySelector('[data-thumb]'); img.src = thumb; img.alt = p.name; tr.querySelector('[data-no-thumb]').remove(); }
  else tr.querySelector('[data-thumb]').remove();
  const sw = tr.querySelector('[data-swatches]');
  if (vars.length) sw.prepend(...vars.map((v) => { const dot = first('tpl-swatch-dot'); dot.style.background = v.colorHex; dot.title = `${v.colorName} (${v.stockQty})`; return dot; }));
  else sw.remove();
  tr.querySelector('.spec-chip-list').replaceChildren(...specBadgeTexts(p).map((c) => { const chip = first('tpl-spec-chip'); chip.textContent = c ?? ''; return chip; }));
  keepIf(tr, '[data-video]', !!p.videoUrl);
  tr.querySelector('[data-slot="stock"]').replaceChildren(totalStock === null
    ? bind(clone('tpl-stock-rx'), { lead: `Đặt hãng (${p.specs.leadTimeDays}d)` })
    : bind(clone('tpl-stock-qty'), { qty: totalStock, unit: p.category === 'LENS_BLANK' ? 'đôi theo độ' : 'sẵn kho' }));
  tr.querySelector(p.showOnWeb ? '[data-web-off]' : '[data-web-on]').remove();
  tr.querySelector('[data-edit]').dataset.edit = p.id;
  tr.querySelector('[data-hide]').dataset.hide = p.id;
  return tr;
}

export function renderTable() {
  const q = searchQuery.trim().toLowerCase();
  const list = products.filter((p) => {
    if (p.archived) return false;
    if (filterCat !== 'ALL' && p.category !== filterCat) return false;
    if (filterWeb === 'WEB' && !p.showOnWeb) return false;
    if (filterWeb === 'HIDDEN' && p.showOnWeb) return false;
    if (!q) return true;
    const hay = [
      p.name, p.sku, p.brand, CATEGORIES[p.category],
      ...(p.variants || []).map((v) => `${v.colorName} ${v.sku}`)
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  const tbody = document.getElementById('productTableBody');
  if (!list.length) {
    tbody.replaceChildren(clone('tpl-product-empty'));
    renderPagination(0);
    return;
  }

  const totalPagesN = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  if (tablePage > totalPagesN) tablePage = totalPagesN;
  const pageList = list.slice((tablePage - 1) * PAGE_SIZE, tablePage * PAGE_SIZE);
  tbody.replaceChildren(...pageList.map(productRow));
  tbody.querySelectorAll('[data-hide]').forEach((btn) => {
    btn.onclick = () => requestHideProduct(btn.dataset.hide);
  });
  renderPagination(list.length);
}

// v4: phân trang giống OpticPagination của frontend (“Hiển thị a–b / n bản ghi”, ‹ 1 2 … ›)
function renderPagination(total) {
  const host = document.getElementById('paginationHost');
  if (!total) { host.replaceChildren(); return; }
  const pagesN = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = (tablePage - 1) * PAGE_SIZE + 1;
  const end = Math.min(total, tablePage * PAGE_SIZE);
  const bar = bind(first('tpl-pagination'), { start, end, total });
  const prev = bar.querySelector('[data-prev]'), next = bar.querySelector('[data-next]');
  prev.dataset.page = tablePage - 1; prev.disabled = tablePage <= 1;
  next.dataset.page = tablePage + 1; next.disabled = tablePage >= pagesN;
  prev.after(...Array.from({ length: pagesN }, (_, i) => {
    const n = i + 1, b = first('tpl-page-btn');
    b.dataset.page = n; b.textContent = n;
    if (n === tablePage) { b.classList.add('active'); b.setAttribute('aria-current', 'page'); }
    return b;
  }));
  host.replaceChildren(bar);
  host.querySelectorAll('[data-page]').forEach((b) => {
    b.onclick = () => { tablePage = Number(b.dataset.page); renderTable(); };
  });
}

// v4: nút “Ẩn” ở cột Thao tác — ẩn (lưu trữ) sản phẩm khỏi danh sách, có xác nhận + Hoàn tác
function requestHideProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  openConfirmDialog({
    title: `Ẩn sản phẩm “${p.name}”?`,
    message: 'Sản phẩm sẽ không còn hiện trong danh sách bán hàng và trên Website. Dữ liệu tồn kho, biến thể và lịch sử vẫn được giữ; có thể hoàn tác ngay sau khi ẩn.',
    confirmLabel: 'Ẩn sản phẩm', cancelLabel: 'Giữ lại', danger: true,
    onConfirm: () => {
      p.archived = true;
      renderTable();
      renderFilterPills();
      showToast(`Đã ẩn “${p.name}”.`, () => { p.archived = false; renderTable(); renderFilterPills(); });
    }
  });
}

export function initProductList(openDrawer) {
  document.getElementById('searchInput').oninput = (e) => { searchQuery = e.target.value; tablePage = 1; renderTable(); };
  document.getElementById('webFilterSelect').onchange = (e) => { filterWeb = e.target.value; tablePage = 1; renderTable(); };

  document.getElementById('productTableBody').onclick = (event) => {
    const button = event.target.closest('[data-edit]');
    if (button) openDrawer(button.dataset.edit);
  };

  renderFilterPills();
  renderTable();
}
