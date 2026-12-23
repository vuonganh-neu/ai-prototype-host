// Màn 04 — Sản xuất Lab & QC. Cấu trúc ở index.html (khung tĩnh + <template>); dữ liệu mẫu ở data.js.
// app.js chỉ giữ trạng thái, nhân bản template, điền dữ liệu và gắn sự kiện.
// Sidebar, header, footer, thanh menu mockup: part dùng chung trong ../00-layout.

// Shim lưu trạng thái cục bộ (thay engine kịch bản của bản MVP; version này không có guided-demo)
window.MK = (function () {
  const NS = 'optic-shop:04-lab-production-qc:v3-lens-rework:';
  let resetCb = null;
  return {
    store: { get: (k, d) => { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} } },
    onReset: (cb) => { resetCb = cb; },
    reset: () => { try { Object.keys(localStorage).filter((k) => k.startsWith(NS)).forEach((k) => localStorage.removeItem(k)); } catch (e) {} if (resetCb) resetCb(); }
  };
})();

(function () {
  const { clone, bind } = Mockup;
  const $ = (id) => document.getElementById(id);
  const all = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ==================== HẰNG SỐ (theo hợp đồng LabStage) ====================
  // CONFIRMED → PREP → PRE_INSPECT → CUT_MOUNT → QC → READY → HANDED_OVER (+ CANCELLED)
  const STAGE_BADGE = { CONFIRMED: 'badge-neutral', PREP: 'badge-info', PRE_INSPECT: 'badge-info', CUT_MOUNT: 'badge-warn', QC: 'badge-teal', READY: 'badge-ok', CANCELLED: 'badge-err', HANDED_OVER: 'badge-ok' };
  const LAB_STAGES = ['CONFIRMED', 'PREP', 'PRE_INSPECT', 'CUT_MOUNT', 'QC', 'READY'];
  const LAB_STAGE_SHORT = { CONFIRMED: 'Chờ chuẩn bị', PREP: 'Chuẩn bị phôi', PRE_INSPECT: 'Kiểm phôi', CUT_MOUNT: 'Cắt mài & Lắp', QC: 'Kiểm tra QC', READY: 'Sẵn sàng giao' };
  const stageLabel = (st) => LAB_STAGE_SHORT[st] || (st === 'HANDED_OVER' ? 'Đã bàn giao' : st === 'CANCELLED' ? 'Đã huỷ' : st);
  const LAB_STAGE_HINT = {
    CONFIRMED: 'Đơn đã xác nhận, chờ KTV nhận việc',
    PREP: 'Xuất phôi tròng, chuẩn bị gọng',
    PRE_INSPECT: 'Đo lại số độ trên phôi trước khi cắt',
    CUT_MOUNT: 'Cắt mài theo mẫu gọng và lắp tròng',
    QC: 'Kiểm 4 tiêu chí trước khi giao',
    READY: 'Đạt QC 4/4, chờ khách đến lấy'
  };
  const QC_ITEMS = [
    { key: 'pdMatch', label: 'Đúng tâm PD và chiều cao lắp' },
    { key: 'powerMatch', label: 'Đúng số độ trên máy đo tròng (Lensometer)' },
    { key: 'noScratch', label: 'Không trầy xước, bong lớp váng phủ' },
    { key: 'frameAligned', label: 'Cân chỉnh gọng, siết ốc đều hai bên' }
  ];
  const BACK_REASONS = [
    { id: 'PD', label: 'Lệch tâm PD / lệch trục', spoil: false },
    { id: 'SCRATCH', label: 'Trầy xước hoặc bong lớp váng phủ', spoil: false },
    { id: 'FRAME', label: 'Gọng chưa cân chỉnh / lắp lỏng', spoil: false },
    { id: 'BROKEN', label: 'Mài hỏng phôi, cần cắt lại phôi mới', spoil: true },
    { id: 'FRAME_BROKEN', label: 'Gãy, hỏng gọng', spoil: true },
    { id: 'WRONG_INPUT', label: 'Nhập nhầm công đoạn trước đó', spoil: false }
  ];
  const ROLE_LABEL = { OWNER_ADMIN: 'Chủ cửa hàng', LAB_TECHNICIAN: 'KTV Gia công', OPTOMETRIST: 'KTV Khúc xạ', SALES_CASHIER: 'Thu ngân' };
  const DEMO_NOW = new Date('2026-11-19T15:00:00');

  // ==================== TRẠNG THÁI ====================
  let state = MK.store.get('state', null) || window.OPTIC_V3_SEED();
  const initialUi = () => ({ labSearch: '', labTech: 'ALL', labView: 'kanban', labStatus: 'ALL', labSort: 'due', labOverdue: false, labDoneRange: 'ALL', labTab: 'active' });
  let ui = initialUi();
  const saveState = () => MK.store.set('state', state);
  const sharedRole = () => { try { return JSON.parse(localStorage.getItem('optic-mockup:role')); } catch (e) { return null; } };
  state.role = sharedRole() || state.role;

  const nowStr = () => { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const getCustomer = (id) => state.customers.find((c) => c.id === id);
  const getProduct = (id) => state.products.find((p) => p.id === id);
  const findJob = (id) => state.productionJobs.find((j) => j.id === id);
  const parseDue = (s) => { const d = new Date(String(s || '').replace(' ', 'T')); return isNaN(d) ? null : d; };
  const fmtDue = (s) => { const d = parseDue(s); if (!d) return s || '—'; const p = (x) => String(x).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}`; };
  const isActiveJob = (j) => LAB_STAGES.includes(j.stage);
  const isOverdue = (j) => { const d = parseDue(j.dueDate); return isActiveJob(j) && d && d < DEMO_NOW; };
  const qcCount = (j) => QC_ITEMS.filter((q) => j.qcChecklist && j.qcChecklist[q.key]).length;
  const qcAll = (j) => qcCount(j) === 4;
  const techOf = (j) => (j.technician && j.technician !== 'Chưa phân công') ? j.technician : '';
  const dragState = { id: null };

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
  function pushZalo(c, event, message) {
    const linked = c.zaloLinked && c.zaloConsent;
    state.zaloOutbox.unshift({ id: 'ZLO-' + String(state.zaloOutbox.length + 1).padStart(3, '0'), time: nowStr(), customerName: c.name, phone: c.phone, event, status: linked ? 'DELIVERED' : 'FAILED_NO_LINK', message: linked ? message : `${message} (Khách chưa liên kết Zalo OA)` });
  }
  function logInventory(productId, type, qty, ref, note) {
    const p = getProduct(productId);
    if (p && p.trackStock) p.stock = Math.max(0, (p.stock || 0) + qty);
    state.inventoryTransactions.unshift({ id: 'INV-' + String(state.inventoryTransactions.length + 1).padStart(3, '0'), date: nowStr(), productId, type, qty, ref, note });
  }

  // ==================== DRAWER & MODAL ====================
  function openDrawer(eyebrow, title, content) {
    $('drawerEyebrow').textContent = eyebrow;
    $('drawerTitle').textContent = title;
    $('drawerBody').replaceChildren(content);
    $('drawerBackdrop').classList.remove('hidden');
    $('sideDrawer').classList.remove('hidden');
  }
  function closeDrawer() { $('drawerBackdrop').classList.add('hidden'); $('sideDrawer').classList.add('hidden'); }
  function openModal(title, content) {
    $('modalTitle').textContent = title;
    $('modalBody').replaceChildren(content);
    $('modalBackdrop').classList.remove('hidden');
  }
  function closeModal() { $('modalBackdrop').classList.add('hidden'); }

  // ==================== KHỐI DÙNG LẠI ====================
  const stageBadge = (el, st) => { el.className = 'badge ' + (STAGE_BADGE[st] || 'badge-neutral'); el.textContent = stageLabel(st); };
  const fill = (root, slot, node) => root.querySelector(`[data-slot="${slot}"]`).replaceWith(node);
  function qcDots(j) {
    const f = clone('tpl-qc-dots'), dots = f.firstElementChild;
    all('[data-qc-dot]', dots).forEach((i) => i.classList.toggle('on', !!j.qcChecklist[i.dataset.qcDot]));
    dots.title = `QC ${qcCount(j)}/4`; dots.setAttribute('aria-label', `QC ${qcCount(j)} trên 4`);
    return f;
  }
  function techSelect(j) {
    const sel = clone('tpl-tech-select').firstElementChild;
    sel.dataset.assign = j.id; sel.value = techOf(j); sel.setAttribute('aria-label', `Người phụ trách phiếu ${j.id}`);
    return sel;
  }
  function dueCell(j) {
    const f = clone('tpl-due'), over = isOverdue(j);
    bind(f, { due: fmtDue(j.dueDate) });
    f.firstElementChild.classList.toggle('due-over', !!over);
    if (!over) f.querySelector('[data-over-only]').remove();
    return f;
  }
  function jobFields(j) {
    const c = getCustomer(j.customerId);
    return { id: j.id, orderId: j.orderId, customer: c ? c.name : '—', phone: c ? c.phone : '', frame: j.frameName, lens: j.lensConfigSummary, qc: qcCount(j), due: fmtDue(j.dueDate) };
  }
  function setRework(root, j) { const el = root.querySelector('[data-rework]'); if (j.reworkCount > 0) el.textContent = `Rework ×${j.reworkCount}`; else el.remove(); }
  // Nút Lùi / Tiến / Bàn giao: phiếu READY thay nút Tiến bằng Bàn giao
  function setMoveButtons(root, j) {
    const i = LAB_STAGES.indexOf(j.stage);
    root.querySelectorAll('[data-mv-dir]').forEach((b) => { b.dataset.mv = `${j.id}|${b.dataset.mvDir}`; if (b.dataset.mvDir === '-1') b.disabled = i <= 0; });
    if (j.stage === 'READY') { root.querySelector('[data-mv-dir="1"]').remove(); root.querySelector('[data-handover-btn]').dataset.handover = j.id; }
    else root.querySelector('[data-handover-btn]').remove();
  }

  // ==================== MÀN LAB ====================
  function labMatches(j) {
    const c = getCustomer(j.customerId);
    if (ui.labSearch) {
      const q = ui.labSearch.trim().toLowerCase();
      const hay = [j.id, j.orderId, c ? c.name : '', c ? c.phone : '', j.frameName, j.lensConfigSummary, techOf(j)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (ui.labTech === 'NONE' && techOf(j)) return false;
    if (ui.labTech !== 'ALL' && ui.labTech !== 'NONE' && techOf(j) !== ui.labTech) return false;
    return true;
  }

  function renderAll() {
    const jobs = state.productionJobs, active = jobs.filter(isActiveJob);
    bind($('storeMain'), { kpiActive: active.length, kpiOver: active.filter(isOverdue).length, kpiQc: active.filter((j) => j.stage === 'QC').length, kpiReady: active.filter((j) => j.stage === 'READY').length, doneCount: jobs.length - active.length });
    all('[data-labtab]').forEach((b) => { const on = b.dataset.labtab === ui.labTab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
    all('[data-tab-only]').forEach((el) => { el.hidden = el.dataset.tabOnly !== ui.labTab; });
    const isActive = ui.labTab === 'active';
    $('labStatusBar').hidden = !(isActive && ui.labView === 'table');
    $('labKbHint').hidden = !(isActive && ui.labView === 'kanban');
    $('labSearch').value = ui.labSearch; $('labTech').value = ui.labTech; $('labSort').value = ui.labSort;
    $('labOverdue').checked = ui.labOverdue; $('labOverdueChip').classList.toggle('on', ui.labOverdue);
    all('[data-labview]').forEach((b) => b.classList.toggle('active', b.dataset.labview === ui.labView));
    all('[data-labstatus]').forEach((b) => b.classList.toggle('active', b.dataset.labstatus === ui.labStatus));
    all('[data-labdone]').forEach((b) => b.classList.toggle('active', b.dataset.labdone === ui.labDoneRange));
    renderLabBody();
  }

  function renderLabBody() {
    const body = $('labBody');
    const base = state.productionJobs.filter(isActiveJob).filter(labMatches).filter((j) => !ui.labOverdue || isOverdue(j));
    const counts = { ALL: base.length }; LAB_STAGES.forEach((s) => counts[s] = base.filter((j) => j.stage === s).length);
    all('[data-pillcount]').forEach((el) => el.textContent = counts[el.dataset.pillcount]);
    if (ui.labTab !== 'active') body.replaceChildren();
    else if (ui.labView === 'table') renderLabTable(body, base);
    else renderLabKanban(body, base);
    renderLabDone();
  }

  function jobCard(j) {
    const card = clone('tpl-lab-card').firstElementChild, c = getCustomer(j.customerId), over = isOverdue(j);
    bind(card, jobFields(j));
    card.classList.toggle('is-over', !!over);
    card.setAttribute('aria-label', `Phiếu ${j.id}, ${c ? c.name : ''}, công đoạn ${LAB_STAGE_SHORT[j.stage]}`);
    card.dataset.openjob = j.id; card.dataset.dragid = j.id; card.dataset.testid = `lab.card.${j.id}`;
    setRework(card, j);
    if (!over) card.querySelector('[data-over-only]').remove();
    fill(card, 'qc', qcDots(j));
    card.querySelector('[data-slot="tech"]').replaceChildren(techSelect(j));
    setMoveButtons(card, j);
    return card;
  }

  function renderLabKanban(body, jobs) {
    const board = document.createElement('div');
    board.className = 'kanban-board lab-board'; board.id = 'labBoard';
    LAB_STAGES.forEach((st, idx) => {
      const col = clone('tpl-lab-col').firstElementChild, list = jobs.filter((j) => j.stage === st);
      col.dataset.dropstage = st; col.dataset.testid = `lab.col.${st}`;
      bind(col, { no: idx + 1, label: LAB_STAGE_SHORT[st], count: list.length, hint: LAB_STAGE_HINT[st] });
      col.querySelector('.kanban-col-head .badge').classList.add(STAGE_BADGE[st]);
      if (list.length) col.querySelector('.lab-col-scroll').replaceChildren(...list.map(jobCard));
      board.append(col);
    });
    body.replaceChildren(board);
    const cols = all('[data-dropstage]', body);
    const clearCol = (c) => { c.classList.remove('drop-ok', 'drop-warn', 'drop-gate'); c.querySelector('.lab-drop-msg').textContent = ''; };
    const clear = () => cols.forEach(clearCol);
    all('[data-dragid]', body).forEach((card) => {
      card.addEventListener('dragstart', (e) => { dragState.id = card.dataset.dragid; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragState.id); });
      card.addEventListener('dragend', () => { card.classList.remove('dragging'); dragState.id = null; clear(); });
      card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter') openLabJobDrawer(card.dataset.dragid);
        if (e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); stepMove(card.dataset.dragid, e.key === 'ArrowRight' ? 1 : -1); }
      });
    });
    cols.forEach((col) => {
      col.addEventListener('dragover', (e) => {
        if (!dragState.id) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move';
        const job = findJob(dragState.id); if (!job) return;
        const info = moveInfo(job, col.dataset.dropstage); clear();
        if (info.same) return;
        col.classList.add(info.kind === 'ok' ? 'drop-ok' : info.kind === 'gate' ? 'drop-gate' : 'drop-warn');
        col.querySelector('.lab-drop-msg').textContent = info.msg;
      });
      col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) clearCol(col); });
      col.addEventListener('drop', (e) => { e.preventDefault(); const id = dragState.id || e.dataTransfer.getData('text/plain'); clear(); dragState.id = null; if (id) requestMove(id, col.dataset.dropstage); });
    });
  }

  function renderLabTable(body, jobs) {
    const sorters = { due: (a, b) => (parseDue(a.dueDate) || 9e15) - (parseDue(b.dueDate) || 9e15), stage: (a, b) => LAB_STAGES.indexOf(a.stage) - LAB_STAGES.indexOf(b.stage), id: (a, b) => b.id.localeCompare(a.id) };
    const rows = jobs.filter((j) => ui.labStatus === 'ALL' || j.stage === ui.labStatus).sort(sorters[ui.labSort] || sorters.due);
    const table = clone('tpl-lab-table').firstElementChild;
    bind(table, { count: rows.length });
    table.querySelector('tbody').replaceChildren(...(rows.length ? rows.map((j) => {
      const tr = clone('tpl-lab-row').firstElementChild;
      bind(tr, jobFields(j));
      tr.dataset.openjob = j.id; tr.dataset.testid = `lab.row.${j.id}`;
      setRework(tr, j);
      stageBadge(tr.querySelector('[data-stage-badge]'), j.stage);
      fill(tr, 'qc', qcDots(j));
      tr.querySelector('[data-slot="due"]').replaceChildren(dueCell(j));
      tr.querySelector('[data-slot="tech"]').replaceChildren(techSelect(j));
      setMoveButtons(tr, j);
      const mv = tr.querySelector('[data-moveto]');
      mv.dataset.moveto = j.id; mv.setAttribute('aria-label', `Chuyển phiếu ${j.id} tới công đoạn`);
      mv.querySelector(`option[value="${j.stage}"]`).remove();
      return tr;
    }) : [clone('tpl-lab-table-empty')]));
    body.replaceChildren(table);
  }

  function renderLabDone() {
    const day0 = new Date('2026-11-19T00:00:00'), day7 = new Date('2026-11-12T00:00:00');
    let rows = state.productionJobs.filter((j) => j.stage === 'HANDED_OVER' || j.stage === 'CANCELLED').filter(labMatches);
    if (ui.labDoneRange === 'TODAY') rows = rows.filter((j) => (parseDue(j.completedAt) || 0) >= day0);
    if (ui.labDoneRange === '7D') rows = rows.filter((j) => (parseDue(j.completedAt) || 0) >= day7);
    rows.sort((a, b) => String(b.completedAt || '').localeCompare(String(a.completedAt || '')));
    $('labDoneSub').textContent = `${rows.length} phiếu · dùng chung ô tìm kiếm và bộ lọc người phụ trách`;
    const wrap = clone('tpl-lab-done-table').firstElementChild;
    wrap.querySelector('tbody').replaceChildren(...(rows.length ? rows.map((j) => {
      const tr = clone('tpl-lab-done-row').firstElementChild;
      bind(tr, Object.assign(jobFields(j), { tech: techOf(j) || '—', completed: fmtDue(j.completedAt), rework: j.reworkCount }));
      stageBadge(tr.querySelector('[data-stage-badge]'), j.stage);
      tr.onclick = () => openLabJobDrawer(j.id);
      return tr;
    }) : [clone('tpl-lab-done-empty')]));
    $('labDoneBody').replaceChildren(wrap);
  }

  // ==================== QUY TẮC CHUYỂN CÔNG ĐOẠN ====================
  function moveInfo(job, to) {
    const fi = LAB_STAGES.indexOf(job.stage), ti = LAB_STAGES.indexOf(to);
    if (fi === ti) return { same: true };
    if (ti < fi) return { kind: 'warn', back: true, msg: `Trả về «${LAB_STAGE_SHORT[to]}»: cần ghi lý do, QC sẽ làm lại` };
    const skipped = LAB_STAGES.slice(fi + 1, ti).filter((s) => s !== 'QC');
    const needQc = ti >= LAB_STAGES.indexOf('READY') && !qcAll(job);
    if (needQc) return { kind: 'gate', needQc: true, skipped, msg: 'Qua cổng QC: cần đủ 4/4 tiêu chí' + (skipped.length ? ' · nhảy bước' : '') };
    if (skipped.length) return { kind: 'warn', skipped, msg: `Nhảy qua ${skipped.length} công đoạn: cần xác nhận` };
    return { kind: 'ok', msg: 'Thả để chuyển công đoạn' };
  }
  function stepMove(id, dir) {
    const job = findJob(id); if (!job) return;
    const t = LAB_STAGES.indexOf(job.stage) + dir;
    if (t < 0 || t >= LAB_STAGES.length) { toast(t < 0 ? 'Phiếu đang ở công đoạn đầu tiên.' : 'Đã ở công đoạn cuối. Dùng nút «Bàn giao» khi khách đến lấy.'); return; }
    requestMove(id, LAB_STAGES[t]);
  }
  function requestMove(id, to) {
    const job = findJob(id); if (!job || !LAB_STAGES.includes(to)) return;
    const info = moveInfo(job, to); if (info.same) return;
    if (info.kind === 'ok') return commitMove(job, to, {});
    if (info.back) return openBackModal(job, to);
    return openForwardModal(job, to, info);
  }
  const stagePath = (job, to) => bind(clone('tpl-move-path'), { from: LAB_STAGE_SHORT[job.stage], to: LAB_STAGE_SHORT[to] });
  const whoLine = (job) => { const c = getCustomer(job.customerId); return `${c ? c.name : ''} · ${job.frameName}`; };

  function openForwardModal(job, to, info) {
    const draft = Object.assign({}, job.qcChecklist), skipped = info.skipped || [];
    const f = clone('tpl-gate-modal');
    bind(f, { who: whoLine(job), okLabel: `Chuyển sang ${LAB_STAGE_SHORT[to]}`, skipCount: skipped.length, skipList: skipped.map((s) => LAB_STAGE_SHORT[s]).join(', ') });
    fill(f, 'path', stagePath(job, to));
    if (!skipped.length) f.querySelector('[data-skip-box]').remove();
    if (!info.needQc) f.querySelector('[data-qc-box]').remove();
    else {
      all('[data-gqc]', f).forEach((cb) => { cb.checked = !!draft[cb.dataset.gqc]; });
      if (state.role !== 'OWNER_ADMIN') f.querySelector('[data-owner-only]').remove();
    }
    openModal(info.needQc ? `Cổng QC · ${job.id}` : `Xác nhận nhảy bước · ${job.id}`, f);
    const ok = $('gOk');
    const refresh = () => {
      const skipOk = !$('gSkipOk') || $('gSkipOk').checked;
      let qcOk = true;
      if (info.needQc) {
        const n = QC_ITEMS.filter((q) => draft[q.key]).length;
        $('gCount').textContent = `Đã đạt ${n}/4 tiêu chí` + (n < 4 ? ` · còn thiếu: ${QC_ITEMS.filter((q) => !draft[q.key]).map((q) => q.label.toLowerCase()).join('; ')}` : '');
        document.querySelector('.gate-box.gate').classList.toggle('pass', n === 4);
        qcOk = n === 4 || ($('gReason') && $('gReason').value.trim().length >= 6);
      }
      ok.disabled = !(skipOk && qcOk);
    };
    all('[data-gqc]').forEach((cb) => cb.onchange = () => { draft[cb.dataset.gqc] = cb.checked; refresh(); });
    if ($('gSkipOk')) $('gSkipOk').onchange = refresh;
    if ($('gReason')) $('gReason').oninput = refresh;
    $('gCancel').onclick = closeModal;
    ok.onclick = () => {
      const n = QC_ITEMS.filter((q) => draft[q.key]).length;
      if (info.needQc) job.qcChecklist = Object.assign({}, draft);
      const note = info.needQc && n < 4 ? `Chủ cửa hàng cho qua QC ${n}/4: ${$('gReason').value.trim()}` : (skipped.length ? `Nhảy qua: ${skipped.map((s) => LAB_STAGE_SHORT[s]).join(', ')}` : '');
      closeModal(); commitMove(job, to, { note });
    };
    refresh();
  }
  function openBackModal(job, to) {
    const f = clone('tpl-back-modal');
    bind(f, { who: whoLine(job), qc: qcCount(job), okLabel: `Trả về ${LAB_STAGE_SHORT[to]}` });
    fill(f, 'path', stagePath(job, to));
    openModal(`Trả phiếu về công đoạn trước · ${job.id}`, f);
    const sel = $('bReason'), ok = $('bOk');
    const isCustomer=job.id.endsWith('003'),frameId=job.id.endsWith('002')?'PRD-02':'PRD-01';
    const frameSku=isCustomer?'Gọng khách':frameId==='PRD-02'?'GK-ACE-204 · Đồi mồi 51':'GK-TIT-018 · Xám 50';
    const ordered=job.id.endsWith('003');
    $('rx4').textContent=job.rxSummary;
    function impact(){
      const r=BACK_REASONS.find(x=>x.id===sel.value),lens=r?.id==='BROKEN';
      $('bSpoil').classList.toggle('hidden',!r?.spoil);$('whichEye').hidden=!lens;
      const eyes=[$('od4').checked?'OD':'',$('os4').checked?'OS':''].filter(Boolean);
      const pid=lens?job.lensProductId:frameId;
      const qty=!r?.spoil?0:lens?(ordered?0:eyes.length):(isCustomer?0:1);
      const stock=getProduct(pid)?.stock||0;
      const material=lens?eyes.join(' + ')+' · '+job.lensConfigSummary:frameSku;
      const msg=lens&&!eyes.length?'Chọn ít nhất một mắt.':!qty?(lens?'Đặt lại tròng theo toa, không trừ kho.':'Gọng khách, chỉ ghi sự cố.'):stock<qty?'Không đủ vật tư thay thế. Kiểm tra kho trước khi xác nhận.':material+' · Xuất thay '+qty+' chiếc · Tồn mẫu '+stock+' → '+(stock-qty);
      $('impact4').textContent=msg;
      ok.disabled=!r||(lens&&!eyes.length)||stock<qty;
      return {r,pid,qty,material}
    }
    sel.onchange=$('od4').onchange=$('os4').onchange=impact;impact();
    $('bCancel').onclick=closeModal;
    ok.onclick=()=>{
      const {r,pid,qty,material}=impact();if(ok.disabled)return;
      const note=[r.label,r.spoil?material:'',r.spoil?'Xuất thay '+qty+' chiếc':'',$('bNote').value].filter(Boolean).join(' · ');
      closeModal();commitMove(job,to,{back:true,spoil:r.spoil,note,pid,qty})
    };
  }
  function commitMove(job, to, opt) {
    const from = job.stage;
    job.stage = to;
    if (opt.back) job.qcChecklist = { pdMatch: false, powerMatch: false, noScratch: false, frameAligned: false };
    if (opt.spoil) { job.reworkCount++; if(opt.qty) logInventory(opt.pid, "LAB_SPOILAGE", -opt.qty, job.id, opt.note); }
    job.history = job.history || [];
    job.history.unshift({ t: nowStr().slice(11), from, to, by: ROLE_LABEL[state.role] || '', note: opt.note || '' });
    const eyw = state.eyewearUnits.find((e) => e.id === job.eyewearId); if (eyw) eyw.status = to === 'READY' ? 'READY' : 'IN_LAB';
    if (to === 'READY') { const c = getCustomer(job.customerId); if (c) pushZalo(c, 'LAB_JOB_READY', `Bộ kính ${job.frameName} đã hoàn tất QC và sẵn sàng bàn giao!`); }
    saveState(); renderAll();
    toast(opt.back ? `Đã trả ${job.id} về «${LAB_STAGE_SHORT[to]}»${opt.spoil ? ' · Làm lại, xuất thay '+opt.qty+' chiếc' : ''}.` : `${job.id} → ${LAB_STAGE_SHORT[to]}${to === 'READY' ? ' · đã báo Zalo cho khách' : ''}`);
    if (!$('sideDrawer').classList.contains('hidden')) openLabJobDrawer(job.id);
  }
  function assignTech(id, name) {
    const job = findJob(id); if (!job) return;
    job.technician = name || 'Chưa phân công'; saveState(); renderAll(); toast(name ? `Đã giao ${id} cho ${name}.` : `Đã bỏ phân công ${id}.`);
  }
  function openHandoverModal(id) {
    const job = findJob(id); if (!job) return;
    openModal(`Bàn giao kính cho khách · ${job.id}`, bind(clone('tpl-handover-modal'), { who: whoLine(job), qc: qcCount(job) }));
    const chk = () => { $('hOk').disabled = !($('hPaid').checked && $('hTry').checked); };
    $('hPaid').onchange = chk; $('hTry').onchange = chk;
    $('hCancel').onclick = closeModal;
    $('hOk').onclick = () => {
      job.stage = 'HANDED_OVER'; job.completedAt = '2026-11-19 15:00';
      job.history = job.history || []; job.history.unshift({ t: '15:00', from: 'READY', to: 'HANDED_OVER', by: 'Nhân viên', note: 'Bàn giao cho khách' });
      const eyw = state.eyewearUnits.find((e) => e.id === job.eyewearId); if (eyw) eyw.status = 'HANDED_OVER';
      closeModal(); closeDrawer(); saveState(); renderAll(); toast(`Đã bàn giao ${job.id}.`);
    };
  }

  function openLabJobDrawer(jobId) {
    const job = findJob(jobId); if (!job) return;
    const customer = getCustomer(job.customerId) || { name: '—', phone: '' }, idx = LAB_STAGES.indexOf(job.stage), done = !isActiveJob(job);
    const canPrev = idx > 0, canNext = idx >= 0 && idx < LAB_STAGES.length - 1;
    const f = clone('tpl-job-drawer'), root = f.firstElementChild;
    bind(root, Object.assign(jobFields(job), { customer: customer.name, phone: customer.phone, rx: job.rxSummary, notes: job.notes || '—', doneLabel: job.stage === 'CANCELLED' ? 'Phiếu đã huỷ' : 'Đã bàn giao', completed: fmtDue(job.completedAt), nextLabel: `Tiến → ${canNext ? LAB_STAGE_SHORT[LAB_STAGES[idx + 1]] : ''}` }));
    if (done) {
      root.querySelector('[data-done-only]').classList.add(job.stage === 'CANCELLED' ? 'err' : 'ok');
      all('[data-active-only]', root).forEach((el) => el.remove());
    } else {
      root.querySelector('[data-done-only]').remove();
      all('[data-step]', root).forEach((s) => { const i = LAB_STAGES.indexOf(s.dataset.step); s.classList.toggle('done', i < idx); s.classList.toggle('current', i === idx); });
      root.querySelector('#jobPrevBtn').disabled = !canPrev;
      if (job.stage === 'READY') root.querySelector('#jobNextBtn').remove();
      else { root.querySelector('#jobHandBtn').remove(); root.querySelector('#jobNextBtn').disabled = !canNext; }
    }
    root.querySelector('[data-slot="due"]').replaceChildren(dueCell(job));
    root.querySelector('[data-slot="tech"]').replaceChildren(done ? document.createTextNode(techOf(job) || '—') : techSelect(job));
    const badge = root.querySelector('#qcBadge');
    const paintBadge = () => { badge.textContent = qcCount(job) + '/4'; badge.className = 'badge ' + (qcAll(job) ? 'badge-ok' : 'badge-neutral'); };
    paintBadge();
    all('[data-qc]', root).forEach((cb) => { cb.checked = !!job.qcChecklist[cb.dataset.qc]; cb.disabled = done; });
    const hist = (job.history || []).slice(0, 8);
    if (hist.length) root.querySelector('.lab-history').replaceChildren(...hist.map((h) => bind(clone('tpl-history-item'), { t: h.t, from: LAB_STAGE_SHORT[h.from] || h.from, to: stageLabel(h.to), by: h.by, note: h.note ? ' · ' + h.note : '' })));
    else root.querySelector('[data-history]').remove();
    openDrawer(`PHIẾU LAB · ${job.orderId}`, `${job.id} · ${customer.name}`, f);
    all('#drawerBody [data-qc]').forEach((cb) => cb.onchange = () => { job.qcChecklist[cb.dataset.qc] = cb.checked; saveState(); paintBadge(); renderAll(); });
    all('#drawerBody [data-assign]').forEach((s) => s.onchange = () => { assignTech(job.id, s.value); openLabJobDrawer(job.id); });
    if ($('jobPrevBtn')) $('jobPrevBtn').onclick = () => { closeDrawer(); stepMove(job.id, -1); };
    if ($('jobNextBtn')) $('jobNextBtn').onclick = () => { closeDrawer(); stepMove(job.id, 1); };
    if ($('jobHandBtn')) $('jobHandBtn').onclick = () => openHandoverModal(job.id);
  }

  // ==================== SỰ KIỆN ====================
  all('[data-labtab]').forEach((b) => b.onclick = () => { ui.labTab = b.dataset.labtab; renderAll(); });
  $('labSearch').oninput = (e) => { ui.labSearch = e.target.value; renderLabBody(); };
  $('labTech').onchange = (e) => { ui.labTech = e.target.value; renderLabBody(); };
  $('labOverdue').onchange = (e) => { ui.labOverdue = e.target.checked; renderAll(); };
  $('labSort').onchange = (e) => { ui.labSort = e.target.value; renderLabBody(); };
  all('[data-labview]').forEach((b) => b.onclick = () => { ui.labView = b.dataset.labview; renderAll(); });
  all('[data-labstatus]').forEach((b) => b.onclick = () => { ui.labStatus = b.dataset.labstatus; renderAll(); });
  all('[data-labdone]').forEach((b) => b.onclick = () => { ui.labDoneRange = b.dataset.labdone; renderAll(); });
  // Thao tác trên thẻ / dòng: uỷ quyền vì nội dung được vẽ lại
  const body = $('labBody');
  body.addEventListener('click', (e) => {
    const mv = e.target.closest('[data-mv]'); if (mv) { const [id, dir] = mv.dataset.mv.split('|'); stepMove(id, Number(dir)); return; }
    const ho = e.target.closest('[data-handover]'); if (ho) { openHandoverModal(ho.dataset.handover); return; }
    if (e.target.closest('button,select,input,a')) return;
    const open = e.target.closest('[data-openjob]'); if (open) openLabJobDrawer(open.dataset.openjob);
  });
  body.addEventListener('change', (e) => {
    const s = e.target;
    if (s.dataset.moveto) { const to = s.value; s.value = ''; if (to) requestMove(s.dataset.moveto, to); }
    else if (s.dataset.assign) assignTech(s.dataset.assign, s.value);
  });

  // Vai trò lấy từ header chung; đổi vai trò thì ở lại màn này để xem quyền trên Lab.
  document.addEventListener('mockup-role', (e) => { e.preventDefault(); state.role = e.detail.role; saveState(); renderAll(); });
  $('resetDemoBtn').onclick = () => { MK.reset(); toast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu.'); };
  $('closeDrawerBtn').onclick = closeDrawer;
  $('drawerBackdrop').onclick = closeDrawer;
  $('closeModalBtn').onclick = closeModal;
  $('modalBackdrop').onclick = (e) => { if (e.target.id === 'modalBackdrop') closeModal(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); closeModal(); } });

  // Reset: về đúng dữ liệu mẫu + UI ban đầu
  MK.onReset(() => {
    state = window.OPTIC_V3_SEED();
    state.role = sharedRole() || state.role;
    ui = initialUi();
    closeDrawer(); closeModal();
    $('toastContainer').replaceChildren();
    saveState(); renderAll();
  });

  renderAll();
})();
