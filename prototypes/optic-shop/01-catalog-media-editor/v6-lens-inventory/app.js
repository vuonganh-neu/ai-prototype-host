import { defaultSpecsForCategory } from './data.js';
import { products, state } from './editor/state.js';
import { markDirty, closeConfirmDialog } from './editor/ui.js';
import { initProductList, renderTable } from './product-list/product-list.js';
import { openWebPreview, closeWebPreview } from './preview/preview.js';
import { openDrawer, requestCloseDrawer, closeStockDialog, renderDrawerBody, initEditor } from './editor/editor.js?p06=store';

async function loadSection(host) {
  const path = host.dataset.section;
  const response = await fetch(path);
  if (!response.ok) throw new Error(path);
  const fragment = new DOMParser().parseFromString(await response.text(), 'text/html');
  // File bắt đầu bằng template có thể được trình duyệt đặt trong head.
  const nodes = [...fragment.head.querySelectorAll('template'), ...fragment.body.children];
  host.replaceWith(...nodes.map(node => document.importNode(node, true)));
}

try {
  await Promise.all([...document.querySelectorAll('[data-section]')].map(loadSection));
} catch (error) {
  Mockup.notice('Không tải được giao diện sản phẩm. Kiểm tra đường dẫn và tải lại trang.');
  throw error;
}

initEditor();
function readLensStock() {
  const db = Mockup.get('lens27-v1', null);
  if (!db) return;
  const rows = db.cells.filter(c => c.i === 1).map(c => ({sph:c.s, cyl:c.y, qty:c.qty}));
  for (const p of [...products, state.editingDraft]) {
    if (p?.sku === 'LNS-ESS-160-ROCK') p.lensCells = rows;
  }
}
readLensStock();
window.addEventListener('storage', e => {
  if (e.key !== 'optic-mockup:lens27-v1') return;
  readLensStock();
  renderTable();
  if (state.editingDraft?.id === 'PRD-02' && state.activeTab === 'specs' && !state.isDirty) renderDrawerBody();
});
initProductList(openDrawer);

// ==================== GLOBAL EVENT BINDING ====================
// Sidebar, header (tìm nhanh ⌘K, Đơn mới, Zalo, vai trò) dùng part chung trong ../00-layout.

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!document.getElementById('stockModal').classList.contains('hidden')) {
      closeStockDialog();
      return;
    }
    if (!document.getElementById('confirmModal').classList.contains('hidden')) {
      closeConfirmDialog(false);
      return;
    }
    if (!document.getElementById('previewModal').classList.contains('hidden')) {
      closeWebPreview();
      return;
    }
    if (state.editingDraft) {
      requestCloseDrawer();
    }
  }
});

document.getElementById('addProductBtn').onclick = () => openDrawer(null);
document.getElementById('quickDemoLensBtn').onclick = () => openDrawer('PRD-02');
document.getElementById('quickDemoContactBtn').onclick = () => openDrawer('PRD-04');
document.getElementById('quickDemoRimlessBtn').onclick = () => openDrawer('PRD-03');
document.getElementById('quickDemoNewLensBtn').onclick = () => {
  openDrawer(null);
  const d = state.editingDraft;
  d.category = 'LENS_BLANK';
  d.specs = defaultSpecsForCategory('LENS_BLANK');
  d.specs.powerTiers = [];
  d.variants = [];
  d.name = 'Tròng Chemi 1.60 Aspheric';
  d.sku = 'LNS-CHM-160';
  state.activeMediaVariantId = null;
  document.getElementById('drawerTitle').textContent = d.name;
  renderDrawerBody();
};
document.getElementById('quickDemoOverlapBtn').onclick = () => {
  openDrawer('PRD-02');
  const d = state.editingDraft;
  d.specs.powerTiers = [
    { id: 'D1', sphFrom: -6.0, sphTo: -3.75, cylFrom: -2.0, cylTo: 0.0, price: 150000 },
    { id: 'D2', sphFrom: -4.0, sphTo: 0.0, cylFrom: -2.0, cylTo: 0.0, price: 150000 },
    { id: 'D3', sphFrom: -10.0, sphTo: -8.0, cylFrom: -2.0, cylTo: 0.0, price: 1550000 }
  ];
  markDirty();
  renderDrawerBody();
};

document.getElementById('openWebPreviewBtn').onclick = openWebPreview;
document.getElementById('closePreviewBtn').onclick = closeWebPreview;
document.getElementById('previewBackdrop').onclick = closeWebPreview;

// Lối tắt xem từng tab, chỉ áp dụng trong phiên mockup này.
const query = new URLSearchParams(location.search);
const productId = query.get('productId');
if (productId === 'new' || products.some(p => p.id === productId)) {
  const tab = query.get('tab') === 'web-description' ? 'webdesc' : query.get('tab');
  openDrawer(productId === 'new' ? null : productId, ['media', 'webdesc'].includes(tab) ? tab : 'specs');
  if (query.get('preview') === 'true') openWebPreview();
}

if (productId === 'PRD-02' && query.has('tier')) {
  const button = document.querySelector('[data-open-tier="' + (Number(query.get('tier')) - 1) + '"]');
  if (button) {
    button.closest('tr').classList.add('stock-origin');
    requestAnimationFrame(() => button.scrollIntoView({block:'center'}));
  }
}
