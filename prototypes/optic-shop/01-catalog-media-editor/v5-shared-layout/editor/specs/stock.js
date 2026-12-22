import { products, state } from '../state.js';
import { fmtNum, setVal, fillOptions, showToast } from '../ui.js';
import { fmtDiopter } from './lens-tiers.js';
import { renderTable } from '../../product-list/product-list.js';

const { clone, bind } = Mockup;

export function createStockDialog(renderDrawerBody) {
  // ---------- Hộp thoại phiếu kho nhanh (thống nhất với màn Kho hàng & Giao dịch) ----------
  let stockCtx = null;
  const STOCK_KINDS = [
    { id: 'IN', label: 'Nhập kho từ nhà cung cấp (+)', sign: 1 },
    { id: 'ADJ_UP', label: 'Điều chỉnh tăng — kiểm kê dư (+)', sign: 1 },
    { id: 'ADJ_DOWN', label: 'Điều chỉnh giảm — kiểm kê hụt (−)', sign: -1 },
    { id: 'SCRAP', label: 'Xuất hủy / hỏng vỡ (−)', sign: -1 }
  ];

  function stockTarget(ctx) {
    const d = state.editingDraft;
    if (ctx.kind === 'tier') { const t = d.specs.powerTiers[ctx.idx]; return { obj: t, key: 'stockPairs', name: `${d.name || 'Tròng kính'} · SPH ${fmtDiopter(t.sphFrom)} → ${fmtDiopter(t.sphTo)} × CYL ${fmtDiopter(t.cylFrom)} → ${fmtDiopter(t.cylTo)}`, unit: 'đôi' }; }
    if (ctx.kind === 'var') { const v = d.variants[ctx.idx]; return { obj: v, key: 'stockQty', name: `${d.name || 'Gọng'} · ${v.colorName} · ${v.sizeLabel}`, unit: 'cái' }; }
    return { obj: d, key: 'stockQty', name: d.name || 'Sản phẩm', unit: 'cái' };
  }

  function openStockDialog(kind, idx) {
    stockCtx = { kind, idx, type: 'IN', qty: 1, note: '', po: '', error: '' };
    renderStockDialog();
    document.getElementById('stockBackdrop').classList.remove('hidden');
    document.getElementById('stockModal').classList.remove('hidden');
    setTimeout(() => { const q = document.getElementById('stockQty'); if (q) q.focus(); }, 30);
  }

  function closeStockDialog() {
    stockCtx = null;
    document.getElementById('stockBackdrop').classList.add('hidden');
    document.getElementById('stockModal').classList.add('hidden');
  }

  function renderStockDialog() {
    const c = stockCtx;
    const tg = stockTarget(c);
    const cur = Number(tg.obj[tg.key]) || 0;
    const kind = STOCK_KINDS.find((k) => k.id === c.type);
    const afterInit = cur + kind.sign * (Number(c.qty) || 0);
    const body = clone('tpl-stock-dialog');
    bind(body, { name: tg.name, cur: fmtNum(cur), unit: tg.unit, qtyLabel: `Số lượng (${tg.unit})`, poLabel: c.type === 'IN' ? 'Số chứng từ / PO' : 'Lý do', after: fmtNum(afterInit), error: c.error });
    fillOptions(body.querySelector('#stockType'), STOCK_KINDS.map((k) => [k.id, k.label]));
    setVal(body, 'stockType', c.type);
    setVal(body, 'stockQty', c.qty);
    const po = setVal(body, 'stockPo', c.po); po.placeholder = c.type === 'IN' ? 'VD: PO-2026-119' : 'VD: kiểm kê cuối tháng';
    body.querySelector('.stock-after').classList.toggle('bad', afterInit < 0);
    if (!c.error) body.querySelector('[data-bind="error"]').remove();
    document.getElementById('stockModalBody').replaceChildren(body);
    document.getElementById('stockType').onchange = (e) => { c.type = e.target.value; c.error = ''; renderStockDialog(); document.getElementById('stockType').focus(); };
    document.getElementById('stockQty').oninput = (e) => { c.qty = e.target.value; c.error = ''; const aEl = document.querySelector('.stock-after'); const k = STOCK_KINDS.find((x) => x.id === c.type); const nv = cur + k.sign * (Number(c.qty) || 0); bind(aEl, { after: fmtNum(nv) }); aEl.classList.toggle('bad', nv < 0); };
    document.getElementById('stockPo').oninput = (e) => { c.po = e.target.value; };
    document.getElementById('stockCancelBtn').onclick = closeStockDialog;
    document.getElementById('stockMultiBtn').onclick = () => { closeStockDialog(); showToast('Mở màn “Kho hàng & Giao dịch” để lập phiếu nhiều dòng (thiết kế ở màn hình khác).'); };
    document.getElementById('stockOkBtn').onclick = () => {
      const q = Number(c.qty);
      if (!Number.isInteger(q) || q < 1) { c.error = 'Số lượng phải là số nguyên từ 1 trở lên.'; renderStockDialog(); return; }
      const after = cur + kind.sign * q;
      if (after < 0) { c.error = `Không thể xuất quá tồn: hiện chỉ còn ${fmtNum(cur)} ${tg.unit}.`; renderStockDialog(); return; }
      tg.obj[tg.key] = after;
      // đồng bộ vào bản đã lưu (phiếu kho có hiệu lực ngay, không phụ thuộc nút Lưu sản phẩm)
      const saved = products.find((p) => p.id === state.editingDraft.id);
      if (saved) {
        if (c.kind === 'tier') { const st = (saved.specs.powerTiers || []).find((t) => t.id === tg.obj.id); if (st) st.stockPairs = after; }
        else if (c.kind === 'var') { const sv = (saved.variants || []).find((v) => v.id === tg.obj.id); if (sv) sv.stockQty = after; }
        else saved.stockQty = after;
      }
      const code = (kind.sign > 0 ? 'NK-' : 'XK-') + String(Date.now()).slice(-6);
      closeStockDialog();
      renderDrawerBody();
      renderTable();
      showToast(`Đã ghi phiếu ${code}: ${kind.sign > 0 ? '+' : '−'}${q} ${tg.unit}. Tồn mới ${fmtNum(after)}.`);
    };
  }

  return { openStockDialog, closeStockDialog };
}
