import { defaultSpecsForCategory } from '../data.js';
import { products, state } from './state.js';
import { deepClone, showToast, markDirty, clearErrors, openConfirmDialog, closeConfirmDialog } from './ui.js';
import { countMediaSlots, validateDraft } from './catalog-rules.js';
import { sortPowerTiers } from './specs/lens-tiers.js';
import { renderFilterPills, renderTable } from '../product-list/product-list.js';
import { createSpecsTab } from './specs/specs.js?p06=store';
import { renderTabMedia, bindTabMediaEvents } from './media/media.js';
import { renderTabWebDesc, bindTabWebDescEvents } from './web-description/web-description.js';

const { clone, bind } = Mockup;

export function openDrawer(productId = null, tab = 'specs') {
  clearErrors();
  state.isDirty = false;
  document.getElementById('unsavedBadge').classList.add('hidden');
  state.docUndoStack = [];
  state.docRedoStack = [];

  if (productId) {
    const found = products.find((p) => p.id === productId);
    state.editingDraft = deepClone(found);
    if (state.editingDraft.minStock == null) state.editingDraft.minStock = 2;
    if (state.editingDraft.costPrice == null) state.editingDraft.costPrice = 0;
    state.isNewProduct = false;
    document.getElementById('drawerEyebrow').textContent = `CHỈNH SỬA SẢN PHẨM · ${state.editingDraft.sku}`;
    document.getElementById('drawerTitle').textContent = state.editingDraft.name;
  } else {
    state.isNewProduct = true;
    state.editingDraft = {
      id: 'PRD-' + String(products.length + 1).padStart(2, '0'),
      sku: '',
      name: '',
      brand: '',
      category: 'FRAME',
      useVariants: true,
      salePrice: 1200000,
      costPrice: 0,
      minStock: 2,
      stockQty: 5,
      showOnWeb: true,
      videoUrl: '',
      specs: defaultSpecsForCategory('FRAME'),
      variants: [
        {
          id: 'VAR-' + Date.now(),
          colorName: 'Đen Bóng',
          colorHex: '#1E293B',
          sizeLabel: '49-20-145',
          sku: 'FRM-NEW-BLK',
          stockQty: 5,
          price: 1200000,
          media: { front: '', angle45: '', side: '', dims: '' }
        }
      ],
      media: { front: '', angle45: '', side: '', dims: '' },
      docBlocks: [
        { type: 'paragraph', text: 'Mô tả ngắn gọn về sản phẩm và đối tượng phù hợp.' },
        { type: 'spec_table' }
      ]
    };
    document.getElementById('drawerEyebrow').textContent = 'TẠO SẢN PHẨM MỚI';
    document.getElementById('drawerTitle').textContent = 'Sản phẩm mới';
  }

  state.activeTab = tab;
  state.activeMediaVariantId = (state.editingDraft.variants && state.editingDraft.variants[0]) ? state.editingDraft.variants[0].id : null;
  document.getElementById('publishToggle').checked = !!state.editingDraft.showOnWeb;
  document.getElementById('drawerBackdrop').classList.remove('hidden');
  const drawer = document.getElementById('editorDrawer');
  drawer.classList.remove('hidden');
  drawer.setAttribute('aria-hidden', 'false');
  syncTabButtons();
  renderDrawerBody();
}

export function requestCloseDrawer() {
  if (!state.editingDraft) return;
  if (!state.isDirty) {
    closeDrawer();
    return;
  }
  openConfirmDialog({
    title: 'Bỏ thay đổi?',
    message: 'Bạn có thay đổi chưa lưu. Nếu đóng ngay bây giờ, mọi chỉnh sửa vừa nhập sẽ bị mất.',
    confirmLabel: 'Bỏ thay đổi',
    cancelLabel: 'Tiếp tục sửa',
    danger: true,
    onConfirm: () => closeDrawer()
  });
}

function closeDrawer() {
  document.getElementById('drawerBackdrop').classList.add('hidden');
  const drawer = document.getElementById('editorDrawer');
  drawer.classList.add('hidden');
  drawer.setAttribute('aria-hidden', 'true');
  state.editingDraft = null;
  state.isDirty = false;
}

function syncTabButtons() {
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const active = b.dataset.tab === state.activeTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  if (state.editingDraft) {
    document.getElementById('mediaCountBadge').textContent = String(countMediaSlots(state.editingDraft));
  }
}

const specs = createSpecsTab(renderDrawerBody);
export function closeStockDialog() {
  specs.closeStockDialog();
}

let lastRenderedTab = null;
export function renderDrawerBody() {
  const body = document.getElementById('drawerBody');
  const keepTop = lastRenderedTab === state.activeTab ? body.scrollTop : 0;
  lastRenderedTab = state.activeTab;
  setTimeout(() => { body.scrollTop = keepTop; }, 0);
  if (state.activeTab === 'specs') {
    specs.mount(body);
  } else if (state.activeTab === 'media') {
    body.replaceChildren(renderTabMedia());
    bindTabMediaEvents(renderDrawerBody);
  } else {
    body.replaceChildren(renderTabWebDesc());
    bindTabWebDescEvents(renderDrawerBody);
  }
  syncTabButtons();
}

export function initEditor() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.tab;
      renderDrawerBody();
    };
  });

  document.getElementById('publishToggle').onchange = (e) => {
    if (state.editingDraft) { state.editingDraft.showOnWeb = e.target.checked; markDirty(); }
  };

  document.getElementById('closeDrawerBtn').onclick = requestCloseDrawer;
  document.getElementById('cancelDrawerBtn').onclick = requestCloseDrawer;
  document.getElementById('drawerBackdrop').onclick = requestCloseDrawer;

  document.getElementById('confirmOkBtn').onclick = () => closeConfirmDialog(true);
  document.getElementById('confirmCancelBtn').onclick = () => closeConfirmDialog(false);
  document.getElementById('confirmBackdrop').onclick = () => closeConfirmDialog(false);

  document.getElementById('saveProductBtn').onclick = () => {
    if (!state.editingDraft) return;
    const errs = validateDraft(state.editingDraft);
    state.fieldErrors = errs;
    const errList = Object.values(errs);
    if (errList.length) {
      const banner = document.getElementById('formErrorBanner');
      const bf = bind(clone('tpl-error-banner'), { n: errList.length });
      bf.querySelector('ul').append(...errList.map((m) => { const li = document.createElement('li'); li.textContent = m; return li; }));
      banner.replaceChildren(bf);
      banner.classList.remove('hidden');
      state.activeTab = 'specs';
      renderDrawerBody();
      return;
    }

    if (state.editingDraft.category === 'LENS_BLANK' && state.editingDraft.specs.powerTiers) {
      sortPowerTiers(state.editingDraft.specs.powerTiers);
    }
    if (state.isNewProduct) {
      products.unshift(deepClone(state.editingDraft));
    } else {
      const idx = products.findIndex((p) => p.id === state.editingDraft.id);
      if (idx >= 0) products[idx] = deepClone(state.editingDraft);
    }
    const savedName = state.editingDraft.name;
    closeDrawer();
    renderFilterPills();
    renderTable();
    showToast(`Đã lưu sản phẩm "${savedName}" thành công.`);
  };
}
