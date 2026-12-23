// Màn 03 · Kho hàng & Sổ giao dịch kho.
// HTML tĩnh và <template> nằm trong index.html; file này chỉ giữ trạng thái, lọc dữ liệu, điền template và gắn sự kiện.
// Khung (sidebar/header/footer) là phần dùng chung trong ../00-layout; dữ liệu mẫu ở ./data.js.
(function () {
  'use strict';
  const { clone, bind, get: getShared, save: saveShared } = Mockup;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmtN = (n) => new Intl.NumberFormat('vi-VN').format(n);
  const fmtVnd = (n) => fmtN(Math.round(n)) + 'đ';
  const dio = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const sgn = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0');
  const NOW = new Date('2026-12-07T10:30:00');
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const viDate = (s) => { const [d, t] = s.split(' '); const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y} ${t}`; };
  // Giữ đúng một biến thể trong các phần tử [attr]; bỏ các biến thể còn lại.
  const pick = (root, attr, value) => $$(`[${attr}]`, root).forEach((el) => { if (el.getAttribute(attr) !== value) el.remove(); });
  const drop = (root, sel) => $$(sel, root).forEach((el) => el.remove());
  const first = (frag) => frag.firstElementChild;

  // ===================== TRẠNG THÁI =====================
  const KEY = 'optic.p06.inventory.v4';
  let S;
  function fresh() { return { products: seedProducts(), ledger: seedLedger(), slipSeq: 4, txSeq: 17 }; }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.products) return r; } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  const UI0 = { tab: 'stock', q: '', cat: 'ALL', stock: 'ALL', onlyOpt: false, lq: '', ltype: 'ALL', lcat: 'ALL', lrange: 'ALL', lopt: false, lpage: 1, spage: 1, pq: '', ptype: 'ALL', ppage: 1 };
  const ui = Object.assign({ open: new Set(), flash: new Set() }, UI0);
  let draft = null;
  const PER_PAGE = 10, STOCK_PER_PAGE = 8, SLIP_PER_PAGE = 8;
  const ROLES = { OWNER_ADMIN: { edit: true, cost: true, who: 'Nguyễn Văn Quản' }, SALES_CASHIER: { edit: false, cost: false, who: 'Phạm Thu Hà' }, OPTOMETRIST: { edit: false, cost: false, who: 'KTV Khúc xạ' }, LAB_TECHNICIAN: { edit: true, cost: false, who: 'Lê Thị Hạnh (Lab)' } };
  // Vai trò là trạng thái dùng chung của khung (header/sidebar), không lưu riêng trong màn.
  const role = () => getShared('role', 'OWNER_ADMIN');
  const can = () => ROLES[role()].edit;

  const prod = (id) => S.products.find((p) => p.id === id);
  const kindOf = (p) => (p.tiers ? (p.tiers.length ? 'tier' : 'tier-empty') : p.variants ? 'variant' : 'plain');
  const opts = (p) => p.tiers || p.variants || [];
  const optOf = (p, oid) => opts(p).find((o) => o.id === oid);
  const total = (p) => (p.tiers ? p.tiers : p.variants) ? opts(p).reduce((a, o) => a + o.stock, 0) : p.stock;
  const balOf = (p, oid) => (oid ? optOf(p, oid).stock : p.stock);
  const tierLabel = (t) => `SPH ${dio(t.sphFrom)} → ${dio(t.sphTo)} · CYL ${dio(t.cylFrom)} → ${dio(t.cylTo)}`;
  const optLabel = (p, o) => (!o ? '' : p.tiers ? tierLabel(o) : `${o.color} · ${o.size}`);
  const matchCat = (p, c) => c === 'ALL' || p.cat === c || (c === 'OTHER' && (p.cat === 'ACCESSORY' || p.cat === 'CONSUMABLE'));
  const TYPE = {
    INBOUND: ['Nhập kho NCC', 'badge-ok'], RETURN_IN: ['Khách trả hàng', 'badge-ok'], SALE_OUT: ['Bán hàng (POS)', 'badge-info'], LAB_CONSUME: ['Xuất cho Lab', 'badge-info'],
    LAB_SPOILAGE: ['Hao hụt / hỏng', 'badge-err'], ADJUSTMENT: ['Điều chỉnh', 'badge-warn'], STOCKTAKE: ['Kiểm kê', 'badge-warn']
  };
  TYPE.OUTBOUND = ['Xuất tròng', 'badge-err'];
  const MODE_OF = { OUTBOUND:'OUT', INBOUND: 'IN', RETURN_IN: 'IN', SALE_OUT: 'OUT', LAB_CONSUME: 'OUT', LAB_SPOILAGE: 'OUT', ADJUSTMENT: 'ADJ', STOCKTAKE: 'ADJ' };
  const SLIP_TITLE = { IN: 'Phiếu nhập kho', OUT: 'Phiếu xuất kho', ADJ: 'Phiếu điều chỉnh kho' };
  const MODE_NAME = { IN: 'Nhập kho', OUT: 'Xuất kho', ADJ: 'Điều chỉnh' };
  function slipGroups() {
    const m = new Map();
    S.ledger.forEach((t) => { if (!m.has(t.slip)) m.set(t.slip, { slip: t.slip, at: t.at, by: t.by, ref: t.ref, note: t.note, type: t.type, mode: MODE_OF[t.type], rows: [] }); m.get(t.slip).rows.push(t); });
    return Array.from(m.values()).map((g) => ({ ...g, rows: g.rows.slice().reverse(), inQ: g.rows.reduce((a, r) => a + (r.delta > 0 ? r.delta : 0), 0), outQ: g.rows.reduce((a, r) => a + (r.delta < 0 ? -r.delta : 0), 0) }));
  }
  // Dữ liệu chung để điền phần "biến thể / dải độ" của một dòng.
  const optData = (p, o) => (o ? { tier: p.tiers ? tierLabel(o) : '', swatch: o.hex ? 'background:' + o.hex : '', color: o.color || '', size: o.size || '', osku: o.sku || '' } : {});
  const optKind = (p, o) => (!o ? 'none' : p.tiers ? 'tier' : 'variant');

  function toast(msg, act) {
    const el = document.createElement('div'); el.className = 'toast'; el.appendChild(document.createTextNode(msg));
    if (act) { const b = document.createElement('button'); b.className = 'toast-act'; b.textContent = act.label; b.onclick = () => { el.remove(); act.fn(); }; el.appendChild(b); }
    $('#toastBox').appendChild(el);
    setTimeout(() => el.remove(), act ? 9000 : 3600);
  }
  function renderPager(key, page, pages, n, per) {
    const box = $(`[data-pager="${key}"]`);
    const from = n ? (page - 1) * per + 1 : 0, to = Math.min(page * per, n);
    const unit = box.dataset.unit || 'mã hàng', note = box.dataset.note || '';
    $('[data-el="info"]', box).textContent = `Hiển thị ${from}–${to} / ${n} ${unit}${note ? ' · ' + note : ''}`;
    const btn = (p, label, dis, active, aria) => {
      const b = first(clone('tpl-page-btn'));
      if (active) { b.classList.add('active'); b.setAttribute('aria-current', 'page'); }
      b.disabled = dis; b.setAttribute('aria-label', aria); b.textContent = label;
      b.onclick = () => { ui[key] = p; rerenderTab(); };
      return b;
    };
    $('.page-btns', box).replaceChildren(btn(page - 1, '‹', page <= 1, false, 'Trang trước'), ...Array.from({ length: pages }, (_, i) => btn(i + 1, String(i + 1), false, page === i + 1, 'Trang ' + (i + 1))), btn(page + 1, '›', page >= pages, false, 'Trang sau'));
  }
  const rerenderTab = () => (ui.tab === 'stock' ? renderStock() : ui.tab === 'ledger' ? renderLedger() : renderSlips());
  const emptyRow = (span, text) => bind(first(clone('tpl-empty-row')), { span, text });

  // ===================== KHUNG =====================
  // Huy hiệu "Kho hàng & Giao dịch" trên sidebar dùng chung = số mã sắp hết/hết của chính màn này.
  function syncShell() {
    const low = S.products.filter((p) => total(p) <= p.min).length;
    const badge = $('.sidebar .nav-item[href*="03-inventory-transactions"] .nav-badge');
    if (badge) { badge.textContent = low; badge.hidden = !low; }
  }
  document.addEventListener('mockup-part', ({ detail: { part } }) => { if (part === 'sidebar') syncShell(); });
  // Đổi vai trò ngay trên màn (demo quyền xem/sửa) thay vì chuyển sang màn mở đầu của vai trò.
  document.addEventListener('mockup-role', (e) => { e.preventDefault(); render(); });

  // ===================== MÀN HÌNH CHÍNH =====================
  function refreshLenses(){
    const db=getShared('lens27-v1',null)||makeCells();
    S.products=S.products.filter(p=>!p.tiers||!p.tiers.length);
    S.ledger=S.ledger.filter(l=>!l.pid.startsWith('lens')&&prod(l.pid));
    lensCatalog.forEach((p,i)=>{
      const tiers=p.tiers.map(([a,b,c,d],t)=>T('tier'+i+'-'+t,a,b,c,d,db.cells.filter(x=>x.i===i&&x.t===t).reduce((sum,x)=>sum+x.qty,0)));
      S.products.push({id:'lens'+i,sku:p.sku,name:p.name,cat:'LENS',unit:'chiếc',cost:[180000,460000,710000][i],min:p.min,tiers})
    });
    S.ledger.unshift(...db.log.map((l,k)=>{
      const c=db.cells[l.id],v=l.parts;
      return {...L('TR-'+(db.log.length-k),v[0],l.at||'2026-12-07 10:30','lens'+c.i,'tier'+c.i+'-'+c.t,l.type||'INBOUND',v[4],v[5],l.ref||'',v[6],l.by||'Kho tròng kính'),power:v[2]}
    }))
  }
  window.addEventListener('pageshow',()=>render());
  window.addEventListener('storage',e=>{if(e.key==='optic-mockup:lens27-v1')render()});
  function render() {
    refreshLenses();
    syncShell();
    const out = S.products.filter((p) => total(p) === 0).length;
    const low = S.products.filter((p) => total(p) > 0 && total(p) <= p.min).length;
    const todayN = S.ledger.filter((t) => t.at.startsWith('2026-12-07')).length;
    const noTier = S.products.filter((p) => kindOf(p) === 'tier-empty').length;
    $('#roleNote').hidden = can();
    const nb = $('#newSlipBtn'); nb.disabled = !can();
    if (can()) nb.removeAttribute('style'); else nb.setAttribute('style', 'opacity:.5;cursor:not-allowed');
    bind($('#storeMain'), {
      kpiCodes: `${S.products.length} mã`,
      kpiCodesSub: `${S.products.filter((p) => kindOf(p) === 'tier').length} tròng có dải độ · ${S.products.filter((p) => kindOf(p) === 'variant').length} gọng có biến thể`,
      kpiLow: `${low} mã`, kpiOut: `${out} mã`, kpiOutSub: noTier ? noTier + ' tròng chưa khai báo dải độ' : 'Tổng tồn = 0',
      kpiToday: String(todayN), kpiTodaySub: `${S.ledger.length} dòng trong sổ`,
      countStock: String(S.products.length), countLedger: String(S.ledger.length), countSlips: String(slipGroups().length)
    });
    $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === ui.tab));
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== ui.tab; });
    rerenderTab();
  }
  // Đồng bộ giá trị các ô lọc tĩnh với trạng thái (dùng sau khi đặt lại hoặc đổi trạng thái từ chỗ khác).
  function syncFilters() {
    $('#qInp').value = ui.q; $('#stSel').value = ui.stock; $('#optOnly').checked = ui.onlyOpt;
    $('#lqInp').value = ui.lq; $('#ltSel').value = ui.ltype; $('#lcSel').value = ui.lcat; $('#lrSel').value = ui.lrange; $('#loOnly').checked = ui.lopt;
    $('#pqInp').value = ui.pq; $('#ptSel').value = ui.ptype;
  }

  // ---------- Tồn kho ----------
  function renderStock() {
    const list = S.products.filter((p) => {
      if (!matchCat(p, ui.cat)) return false;
      if (ui.q && !(p.name + ' ' + p.sku + ' ' + opts(p).map((o) => (o.sku || '') + (o.color || '')).join(' ')).toLowerCase().includes(ui.q.toLowerCase())) return false;
      const t = total(p);
      if (ui.stock === 'LOW' && !(t <= p.min)) return false;
      if (ui.stock === 'OUT' && t !== 0) return false;
      if (ui.onlyOpt && !(p.tiers || p.variants)) return false;
      return true;
    });
    const cost = ROLES[role()].cost;
    const spages = Math.max(1, Math.ceil(list.length / STOCK_PER_PAGE)); ui.spage = Math.min(ui.spage, spages);
    const pageList = list.slice((ui.spage - 1) * STOCK_PER_PAGE, ui.spage * STOCK_PER_PAGE);
    const panel = $('[data-panel="stock"]');
    $('th[data-col="cost"]', panel).hidden = !cost;
    $$('[data-cat]', panel).forEach((b) => b.classList.toggle('active', ui.cat === b.dataset.cat));
    $('#expAll').textContent = ui.open.size ? 'Thu gọn tất cả' : 'Mở rộng tất cả';
    const rows = [];
    pageList.forEach((p) => {
      const k = kindOf(p), o = opts(p), open = ui.open.has(p.id);
      const t = total(p);
      const tr = bind(first(clone('tpl-stock-row')), {
        cls: ui.flash.has(p.id) ? 'flash' : '', pid: p.id, chevCls: 'chev ' + (open ? 'open' : ''), chevLabel: 'Mở rộng ' + p.name, open: String(open),
        sku: p.sku, name: p.name, cat: CATS[p.cat], cost: fmtN(p.cost), total: fmtN(t), unit: p.unit, min: String(p.min),
        tag: k === 'tier' ? `${o.length} dải độ` : k === 'variant' ? `${o.length} biến thể` : 'Chưa khai báo dải độ', tagCls: k === 'tier-empty' ? 'opt-badge warn' : 'opt-badge',
        badge: t === 0 ? 'Hết hàng' : t <= p.min ? 'Sắp hết' : 'Đủ hàng', badgeCls: 'badge ' + (t === 0 ? 'badge-err' : t <= p.min ? 'badge-warn' : 'badge-ok')
      });
      if (!o.length) $('[data-el="chev"]', tr).remove();
      if (k === 'plain') $('[data-el="tag"]', tr).remove();
      if (!cost) $('[data-col="cost"]', tr).remove();
      if (!(can() && k !== 'tier-empty')) $('[data-el="acts"]', tr).replaceChildren();
      if(k==='tier') $('[data-el="acts"]',tr).replaceChildren();
      rows.push(tr);
      if (open) o.forEach((x) => {
        const sub = bind(first(clone('tpl-stock-sub')), Object.assign(optData(p, x), {
          cls: 'sub-row ' + (ui.flash.has(x.id) ? 'flash' : ''), sku: p.tiers ? '' : x.sku, span: String(cost ? 3 : 2), stock: String(x.stock), unit: p.unit,
          pid: p.id, oid: x.id, outDis: x.stock === 0, outStyle: x.stock === 0 ? 'opacity:.45' : false
        }));
        pick(sub, 'data-kind', p.tiers ? 'tier' : 'variant');
        if (x.stock !== 0) $('[data-el="out"]', sub).remove();
        if (!can()) $('[data-el="acts"]', sub).replaceChildren();
        if(p.tiers) $('[data-el="acts"]',sub).replaceChildren();
        rows.push(sub);
      });
    });
    $('#stockRows').replaceChildren(...(rows.length ? rows : [emptyRow('9', 'Không có hàng hoá khớp bộ lọc.')]));
    renderPager('spage', ui.spage, spages, list.length, STOCK_PER_PAGE);
    $$('[data-open]', panel).forEach((b) => b.onclick = () => { const id = b.dataset.open; ui.open.has(id) ? ui.open.delete(id) : ui.open.add(id); renderStock(); });
    $$('[data-slip]', panel).forEach((b) => b.onclick = () => openSlip({ mode: b.dataset.slip, pid: b.dataset.p, oid: b.dataset.o }));
    $('#expAll').onclick = () => { if (ui.open.size) ui.open.clear(); else pageList.filter((p) => opts(p).length).forEach((p) => ui.open.add(p.id)); renderStock(); };
    ui.flash.clear();
  }

  // ---------- Sổ giao dịch ----------
  function renderLedger() {
    const days = { TODAY: 0, '7D': 7, '30D': 30 }[ui.lrange];
    const list = S.ledger.filter((t) => {
      const p = prod(t.pid);
      if (ui.ltype !== 'ALL' && t.type !== ui.ltype) return false;
      if (!matchCat(p, ui.lcat)) return false;
      if (ui.lopt && !t.oid) return false;
      if (ui.lrange !== 'ALL') { const diff = (NOW - new Date(t.at.replace(' ', 'T'))) / 86400000; if (ui.lrange === 'TODAY' ? !t.at.startsWith('2026-12-07') : diff > days) return false; }
      if (ui.lq) { const o = optOf(p, t.oid); const hay = (t.power||"").toLowerCase()+" "+`${p.name} ${p.sku} ${t.ref} ${t.slip} ${t.note} ${optLabel(p, o)}`.toLowerCase(); if (!hay.includes(ui.lq.toLowerCase())) return false; }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE)); ui.lpage = Math.min(ui.lpage, pages);
    const slice = list.slice((ui.lpage - 1) * PER_PAGE, ui.lpage * PER_PAGE);
    const slipCount = (s) => S.ledger.filter((t) => t.slip === s).length;
    const rows = slice.map((t) => {
      const p = prod(t.pid), o = optOf(p, t.oid);
      const tr = bind(first(clone('tpl-ledger-row')), Object.assign(optData(p, o), {tier:t.power||optData(p,o).tier,
        cls: ui.flash.has(t.id) ? 'flash' : '', at: viDate(t.at), slip: t.slip, viewTitle: 'Xem phiếu ' + t.slip, printTitle: 'In phiếu ' + t.slip,
        slipCount: `${slipCount(t.slip)} dòng · lọc`, type: TYPE[t.type][0], typeCls: 'badge ' + TYPE[t.type][1], name: p.name, sku: p.sku,
        delta: sgn(t.delta), deltaCls: 'num delta ' + (t.delta > 0 ? 'pos' : 'neg'), after: String(t.after), ref: t.ref, note: t.note, by: t.by
      }));
      pick(tr, 'data-kind', optKind(p, o));
      $(t.ref ? '[data-el="noref"]' : '[data-el="ref"]', tr).remove();
      return tr;
    });
    $('#ledgerRows').replaceChildren(...(rows.length ? rows : [emptyRow('10', 'Không có giao dịch khớp bộ lọc.')]));
    renderPager('lpage', ui.lpage, pages, list.length, PER_PAGE);
    const panel = $('[data-panel="ledger"]');
    $$('[data-viewslip]', panel).forEach((b) => b.onclick = () => openView(b.dataset.viewslip));
    $$('[data-printslip]', panel).forEach((b) => b.onclick = () => openView(b.dataset.printslip, true));
    $$('[data-slipq]', panel).forEach((b) => b.onclick = () => { ui.lq = b.dataset.slipq; ui.lpage = 1; syncFilters(); renderLedger(); });
    ui.flash.clear();
  }

  // ---------- Phiếu kho ----------
  function renderSlips() {
    const q = ui.pq.trim().toLowerCase();
    const list = slipGroups().filter((g) => (ui.ptype === 'ALL' || g.mode === ui.ptype) && (!q || `${g.slip} ${g.ref} ${g.note} ${g.by}`.toLowerCase().includes(q)));
    const pages = Math.max(1, Math.ceil(list.length / SLIP_PER_PAGE)); ui.ppage = Math.min(ui.ppage, pages);
    const slice = list.slice((ui.ppage - 1) * SLIP_PER_PAGE, ui.ppage * SLIP_PER_PAGE);
    const rows = slice.map((g) => {
      const tr = bind(first(clone('tpl-slip-row')), {
        cls: ui.flash.has(g.slip) ? 'flash' : '', slip: g.slip, at: viDate(g.at), mode: MODE_NAME[g.mode], typeCls: 'badge ' + TYPE[g.type][1], type: TYPE[g.type][0],
        ref: g.ref, rows: String(g.rows.length), in: '+' + g.inQ, out: '−' + g.outQ, by: g.by, note: g.note
      });
      $(g.ref ? '[data-el="noref"]' : '[data-el="ref"]', tr).remove();
      $(g.inQ ? '[data-el="noin"]' : '[data-el="in"]', tr).remove();
      $(g.outQ ? '[data-el="noout"]' : '[data-el="out"]', tr).remove();
      return tr;
    });
    $('#slipRows').replaceChildren(...(rows.length ? rows : [emptyRow('10', 'Không có phiếu khớp bộ lọc.')]));
    renderPager('ppage', ui.ppage, pages, list.length, SLIP_PER_PAGE);
    const panel = $('[data-panel="slips"]');
    $$('[data-viewslip]', panel).forEach((b) => b.onclick = () => openView(b.dataset.viewslip));
    $$('[data-printslip]', panel).forEach((b) => b.onclick = () => openView(b.dataset.printslip, true));
    ui.flash.clear();
  }

  // ---------- Xem / In phiếu ----------
  function openView(slip, hint) {
    const g = slipGroups().find((x) => x.slip === slip); if (!g) return;
    const cost = ROLES[role()].cost;
    const val = g.rows.reduce((a, r) => a + r.delta * prod(r.pid).cost, 0);
    const title = SLIP_TITLE[g.mode];
    const el = bind(first(clone('tpl-view')), {
      eyebrow: 'PHIẾU KHO · ' + g.slip, title, titleUpper: title.toUpperCase(), slip: g.slip, at: viDate(g.at), kind: `${MODE_NAME[g.mode]} · ${TYPE[g.type][0]}`,
      ref: g.ref || '—', by: g.by, rows: String(g.rows.length), note: g.note || '—', in: g.inQ ? '+' + g.inQ : '', out: g.outQ ? '−' + g.outQ : '',
      val: (val >= 0 ? '+' : '−') + fmtVnd(Math.abs(val)), valCls: 'delta ' + (val >= 0 ? 'pos' : 'neg'),
      printed: `Phiếu đã ghi vào sổ giao dịch kho, không sửa hoặc xoá được. Nếu có sai sót, lập phiếu Điều chỉnh mới. In từ hệ thống lúc ${viDate(stamp(NOW)).slice(0, 16)}.`
    });
    if (!hint) $('[data-el="hint"]', el).remove();
    if (!cost) $('[data-el="value"]', el).remove();
    $('[data-el="rows"]', el).replaceChildren(...g.rows.map((r, n) => {
      const p = prod(r.pid), o = optOf(p, r.oid);
      const tr = bind(first(clone('tpl-view-row')), Object.assign(optData(p, o), { tier:r.power||optData(p,o).tier,n: String(n + 1), name: p.name, sku: p.sku, unit: p.unit, delta: sgn(r.delta), deltaCls: 'num delta ' + (r.delta > 0 ? 'pos' : 'neg'), after: String(r.after) }));
      pick(tr, 'data-kind', optKind(p, o));
      return tr;
    }));
    $('#modalRoot').replaceChildren(el);
    ui.view = slip;
    const close = () => { ui.view = null; $('#modalRoot').replaceChildren(); };
    $('#vwClose').onclick = $('#vwClose2').onclick = close;
    $('#vwPrint').onclick = $('#vwPrint2').onclick = () => window.print();
    $('#vwLedger').onclick = () => { close(); Object.assign(ui, { tab: 'ledger', lq: slip, ltype: 'ALL', lcat: 'ALL', lrange: 'ALL', lopt: false, lpage: 1 }); syncFilters(); render(); };
    $('#viewBackdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'viewBackdrop') close(); });
  }

  // ===================== PHIẾU KHO =====================
  const MODE_META = {
    IN: { name: 'Nhập kho', reasons: [['INBOUND', 'Nhập hàng từ nhà cung cấp (NCC)'], ['RETURN_IN', 'Khách trả hàng nhập lại kho']], ref: 'Số chứng từ / PO nhà cung cấp', refPh: 'VD: PO-ESS-1207', refHint: 'Nên nhập để đối chiếu hoá đơn NCC.', noteReq: false },
    OUT: { name: 'Xuất kho', reasons: [['LAB_CONSUME', 'Xuất gọng cho phiếu Lab'], ['LAB_SPOILAGE', 'Hao hụt, mài hỏng, vỡ'], ['ADJUSTMENT', 'Xuất khác (tặng, trả NCC…)']], ref: 'Mã phiếu Lab / chứng từ', refPh: 'VD: JOB-2612-005', refHint: 'Xuất cho Lab: nhập mã phiếu JOB để truy vết.', noteReq: false },
    ADJ: { name: 'Điều chỉnh', reasons: [['ADJUSTMENT', 'Điều chỉnh tăng / giảm trực tiếp'], ['STOCKTAKE', 'Kiểm kê: nhập số đếm thực tế']], ref: 'Số chứng từ / biên bản kiểm kê', refPh: 'VD: KK-2612', refHint: 'Không bắt buộc.', noteReq: true }
  };
  let lid = 0;
  const newLine = (pid, oid) => ({ id: ++lid, pid: pid || '', oid: oid || '', qty: '', sign: 1 });

  function openSlip(pre) {
    pre = pre || {};
    const mode = pre.mode || 'IN';
    draft = { mode, reason: MODE_META[mode].reasons[0][0], ref: '', note: '', lines: [], picker: null, showErr: false, step: 'edit', ack: false };
    const l = newLine(pre.pid, pre.oid); draft.lines.push(l);
    if (!pre.pid) draft.picker = { lid: l.id, step: 'product', q: '', cat: 'ALL' };
    else if (!pre.oid && opts(prod(pre.pid)).length) draft.picker = { lid: l.id, step: 'option', q: '' };
    renderSlip();
  }
  const isCount = () => draft.mode === 'ADJ' && draft.reason === 'STOCKTAKE';
  const lineBy = (id) => draft.lines.find((l) => l.id === id);

  function info(l) {
    if (!l.pid) return { st: 'empty' };
    const p = prod(l.pid), k = kindOf(p);
    if (k === 'tier-empty') return { st: 'setup', p };
    if ((k === 'tier' || k === 'variant') && !l.oid) return { st: 'pick', p, k };
    const cur = balOf(p, l.oid);
    const raw = String(l.qty).trim();
    if (raw === '') return { st: 'qty', p, cur };
    const q = Number(raw);
    if (!Number.isInteger(q) || q < 0 || (q === 0 && !isCount())) return { st: 'qtybad', p, cur };
    const delta = isCount() ? q - cur : draft.mode === 'IN' ? q : draft.mode === 'OUT' ? -q : l.sign * q;
    const after = cur + delta;
    if (draft.lines.some((x) => x.id !== l.id && x.pid === l.pid && (x.oid || '') === (l.oid || ''))) return { st: 'dup', p, cur };
    if (after < 0) return { st: 'over', p, cur, q, delta, after };
    if (delta === 0) return { st: 'zero', p, cur };
    return { st: 'ok', p, cur, q, delta, after };
  }
  // Trả về các nút thông báo cho một dòng (rỗng nếu không có gì để báo).
  function lineMsg(l, i) {
    const u = i.p ? i.p.unit : '';
    const msg = (kind, data) => { const f = clone('tpl-line-msg'); pick(f, 'data-msg-kind', kind); bind(f, data || {}); return Array.from(f.children); };
    switch (i.st) {
      case 'pick': return msg(i.k === 'tier' ? 'pick-tier' : 'pick-variant');
      case 'setup': return msg('setup');
      case 'qty': if (i.cur === 0 && (draft.mode === 'OUT' || (draft.mode === 'ADJ' && !isCount() && l.sign === -1))) return msg('empty-stock', { zero: `hết hàng (0 ${u})` });
        return draft.showErr ? msg('qty', { text: `Nhập số lượng ${isCount() ? 'đếm được' : ''} (số nguyên).` }) : [];
      case 'qtybad': return msg('qtybad', { text: `Số lượng phải là số nguyên ${isCount() ? 'từ 0' : 'lớn hơn 0'}.` });
      case 'dup': return msg('dup');
      case 'over': {
        const nodes = msg('over', { left: `${i.cur} ${u}`, cannot: `không thể ${draft.mode === 'OUT' ? 'xuất' : 'giảm'} ${i.q}.`, id: String(l.id), fix: `Xuất tối đa ${i.cur} ${u}` });
        return i.cur > 0 ? nodes : nodes.filter((n) => !n.matches('[data-el="fixmax"]'));
      }
      case 'zero': return msg('zero');
      case 'ok': return i.after === 0 ? msg('ok-empty') : [];
      default: return [];
    }
  }
  const isBad = (i) => ['setup', 'qtybad', 'dup', 'over', 'zero'].includes(i.st) || (draft.showErr && ['empty', 'pick', 'qty'].includes(i.st));

  function renderSlip() {
    const M = MODE_META[draft.mode];
    if (draft.step === 'confirm') { renderConfirm(); return; }
    const el = bind(first(clone('tpl-slip')), {
      refLabel: M.ref, refPh: M.refPh, refHint: M.refHint,
      notePh: draft.mode === 'ADJ' ? 'VD: Kiểm kê cuối tháng — đếm thiếu 1 chiếc do mài hỏng chưa ghi' : 'VD: Nhập lô hàng tháng 12 từ NPP miền Bắc'
    });
    $$('[data-mode]', el).forEach((b) => b.classList.toggle('active', b.dataset.mode === draft.mode));
    const sel = $('#reasonSel', el);
    M.reasons.forEach((r) => sel.add(new Option(r[1], r[0], false, draft.reason === r[0])));
    $(M.noteReq ? '[data-el="noteOpt"]' : '[data-el="noteReq"]', el).remove();
    pick(el, 'data-guide', draft.mode);
    $('#refInp', el).value = draft.ref; $('#noteInp', el).value = draft.note;
    $('#modalRoot').replaceChildren(el);
    $('#slipClose').onclick = $('#slipCancel').onclick = closeSlip;
    $('#slipBackdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'slipBackdrop' && !draft.lines.some((l) => l.pid)) closeSlip(); });
    $$('[data-mode]', el).forEach((b) => b.onclick = () => { draft.mode = b.dataset.mode; draft.reason = MODE_META[draft.mode].reasons[0][0]; draft.lines.forEach((l) => { l.qty = ''; l.sign = 1; }); draft.showErr = false; renderSlip(); });
    sel.onchange = (e) => { draft.reason = e.target.value; draft.lines.forEach((l) => { l.qty = ''; }); renderSlip(); };
    $('#refInp').oninput = (e) => draft.ref = e.target.value;
    $('#noteInp').oninput = (e) => { draft.note = e.target.value; refreshIssues(); };
    $('#slipReview').onclick = reviewSlip;
    renderLines();
  }
  function closeSlip() {
    if (draft && draft.lines.some((l) => l.pid && (l.oid || l.qty)) && !confirm('Hủy phiếu đang nhập? Các dòng đã nhập sẽ mất.')) return;
    draft = null; $('#modalRoot').replaceChildren();
  }

  function renderLines() {
    const qLabel = isCount() ? 'Số đếm thực tế' : draft.mode === 'ADJ' ? 'Tăng / giảm' : 'Số lượng';
    const nodes = [bind(first(clone('tpl-lines-head')), { qLabel })];
    draft.lines.forEach((l, idx) => {
      const p = l.pid ? prod(l.pid) : null, k = p ? kindOf(p) : null, o = p && l.oid ? optOf(p, l.oid) : null;
      const i = info(l);
      const id = String(l.id);
      const ln = bind(first(clone('tpl-line')), Object.assign(o ? optData(p, o) : {}, {
        id, n: String(idx + 1), lnCls: 'ln ' + (isBad(i) ? 'bad' : ''),
        prodCls: 'pick-btn ' + (!p && draft.showErr ? 'need' : ''), prodTid: `slip.line.${idx}.product`, name: p ? p.name : '', sku: p ? p.sku : '',
        optCls: 'pick-btn ' + (!o ? 'need' : ''), optTid: `slip.line.${idx}.option`, choose: k === 'tier' ? 'Chọn dải độ SPH / CYL…' : 'Chọn màu / size…',
        cur: String(i.cur), unit: p ? p.unit : '',
        plusCls: 'plus ' + (l.sign === 1 ? 'active' : ''), minusCls: 'minus ' + (l.sign === -1 ? 'active' : ''),
        qtyCls: 'input ' + (isBad(i) && ['qtybad', 'over', 'zero'].includes(i.st) ? 'bad' : ''), qtyLabel: 'Số lượng dòng ' + (idx + 1),
        qtyDis: !p || i.st === 'pick' || i.st === 'setup', qtyTid: `slip.line.${idx}.qty`,
        delLabel: 'Xoá dòng ' + (idx + 1), delDis: draft.lines.length === 1 && !l.pid, delStyle: draft.lines.length === 1 && !l.pid ? 'opacity:.4' : false
      }));
      pick($('.ln-row > div:nth-of-type(1)', ln), 'data-kind', p ? 'prod' : 'noprod');
      pick($('[data-el="opt"]', ln), 'data-opt', !p ? 'none' : k === 'variant' || k === 'tier' ? 'pick' : k);
      const optBtn = $('[data-opt="pick"]', ln);
      if (optBtn) pick(optBtn, 'data-kind', !o ? 'choose' : p.tiers ? 'tier' : 'variant');
      $(['empty', 'pick', 'setup'].includes(i.st) ? '[data-el="cur"]' : '[data-el="nocur"]', ln).remove();
      if (!(draft.mode === 'ADJ' && !isCount())) $('[data-el="sign"]', ln).remove();
      $(`[data-qty="${id}"]`, ln).value = l.qty;
      if (draft.picker && draft.picker.lid === l.id) ln.appendChild(pickerEl(l));
      nodes.push(ln);
    });
    nodes.push(first(clone('tpl-lines-foot')));
    $('#linesBox').replaceChildren(...nodes);
    bindLines();
    refreshComputed();
  }

  function bindLines() {
    const box = $('#linesBox');
    $$('[data-pickprod]', box).forEach((b) => b.onclick = () => { draft.picker = { lid: Number(b.dataset.pickprod), step: 'product', q: '', cat: 'ALL' }; renderLines(); setTimeout(() => $('#pkQ') && $('#pkQ').focus(), 0); });
    $$('[data-pickopt]', box).forEach((b) => b.onclick = () => { draft.picker = { lid: Number(b.dataset.pickopt), step: 'option', q: '' }; renderLines(); });
    $$('[data-del]', box).forEach((b) => b.onclick = () => { const id = Number(b.dataset.del); draft.lines = draft.lines.filter((l) => l.id !== id); if (!draft.lines.length) draft.lines.push(newLine()); if (draft.picker && draft.picker.lid === id) draft.picker = null; renderLines(); });
    $$('[data-sign]', box).forEach((b) => b.onclick = () => { lineBy(Number(b.dataset.sign)).sign = Number(b.dataset.v); renderLines(); });
    $$('[data-qty]', box).forEach((inp) => { inp.oninput = () => { lineBy(Number(inp.dataset.qty)).qty = inp.value; refreshComputed(true); }; inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#addLine').click(); } }; });
    $('#addLine').onclick = () => {
      const l = newLine(); draft.lines.push(l); draft.picker = { lid: l.id, step: 'product', q: '', cat: 'ALL' }; renderLines();
      setTimeout(() => $('#pkQ') && $('#pkQ').focus(), 0);
    };
    bindPicker();
  }

  // Cập nhật phần tính toán mà không dựng lại ô nhập (giữ nguyên con trỏ)
  function refreshComputed() {
    draft.lines.forEach((l) => {
      const i = info(l), p = i.p;
      const ln = $(`[data-ln="${l.id}"]`); if (!ln) return;
      const after = $(`[data-after="${l.id}"]`);
      if (i.st === 'ok') { const cls = 'delta ' + (i.delta >= 0 ? 'pos' : 'neg'); after.replaceChildren(bind(clone('tpl-after-ok'), { cls, after: String(i.after), unit: p.unit, delta: sgn(i.delta) })); }
      else if (i.st === 'over') after.replaceChildren(bind(clone('tpl-after-over'), { after: String(i.after) }));
      else after.replaceChildren(clone('tpl-dash'));
      $(`[data-msg="${l.id}"]`).replaceChildren(...lineMsg(l, i));
      ln.classList.toggle('bad', isBad(i));
      const q = $(`[data-qty="${l.id}"]`); if (q) q.classList.toggle('bad', ['qtybad', 'over', 'zero'].includes(i.st));
      $$('[data-fixmax]', ln).forEach((b) => b.onclick = () => { l.qty = String(balOf(prod(l.pid), l.oid)); renderLines(); });
    });
    refreshIssues();
  }
  function problems() {
    const out = [];
    draft.lines.forEach((l, idx) => { const i = info(l); if (['empty', 'pick', 'qty', 'qtybad', 'dup', 'over', 'zero', 'setup'].includes(i.st)) out.push({ idx, id: l.id, st: i.st, p: i.p }); });
    if (MODE_META[draft.mode].noteReq && !draft.note.trim()) out.push({ idx: -1, st: 'note' });
    if (draft.reason === 'LAB_SPOILAGE' && !draft.note.trim()) out.push({ idx: -1, st: 'note2' });
    return out;
  }
  const PMSG = { empty: 'chưa chọn hàng hoá', pick: 'chưa chọn biến thể', qty: 'chưa nhập số lượng', qtybad: 'số lượng không hợp lệ', dup: 'trùng biến thể với dòng khác', over: 'vượt tồn hiện tại', zero: 'không có chênh lệch', setup: 'tròng chưa có dải độ' };
  function refreshIssues() {
    const ps = problems(), okLines = draft.lines.filter((l) => info(l).st === 'ok');
    const sum = okLines.reduce((a, l) => { const i = info(l); a.in += i.delta > 0 ? i.delta : 0; a.out += i.delta < 0 ? -i.delta : 0; return a; }, { in: 0, out: 0 });
    const summary = bind(clone('tpl-slip-summary'), { lines: `${draft.lines.length} dòng`, valid: ` · hợp lệ ${okLines.length}`, in: '+' + sum.in, out: '−' + sum.out });
    if (!sum.in) $('[data-el="in"]', summary).remove();
    if (!sum.out) $('[data-el="out"]', summary).remove();
    $('#slipSummary').replaceChildren(summary);
    const box = $('#issueBox');
    if (!draft.showErr || !ps.length) { box.replaceChildren(); return; }
    const g = bind(first(clone('tpl-issues')), { title: `Chưa ghi được — cần sửa ${ps.length} mục:` });
    $('ul', g).replaceChildren(...ps.map((x) => {
      const f = clone('tpl-issue');
      if (x.st === 'note' || x.st === 'note2') pick(f, 'data-issue', x.st);
      else { pick(f, 'data-issue', 'line'); bind(f, { text: `Dòng ${x.idx + 1}: ${PMSG[x.st]}${x.p ? ' — ' + x.p.name : ''}` }); }
      return f.firstElementChild;
    }));
    box.replaceChildren(g);
  }
  function reviewSlip() {
    // bỏ các dòng trống hoàn toàn (không chọn gì) nếu còn dòng khác
    if (draft.lines.length > 1) draft.lines = draft.lines.filter((l) => l.pid || l.qty);
    if (!draft.lines.length) draft.lines.push(newLine());
    draft.showErr = true; draft.picker = null;
    const ps = problems();
    if (ps.length) { renderLines(); const firstBad = ps.find((x) => x.id); if (firstBad) { const el = $(`[data-ln="${firstBad.id}"]`); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else if (ps[0].st.startsWith('note')) { $('#noteInp').focus(); } return; }
    draft.step = 'confirm'; draft.ack = false; renderConfirm();
  }

  // ---------- Bộ chọn ----------
  function pickerEl(l) {
    const pk = draft.picker;
    if (pk.step === 'product') {
      const list = S.products.filter((p) => p.cat !== 'LENS' && !p.tiers && matchCat(p, pk.cat) && (!pk.q || (p.name + ' ' + p.sku).toLowerCase().includes(pk.q.toLowerCase())));
      const el = bind(first(clone('tpl-picker-product')), { title: `Chọn hàng hoá cho dòng ${draft.lines.indexOf(l) + 1}` });
      $('#pkQ', el).value = pk.q;
      $$('[data-pkcat]', el).forEach((b) => b.classList.toggle('active', pk.cat === b.dataset.pkcat));
      $('#pkList', el).replaceChildren(...(list.length ? list.map((p) => {
        const k = kindOf(p);
        const it = bind(first(clone('tpl-picker-item')), { pid: p.id, name: p.name, sk: `${p.sku} · ${CATS[p.cat]}`, total: `${total(p)} ${p.unit}`,
          tag: k === 'tier' ? `${opts(p).length} dải độ` : k === 'variant' ? `${opts(p).length} biến thể` : 'chưa có dải độ', tagCls: k === 'tier-empty' ? 'opt-badge warn' : 'opt-badge' });
        if (k === 'plain') $('[data-el="tag"]', it).remove();
        return it;
      }) : [first(clone('tpl-picker-none'))]));
      return el;
    }
    const p = prod(l.pid), k = kindOf(p);
    const used = new Set(draft.lines.filter((x) => x.id !== l.id && x.pid === l.pid).map((x) => x.oid));
    const el = bind(first(clone('tpl-picker-option')), { title: k === 'tier' ? 'Chọn dải độ' : 'Chọn biến thể (màu / size)', name: p.name });
    pick(el, 'data-kind', k === 'tier' ? 'tier' : 'variant');
    if (k === 'tier') { $('#fSph', el).value = pk.sph || ''; $('#fCyl', el).value = pk.cyl || ''; }
    $('.opt-grid', el).replaceChildren(...opts(p).map((o) => {
      const dis = used.has(o.id);
      const card = bind(first(clone('tpl-opt-card')), { oid: o.id, dis, sph: p.tiers ? `SPH ${dio(o.sphFrom)} → ${dio(o.sphTo)}` : '', swatch: o.hex ? 'background:' + o.hex : '', color: o.color || '',
        stk: `${o.stock} ${p.unit}`, stkStyle: `color:${o.stock === 0 ? 'var(--err-text)' : 'inherit'}`, r2: p.tiers ? `CYL ${dio(o.cylFrom)} → ${dio(o.cylTo)}` : `${o.size} · ${o.sku}` });
      pick(card, 'data-kind', p.tiers ? 'tier' : 'variant');
      if (!dis) $('[data-el="used"]', card).remove();
      if (dis || o.stock !== 0) $('[data-el="out"]', card).remove();
      return card;
    }));
    return el;
  }
  function tierHit(p, sph, cyl) {
    return p.tiers.find((t) => sph <= Math.max(t.sphFrom, t.sphTo) + 1e-9 && sph >= Math.min(t.sphFrom, t.sphTo) - 1e-9 && cyl <= Math.max(t.cylFrom, t.cylTo) + 1e-9 && cyl >= Math.min(t.cylFrom, t.cylTo) - 1e-9);
  }
  function bindPicker() {
    const pk = draft.picker; if (!pk) return;
    const root = $('#linesBox');
    const l = lineBy(pk.lid);
    $$('[data-pkclose]', root).forEach((b) => b.onclick = () => { draft.picker = null; renderLines(); });
    $$('[data-pkback]', root).forEach((b) => b.onclick = () => { draft.picker = { lid: pk.lid, step: 'product', q: '', cat: 'ALL' }; renderLines(); });
    $$('[data-pkcat]', root).forEach((b) => b.onclick = () => { pk.cat = b.dataset.pkcat; renderLines(); });
    const q = $('#pkQ'); if (q) q.oninput = () => { pk.q = q.value; const pos = q.selectionStart; renderLines(); const n = $('#pkQ'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-pkprod]', root).forEach((b) => b.onclick = () => {
      const p = prod(b.dataset.pkprod);
      l.pid = p.id; l.oid = ''; l.qty = '';
      if (opts(p).length) draft.picker = { lid: l.id, step: 'option', q: '' }; else draft.picker = null;
      renderLines(); if (!draft.picker) { const qi = $(`[data-qty="${l.id}"]`); qi && !qi.disabled && qi.focus(); }
    });
    $$('[data-pkopt]', root).forEach((b) => b.onclick = () => { l.oid = b.dataset.pkopt; l.qty = ''; draft.picker = null; renderLines(); const qi = $(`[data-qty="${l.id}"]`); qi && qi.focus(); });
    const fs = $('#fSph'), fc = $('#fCyl');
    if (fs) {
      const run = () => {
        pk.sph = fs.value; pk.cyl = fc.value;
        $$('.opt-card', root).forEach((c) => c.classList.remove('hit'));
        const res = $('#fRes'); const p = prod(l.pid);
        const show = (kind, data) => { const f = clone('tpl-finder-res'); pick(f, 'data-res', kind); bind(f, data || {}); res.replaceChildren(f); };
        const s = parseFloat(fs.value.replace(',', '.')); const c0 = fc.value.trim() === '' ? 0 : parseFloat(fc.value.replace(',', '.'));
        if (fs.value.trim() === '' || isNaN(s)) { show('empty'); return; }
        if (s > 0 || c0 > 0) { show('sign'); return; }
        const t = tierHit(p, s, c0);
        if (!t) show('miss', { miss: `Không có dải nào chứa SPH ${dio(s)} / CYL ${dio(c0)} — sản phẩm này chưa phủ độ này.` });
        else { const card = $(`[data-pkopt="${t.id}"]`, root); card && card.classList.add('hit'); show('hit', { hit: `${tierLabel(t)} (tồn ${t.stock} chiếc)` }); }
      };
      fs.oninput = fc.oninput = run; run();
    }
  }

  // ---------- Xác nhận & ghi sổ ----------
  function renderConfirm() {
    const M = MODE_META[draft.mode];
    const rows = draft.lines.map((l) => ({ l, i: info(l) }));
    const sumIn = rows.reduce((a, r) => a + (r.i.delta > 0 ? r.i.delta : 0), 0), sumOut = rows.reduce((a, r) => a + (r.i.delta < 0 ? -r.i.delta : 0), 0);
    const val = rows.reduce((a, r) => a + r.i.delta * r.i.p.cost, 0);
    const cost = ROLES[role()].cost;
    const needAck = draft.mode === 'ADJ' && sumOut > 0;
    const reasonName = M.reasons.find((r) => r[0] === draft.reason)[1];
    const el = bind(first(clone('tpl-confirm')), {
      title: `Xem lại phiếu ${M.name.toLowerCase()}`, kind: `${M.name} · ${reasonName}`, ref: draft.ref || '—', in: '+' + sumIn, out: '−' + sumOut,
      lastK: cost ? 'Giá trị theo giá vốn' : 'Số dòng', val: (val >= 0 ? '+' : '−') + fmtVnd(Math.abs(val)), valCls: 'delta ' + (val >= 0 ? 'pos' : 'neg'), count: String(rows.length),
      note: draft.note, ack: `Tôi đã kiểm đếm thực tế và đồng ý giảm tồn ${sumOut} đơn vị`,
      rowsBy: `${rows.length} dòng · ghi bởi `, who: ROLES[role()].who, when: ` lúc ${viDate(stamp(NOW)).slice(0, 16)}`
    });
    if (!sumIn) $('[data-el="in"]', el).remove();
    if (!sumOut) $('[data-el="out"]', el).remove();
    $(cost ? '[data-el="count"]' : '[data-el="val"]', el).remove();
    if (!draft.note) $('[data-el="note"]', el).remove();
    if (!needAck) $('[data-el="ack"]', el).remove(); else $('#ackChk', el).checked = draft.ack;
    $('[data-el="rows"]', el).replaceChildren(...rows.map((r, n) => {
      const o = r.l.oid ? optOf(r.i.p, r.l.oid) : null;
      const tr = bind(first(clone('tpl-confirm-row')), Object.assign(optData(r.i.p, o), { n: String(n + 1), name: r.i.p.name, sku: r.i.p.sku, cur: String(r.i.cur),
        delta: sgn(r.i.delta), deltaCls: 'num delta ' + (r.i.delta >= 0 ? 'pos' : 'neg'), unit: r.i.p.unit, after: String(r.i.after) }));
      pick(tr, 'data-kind', optKind(r.i.p, o));
      if (r.i.after !== 0) $('[data-el="empty"]', tr).remove();
      return tr;
    }));
    const ok = $('#cfOk', el);
    if (needAck && !draft.ack) { ok.disabled = true; ok.setAttribute('style', 'opacity:.5;cursor:not-allowed'); }
    $('#modalRoot').replaceChildren(el);
    $('#cfClose').onclick = closeSlip;
    $('#cfBack').onclick = () => { draft.step = 'edit'; draft.showErr = false; renderSlip(); };
    const ack = $('#ackChk'); if (ack) ack.onchange = () => { draft.ack = ack.checked; renderConfirm(); };
    ok.onclick = commit;
  }
  function commit() {
    const slip = 'PK-2612-' + String(S.slipSeq++).padStart(3, '0');
    const at = stamp(NOW); const rows = draft.lines.map((l) => ({ l, i: info(l) }));
    const newTx = [];
    rows.forEach((r) => {
      const p = r.i.p; if (r.l.oid) optOf(p, r.l.oid).stock = r.i.after; else p.stock = r.i.after;
      const type = draft.reason;
      const t = { id: 'GD-' + String(S.txSeq++).padStart(3, '0'), slip, at, pid: p.id, oid: r.l.oid || null, type, delta: r.i.delta, after: r.i.after, ref: draft.ref.trim(), note: draft.note.trim() || MODE_META[draft.mode].reasons.find((x) => x[0] === draft.reason)[1], by: ROLES[role()].who };
      S.ledger.unshift(t); newTx.push(t); ui.flash.add(t.id); ui.flash.add(p.id); if (r.l.oid) ui.flash.add(r.l.oid); ui.open.add(p.id);
    });
    save(); draft = null; $('#modalRoot').replaceChildren();
    Object.assign(ui, { tab: 'ledger', lq: slip, ltype: 'ALL', lcat: 'ALL', lrange: 'ALL', lopt: false, lpage: 1 });
    syncFilters(); render(); toast(`Đã ghi sổ phiếu ${slip}: ${newTx.length} dòng · tồn kho đã cập nhật.`, { label: 'Xem / In phiếu', fn: () => openView(slip, true) });
  }

  // ===================== SỰ KIỆN (gắn một lần lên HTML tĩnh) =====================
  $$('[data-tab]').forEach((b) => b.onclick = () => { ui.tab = b.dataset.tab; render(); });
  $('#newSlipBtn').onclick = () => openSlip();
  $('#qInp').oninput = (e) => { ui.q = e.target.value; ui.spage = 1; renderStock(); };
  $$('[data-cat]').forEach((b) => b.onclick = () => { ui.cat = b.dataset.cat; ui.spage = 1; renderStock(); });
  $('#stSel').onchange = (e) => { ui.stock = e.target.value; ui.spage = 1; renderStock(); };
  $('#optOnly').onchange = (e) => { ui.onlyOpt = e.target.checked; ui.spage = 1; renderStock(); };
  $('#lqInp').oninput = (e) => { ui.lq = e.target.value; ui.lpage = 1; renderLedger(); };
  $('#ltSel').onchange = (e) => { ui.ltype = e.target.value; ui.lpage = 1; renderLedger(); };
  $('#lcSel').onchange = (e) => { ui.lcat = e.target.value; ui.lpage = 1; renderLedger(); };
  $('#lrSel').onchange = (e) => { ui.lrange = e.target.value; ui.lpage = 1; renderLedger(); };
  $('#loOnly').onchange = (e) => { ui.lopt = e.target.checked; ui.lpage = 1; renderLedger(); };
  $('#pqInp').oninput = (e) => { ui.pq = e.target.value; ui.ppage = 1; renderSlips(); };
  $('#ptSel').onchange = (e) => { ui.ptype = e.target.value; ui.ppage = 1; renderSlips(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.view) { ui.view = null; $('#modalRoot').replaceChildren(); return; } if (e.key === 'Escape' && draft) { if (draft.picker) { draft.picker = null; draft.step === 'edit' && renderLines(); } else closeSlip(); } });
  $('#resetDemoBtn').onclick = () => {
    S = fresh(); save(); Object.assign(ui, UI0); ui.open.clear(); ui.view = null; draft = null; $('#modalRoot').replaceChildren();
    // Đặt lại cả trạng thái khung dùng chung mà bản cũ lưu trong màn: vai trò và sidebar thu gọn.
    saveShared('sidebar-collapsed', false); $('.app-layout').classList.remove('sidebar-collapsed');
    const roleSel = $('[data-testid="role-switcher"]');
    if (roleSel && roleSel.value !== 'OWNER_ADMIN') { roleSel.value = 'OWNER_ADMIN'; roleSel.dispatchEvent(new Event('change')); }
    else saveShared('role', 'OWNER_ADMIN');
    syncFilters(); render(); toast('Đã khôi phục dữ liệu mẫu.');
  };
  $('#pubBtn').onclick = () => toast('Ngoài phạm vi bản nháp này — chỉ thiết kế màn hình Kho hàng.');
  syncFilters();
  render();
  const slipId=new URLSearchParams(location.search).get('slip');
  if(slipId)openView(slipId,false);
})();
