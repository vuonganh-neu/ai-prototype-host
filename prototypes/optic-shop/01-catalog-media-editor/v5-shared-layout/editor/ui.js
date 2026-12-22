import { state } from './state.js';

const { clone, bind } = Mockup;

export const fmtVnd = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0)) + 'đ';
export const fmtNum = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0));

// ==================== TEMPLATE HELPERS (cấu trúc HTML nằm trong <template> của màn 01) ====================
export const first = (id) => clone(id).firstElementChild;
export const dropAll = (root, sel) => root.querySelectorAll(sel).forEach((n) => n.remove());
export const keepIf = (root, sel, cond) => { if (!cond) dropAll(root, sel); };
export function setVal(root, id, v) {
  const el = root.querySelector('#' + id);
  if (el.tagName === 'SELECT') { el.value = v; if (el.selectedIndex < 0) el.selectedIndex = 0; } else el.value = v ?? '';
  return el;
}
function errNode(key) { const n = first('tpl-field-error'); n.textContent = state.fieldErrors[key]; return n; }
// ô nhập có data-errkey: gắn aria-invalid + dòng lỗi ngay sau ô; chỗ giữ data-err: thay bằng dòng lỗi hoặc bỏ
export function applyErrors(root) {
  root.querySelectorAll('[data-errkey]').forEach((el) => {
    const k = el.dataset.errkey;
    el.setAttribute('aria-invalid', state.fieldErrors[k] ? 'true' : 'false');
    if (state.fieldErrors[k]) el.after(errNode(k));
  });
  root.querySelectorAll('[data-err]').forEach((s) => (state.fieldErrors[s.dataset.err] ? s.replaceWith(errNode(s.dataset.err)) : s.remove()));
}
export function fillOptions(sel, entries) { sel.replaceChildren(...entries.map(([v, l]) => new Option(l, v))); }
export function fillChips(host, list, attr, selected, labelOf = (x) => x.label) {
  host.replaceChildren(...list.map((x) => {
    const lab = first('tpl-chip-toggle'), inp = lab.querySelector('input'), on = (selected || []).includes(x.id);
    inp.setAttribute('data-' + attr, x.id); inp.checked = on; lab.classList.toggle('active', on);
    lab.querySelector('span').textContent = labelOf(x);
    return lab;
  }));
}
// nhãn aria theo số thứ tự dòng: data-label="Tên màu biến thể" → "Tên màu biến thể 2"
export function labelRow(root, n) { root.querySelectorAll('[data-label]').forEach((el) => { el.setAttribute('aria-label', `${el.dataset.label} ${n}`); el.removeAttribute('data-label'); }); }
// giữ khối cho sản phẩm mới hoặc đang sửa
export function newOrEdit(root) { dropAll(root, state.isNewProduct ? '[data-edit-only]' : '[data-new-only]'); }
export const parseNumInput = (raw) => {
  const cleaned = String(raw ?? '').replace(/[.\s,]/g, '');
  if (cleaned === '' || cleaned === '-') return Number.NaN;
  return Number(cleaned);
};
export const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

// Toast timer + undo callback
let toastTimer = null;

export function showToast(message, undoAction = null) {
  const el = document.getElementById('toast');
  const f = bind(clone('tpl-toast'), { msg: message });
  if (!undoAction) f.querySelector('#toastUndoBtn').remove();
  el.replaceChildren(f);
  el.classList.remove('hidden');
  if (undoAction) {
    document.getElementById('toastUndoBtn').onclick = () => {
      undoAction();
      el.classList.add('hidden');
    };
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), undoAction ? 6000 : 3200);
}

export function markDirty() {
  state.isDirty = true;
  document.getElementById('unsavedBadge').classList.remove('hidden');
}

export function clearErrors() {
  state.fieldErrors = {};
  const banner = document.getElementById('formErrorBanner');
  banner.classList.add('hidden');
  banner.replaceChildren();
}

let confirmHandlers = null;

export function openConfirmDialog({ title, message, confirmLabel = 'Xác nhận', cancelLabel = 'Tiếp tục sửa', danger = false, onConfirm, onCancel }) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  const okBtn = document.getElementById('confirmOkBtn');
  const cancelBtn = document.getElementById('confirmCancelBtn');
  okBtn.textContent = confirmLabel;
  cancelBtn.textContent = cancelLabel;
  okBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
  confirmHandlers = { onConfirm, onCancel };
  document.getElementById('confirmBackdrop').classList.remove('hidden');
  document.getElementById('confirmModal').classList.remove('hidden');
  cancelBtn.focus();
}

export function closeConfirmDialog(confirmed = false) {
  const handlers = confirmHandlers;
  confirmHandlers = null;
  document.getElementById('confirmBackdrop').classList.add('hidden');
  document.getElementById('confirmModal').classList.add('hidden');
  if (handlers) {
    if (confirmed && handlers.onConfirm) handlers.onConfirm();
    if (!confirmed && handlers.onCancel) handlers.onCancel();
  }
}
