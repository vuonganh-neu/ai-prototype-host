import { state } from '../state.js';
import { first, dropAll, deepClone, showToast, markDirty } from '../ui.js';
import { renderDocBlocks } from '../content.js';

const { clone, bind } = Mockup;

// ==================== TAB 3: SAFE SCHEMA EDITOR (B-09) ====================
function pushDocHistory() {
  state.docUndoStack.push(deepClone(state.editingDraft.docBlocks));
  if (state.docUndoStack.length > 25) state.docUndoStack.shift();
  state.docRedoStack = [];
}

const BLOCK_LABELS = {
  heading: 'Tiêu đề mục (H3)',
  paragraph: 'Đoạn văn bản (cho phép **đậm**, *nghiêng*, ^chỉ số^)',
  bullets: 'Danh sách gạch đầu dòng (mỗi dòng 1 ý)',
  spec_table: 'Khối tái sử dụng: Bảng thông số kỹ thuật (Tự đồng bộ)',
  optometrist_box: 'Khối tái sử dụng: Hộp khuyến nghị KTV Khúc xạ'
};

export function renderTabWebDesc() {
  const blocks = state.editingDraft.docBlocks || [];
  const f = clone('tpl-webdesc-tab');
  f.querySelector('#docUndoBtn').disabled = !state.docUndoStack.length;
  f.querySelector('#docRedoBtn').disabled = !state.docRedoStack.length;
  f.querySelector('.editor-blocks').replaceChildren(...blocks.map((b, idx) => {
    const card = bind(first('tpl-editor-block'), { label: BLOCK_LABELS[b.type] || b.type });
    const isOpt = b.type === 'optometrist_box';
    const approved = b.approved && String(b.approvedBy || '').trim();
    if (!isOpt) dropAll(card, '[data-approved],[data-unapproved],[data-approval]');
    else card.querySelector(approved ? '[data-unapproved]' : '[data-approved]').remove();
    const up = card.querySelector('[data-move-up]'); up.dataset.moveUp = idx; up.disabled = idx === 0;
    card.querySelector('[data-del-block]').dataset.delBlock = idx;
    if (b.type === 'spec_table') card.querySelector('textarea').remove();
    else {
      card.querySelector('[data-spec-note]').remove();
      const ta = card.querySelector('textarea');
      ta.setAttribute('aria-label', BLOCK_LABELS[b.type] ?? ''); ta.dataset.blockIdx = idx; ta.rows = b.type === 'heading' ? 1 : 3; ta.textContent = b.text || '';
    }
    if (isOpt) {
      const cb = card.querySelector('[data-opt-approve]'); cb.dataset.optApprove = idx; cb.checked = !!b.approved;
      const ap = card.querySelector('[data-opt-approver]'); ap.dataset.optApprover = idx; ap.setAttribute('aria-label', `Tên và số chứng chỉ người duyệt khối ${idx + 1}`); ap.value = b.approvedBy || '';
    }
    return card;
  }));
  f.querySelector('#toggleMobileDescBtn').textContent = state.mobilePreviewDesc ? 'Chuyển sang Desktop' : 'Xem trước Mobile (390px)';
  const prev = f.querySelector('#liveSanitizedPreview');
  prev.classList.toggle('mobile-sim', !!state.mobilePreviewDesc);
  prev.replaceChildren(renderDocBlocks(state.editingDraft, true));
  return f;
}

export function bindTabWebDescEvents(renderDrawerBody) {
  const undoBtn = document.getElementById('docUndoBtn');
  const redoBtn = document.getElementById('docRedoBtn');
  if (undoBtn) {
    undoBtn.onclick = () => {
      if (!state.docUndoStack.length) return;
      state.docRedoStack.push(deepClone(state.editingDraft.docBlocks));
      state.editingDraft.docBlocks = state.docUndoStack.pop();
      renderDrawerBody();
    };
  }
  if (redoBtn) {
    redoBtn.onclick = () => {
      if (!state.docRedoStack.length) return;
      state.docUndoStack.push(deepClone(state.editingDraft.docBlocks));
      state.editingDraft.docBlocks = state.docRedoStack.pop();
      renderDrawerBody();
    };
  }

  document.querySelectorAll('[data-add-block]').forEach((btn) => {
    btn.onclick = () => {
      pushDocHistory();
      const type = btn.dataset.addBlock;
      const defaults = {
        heading: 'Điểm nổi bật mới',
        paragraph: 'Nhập nội dung mô tả sạch, hỗ trợ **chữ đậm**, *chữ nghiêng* và chỉ số ^0.25D^.',
        bullets: 'Chống trượt khi vận động\nBảo hành vệ sinh siêu âm miễn phí trọn đời',
        spec_table: '',
        optometrist_box: 'Khuyến nghị từ KTV Khúc xạ Minh Quang...'
      };
      state.editingDraft.docBlocks.push(
        type === 'spec_table'
          ? { type }
          : (type === 'optometrist_box'
            ? { type, text: defaults[type], approved: false, approvedBy: '' }
            : { type, text: defaults[type] })
      );
      markDirty();
      renderDrawerBody();
    };
  });

  document.getElementById('cleanPasteDemoBtn').onclick = () => {
    pushDocHistory();
    const dirtyWordSample = '<p style="font-family:MsoNormal">Trọng lượng siêu nhẹ <script>alert("xss")</script> phù hợp đeo 10 tiếng/ngày.</p>';
    const clean = dirtyWordSample.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, '').trim();
    state.editingDraft.docBlocks.push({ type: 'paragraph', text: clean });
    markDirty();
    renderDrawerBody();
    showToast('Đã dán sạch văn bản (đã loại bỏ thẻ <script> và định dạng Word thừa).');
  };

  document.querySelectorAll('[data-block-idx]').forEach((ta) => {
    ta.oninput = () => {
      state.editingDraft.docBlocks[Number(ta.dataset.blockIdx)].text = ta.value;
      markDirty();
      document.getElementById('liveSanitizedPreview').replaceChildren(renderDocBlocks(state.editingDraft, true));
    };
  });

  document.querySelectorAll('[data-opt-approve]').forEach((cb) => {
    cb.onchange = () => {
      const block = state.editingDraft.docBlocks[Number(cb.dataset.optApprove)];
      block.approved = cb.checked;
      markDirty();
      renderDrawerBody();
    };
  });

  document.querySelectorAll('[data-opt-approver]').forEach((inp) => {
    inp.oninput = () => {
      const block = state.editingDraft.docBlocks[Number(inp.dataset.optApprover)];
      block.approvedBy = inp.value;
      markDirty();
      document.getElementById('liveSanitizedPreview').replaceChildren(renderDocBlocks(state.editingDraft, true));
    };
  });

  document.querySelectorAll('[data-del-block]').forEach((btn) => {
    btn.onclick = () => {
      pushDocHistory();
      state.editingDraft.docBlocks.splice(Number(btn.dataset.delBlock), 1);
      markDirty();
      renderDrawerBody();
    };
  });

  document.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.moveUp);
      if (idx <= 0) return;
      pushDocHistory();
      const tmp = state.editingDraft.docBlocks[idx - 1];
      state.editingDraft.docBlocks[idx - 1] = state.editingDraft.docBlocks[idx];
      state.editingDraft.docBlocks[idx] = tmp;
      markDirty();
      renderDrawerBody();
    };
  });

  document.getElementById('toggleMobileDescBtn').onclick = () => {
    state.mobilePreviewDesc = !state.mobilePreviewDesc;
    renderDrawerBody();
  };
}
