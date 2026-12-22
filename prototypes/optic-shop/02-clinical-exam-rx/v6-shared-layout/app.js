(() => {
  'use strict';

  const VA_SCALES = {
    DECIMAL_VN: {
      label: 'Thập phân VN (10/10)',
      options: ['12/10', '10/10', '9/10', '8/10', '7/10', '6/10', '5/10', '4/10', '3/10', '2/10', '1/10', 'ĐNT 3m', 'ĐNT 1m', 'ĐNT 0.5m', 'BBT', 'ST(+)', 'ST(−)', 'Không đo được'],
      lowSet: new Set(['6/10', '5/10', '4/10', '3/10', '2/10', '1/10', 'ĐNT 3m', 'ĐNT 1m', 'ĐNT 0.5m', 'BBT', 'ST(+)', 'ST(−)'])
    },
    SNELLEN: {
      label: 'Snellen (20/20)',
      options: ['20/15', '20/20', '20/25', '20/30', '20/40', '20/50', '20/70', '20/100', '20/200', 'CF 3m', 'CF 1m', 'HM', 'LP(+)', 'NLP', 'Không đo được'],
      lowSet: new Set(['20/30', '20/40', '20/50', '20/70', '20/100', '20/200', 'CF 3m', 'CF 1m', 'HM', 'LP(+)', 'NLP'])
    },
    LOGMAR: {
      label: 'logMAR (0.0)',
      options: ['-0.1', '0.0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.7', '1.0', 'ĐNT 3m', 'ĐNT 1m', 'BBT', 'ST(+)', 'ST(−)', 'Không đo được'],
      lowSet: new Set(['0.2', '0.3', '0.4', '0.5', '0.7', '1.0', 'ĐNT 3m', 'ĐNT 1m', 'BBT', 'ST(+)', 'ST(−)'])
    }
  };

  Object.values(VA_SCALES).forEach((s) => s.lowSet.add('Không đo được'));

  // Người ký = tài khoản đang đăng nhập có chứng chỉ khúc xạ (B-06)
  const CURRENT_USER = CERTIFIED_SIGNERS[0];

  // Khoảng hợp lệ (B-01). SPH lấy theo gói nghiệp vụ v1; các giới hạn còn lại là NGƯỠNG TẠM, chờ KTV chốt.
  const LIMITS = {
    sph: [-25, 20], cyl: [-10, 10], add: [0, 4], prism: [0, 15],
    pdOd: [24, 40], pdOs: [24, 40], pdNear: [48, 76]
  };
  const SOFT_LIMITS = { sphAbs: 10, cylAbs: 6, addMin: 0.75, addMax: 3.5 };

  // B-04: quy đổi thị lực giữa 3 thang (gần đúng, theo thị lực thập phân; mức đếm ngón/sáng tối theo nhóm tương đương)
  const VA_SCALE_IDX = { DECIMAL_VN: 0, SNELLEN: 1, LOGMAR: 2 };
  const VA_SPECIAL_GROUPS = [
    ['ĐNT 3m', 'CF 3m', 'ĐNT 3m'],
    ['ĐNT 1m', 'CF 1m', 'ĐNT 1m'],
    ['ĐNT 0.5m', 'CF 1m', 'ĐNT 1m'],
    ['BBT', 'HM', 'BBT'],
    ['ST(+)', 'LP(+)', 'ST(+)'],
    ['ST(−)', 'NLP', 'ST(−)'],
    ['Không đo được', 'Không đo được', 'Không đo được']
  ];
  function vaToDecimal(scaleKey, v) {
    const t = String(v);
    if (scaleKey === 'DECIMAL_VN') { const m = t.match(/^(\d+)\/10$/); return m ? Number(m[1]) / 10 : null; }
    if (scaleKey === 'SNELLEN') { const m = t.match(/^20\/(\d+)$/); return m ? 20 / Number(m[1]) : null; }
    const n = Number(t);
    return t !== '' && Number.isFinite(n) ? Math.pow(10, -n) : null;
  }
  function convertVa(v, from, to) {
    if (from === to) return v;
    const d = vaToDecimal(from, v);
    if (d !== null) {
      let best = null;
      let bestDist = Infinity;
      VA_SCALES[to].options.forEach((opt) => {
        const od = vaToDecimal(to, opt);
        if (od === null) return;
        const dist = Math.abs(Math.log10(od / d));
        if (dist < bestDist) { best = opt; bestDist = dist; }
      });
      return best;
    }
    const g = VA_SPECIAL_GROUPS.find((row) => row[VA_SCALE_IDX[from]] === v);
    return g ? g[VA_SCALE_IDX[to]] : 'Không đo được';
  }

  const PURPOSES = {
    DISTANCE: 'Kính nhìn xa / Đeo thường xuyên',
    PROGRESSIVE: 'Kính đa tròng (Progressive)',
    OFFICE: 'Kính văn phòng (Degressive — Trung gian + Gần)',
    READING: 'Kính đọc sách / Nhìn gần riêng',
    SUNGLASSES_RX: 'Kính râm có độ'
  };

  const STATUS_META = {
    DRAFT: { label: 'Nháp', cls: 'badge-neutral' },
    SIGNED: { label: 'Đã ký', cls: 'badge-teal' },
    LOCKED_FOR_LAB: { label: 'Đã dùng cắt kính (Khóa)', cls: 'badge-ok' },
    SUPERSEDED: { label: 'Đã thay thế', cls: 'badge-warn' }
  };

  const roundQuarter = (v) => Math.round((Number(v) || 0) * 4) / 4;
  const fmtD = (v) => {
    const n = roundQuarter(v);
    if (n === 0) return '0.00';
    return (n > 0 ? '+' : '−') + Math.abs(n).toFixed(2);
  };
  const deepClone = (x) => JSON.parse(JSON.stringify(x));

  function normalizeAxis(a) {
    let n = Math.round(Number(a) || 0);
    if (n <= 0) return 180;
    while (n > 180) n -= 180;
    while (n < 1) n += 180;
    return n;
  }

  function transposeEye(eye) {
    const cyl = roundQuarter(eye.cyl);
    if (cyl === 0) return { sph: roundQuarter(eye.sph), cyl: 0, axis: '' };
    const newSph = roundQuarter(Number(eye.sph) + cyl);
    const newCyl = roundQuarter(-cyl);
    const ax = normalizeAxis(eye.axis || 180);
    const newAxis = ax <= 90 ? ax + 90 : ax - 90;
    return { sph: newSph, cyl: newCyl, axis: newAxis };
  }

  function toMinusCyl(eye, convention) {
    const cyl = roundQuarter(eye.cyl);
    if (convention === 'PLUS' && cyl > 0) return transposeEye(eye);
    if (convention === 'MINUS' && cyl > 0) return transposeEye(eye);
    return { sph: roundQuarter(eye.sph), cyl, axis: cyl ? normalizeAxis(eye.axis || 180) : '' };
  }

  function calcSE(eye) {
    return roundQuarter((Number(eye.sph) || 0) + (Number(eye.cyl) || 0) / 2);
  }

  function classifyEye(eye, convention) {
    const m = toMinusCyl(eye, convention);
    const se = calcSE(m);
    const absSe = Math.abs(se);
    const absCyl = Math.abs(m.cyl);
    const labels = [];

    if (absSe < 0.25 && absCyl < 0.5) {
      labels.push({ text: 'Chính thị', cls: 'badge-ok' });
    } else if (se < 0) {
      if (absSe < 3) labels.push({ text: 'Cận nhẹ', cls: 'badge-info' });
      else if (absSe < 6) labels.push({ text: 'Cận trung bình', cls: 'badge-warn' });
      else labels.push({ text: 'Cận nặng', cls: 'badge-err' });
    } else if (se > 0) {
      if (absSe < 2) labels.push({ text: 'Viễn nhẹ', cls: 'badge-info' });
      else if (absSe < 5) labels.push({ text: 'Viễn trung bình', cls: 'badge-warn' });
      else labels.push({ text: 'Viễn nặng', cls: 'badge-err' });
    }

    if (absCyl >= 0.5) {
      const ax = normalizeAxis(m.axis || 180);
      let astType = 'Loạn chéo';
      if (ax <= 20 || ax >= 160) astType = 'Loạn thuận (WTR)';
      else if (ax >= 70 && ax <= 110) astType = 'Loạn nghịch (ATR)';
      labels.push({ text: `${astType} ${absCyl.toFixed(2)} D`, cls: 'badge-neutral' });
    }
    return { se, labels };
  }

  function addMonths(dateStr, months) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setMonth(d.getMonth() + Number(months || 12));
    return d.toISOString().slice(0, 10);
  }

  /* ================= v3 (P05): luồng khám dạng bước ================= */
  const EXAM_TYPES = {
    SINGLE: { label: 'Cận / viễn / loạn (tròng đơn)', hint: 'Ca phổ biến nhất. Ẩn ADD, thông số đa tròng, lăng kính.' },
    MULTI: { label: 'Đa tròng / lão thị', hint: 'Cần ADD, PD từng mắt, PD nhìn gần và thông số lắp.' },
    KID: { label: 'Trẻ em (dưới 18 tuổi)', hint: 'Hiệu lực toa mặc định 6 tháng; có gợi ý theo dõi tiến triển.' },
    CL: { label: 'Kính áp tròng', hint: 'Thêm K1/K2 (đo giác mạc). Toa kính áp tròng riêng: ngoài phạm vi bản này.' },
    EXTERNAL: { label: 'Nhập toa ngoài (bệnh viện)', hint: 'Bỏ qua đo máy; kiểm quy ước dấu trụ trước khi nhập.' }
  };
  const STEPS = [
    { id: 1, title: 'Đo máy tự động', sub: 'Số khách quan 2 mắt' },
    { id: 2, title: 'Thử kính & thông số', sub: 'Số chủ quan, PD' },
    { id: 3, title: 'Thị lực & Ký toa', sub: 'Kết luận, ký' }
  ];
  const BASES = ['BI', 'BO', 'BU', 'BD'];
  const DONE_ST = new Set(['SIGNED', 'LOCKED_FOR_LAB']);
  const TODAY = '2026-12-07';

  const eyeBlank = () => ({ sph: '', cyl: 0, axis: '', add: 0 });
  function newForm(type, age) {
    return {
      type, source: type === 'EXTERNAL' ? 'EXTERNAL_RX' : 'IN_STORE', hospitalName: '', cylConvention: 'MINUS',
      habitual: { has: false, od: eyeBlank(), os: eyeBlank() },
      autoref: { skip: type === 'EXTERNAL', od: eyeBlank(), os: eyeBlank(), k: { k1od: '', k2od: '', k1os: '', k2os: '' } },
      od: eyeBlank(), os: eyeBlank(), subjTouched: false,
      pdOd: '', pdOs: '', pdNear: '',
      purpose: type === 'MULTI' ? 'PROGRESSIVE' : 'DISTANCE',
      prism: { on: false, od: 0, os: 0, base: 'BI', justification: '' },
      fitting: { frameId: '', bvd: 12, panto: 9, wrap: 5, segHeight: '', ocHeight: '' },
      vaScale: 'DECIMAL_VN',
      va: { odU: '', osU: '', odB: '', osB: '', odPh: '', osPh: '', binoU: '', bino: '' },
      validityMonths: age < 18 ? 6 : 12,
      referralFlag: false, referralReason: '', note: '',
      status: 'DRAFT', revisionOf: null, revisionReason: ''
    };
  }
  let customers = seedCustomers(newForm);
  let activeId = 'CUS-01';
  let form = deepClone(customers[0].defaultForm);
  let step = 1;
  let showIssues = false;
  let rxSeq = 613;
  let toastTimer = null;
  const getCustomer = () => customers.find((c) => c.id === activeId);
  const locked = () => DONE_ST.has(form.status);

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 3600);
  }
  function selectCustomer(id) {
    activeId = id; form = deepClone(getCustomer().defaultForm); step = form.autoref.skip ? 2 : 1; showIssues = false; renderAll();
  }

  /* ---- hiển thị theo loại khám ---- */
  const showAdd = () => form.type === 'MULTI' || ['PROGRESSIVE', 'OFFICE', 'READING'].includes(form.purpose);
  const showFitting = () => ['PROGRESSIVE', 'OFFICE'].includes(form.purpose);
  const showK = () => form.type === 'CL';
  const isExternal = () => form.type === 'EXTERNAL';
  const lowVa = (v) => !!v && VA_SCALES[form.vaScale].lowSet.has(v);
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
  const isNum = (v) => v !== '' && v != null && !Number.isNaN(Number(v));
  const hasEyeData = (e) => isNum(e.sph);

  /* ---- kiểm tra & hướng dẫn (guide-first) ---- */
  function computeIssues() {
    const out = [];
    const add = (st, level, msg, hint) => out.push({ step: st, level, msg, hint });
    const conv = form.cylConvention;
    ['od', 'os'].forEach((k) => {
      const e = form[k]; const side = k === 'od' ? 'mắt phải' : 'mắt trái';
      if (!isNum(e.sph)) add(2, 'block', `Chưa nhập số thử kính ${side}.`, 'Nhấn "Lấy số từ máy" rồi chỉnh theo kết quả thử kính.');
      const cyl = roundQuarter(e.cyl);
      if (cyl !== 0 && !isNum(e.axis)) add(2, 'block', `Có độ trụ ${side} thì cần nhập trục (1–180°).`, 'Trục là số nguyên từ 1 đến 180.');
      if (conv === 'MINUS' && cyl > 0) add(2, 'block', `Trụ ${side} đang dương nhưng quy ước là trụ âm.`, 'Bấm "Chuyển sang trụ âm" ở khung quy ước, không tự đổi dấu bằng tay.');
      if (conv === 'PLUS' && cyl < 0) add(2, 'block', `Trụ ${side} đang âm nhưng quy ước là trụ dương.`, 'Chọn lại đúng quy ước ghi trên toa gốc.');
      const ar = form.autoref[k];
      if (!form.autoref.skip && hasEyeData(ar) && hasEyeData(e) && Math.abs(calcSE(toMinusCyl(e, conv)) - calcSE(toMinusCyl(ar, 'MINUS'))) >= 1) {
        add(2, 'warn', `Số thử kính ${side} lệch số máy từ 1.00 D trở lên.`, 'Kiểm tra lại: thử kính lại hoặc ghi chú lý do (khách điều tiết, tròng kính cũ).');
      }
      if (showAdd() && isNum(e.sph) && (roundQuarter(e.add) < 0.75 || roundQuarter(e.add) > 3.5)) add(2, form.type === 'MULTI' ? 'block' : 'warn', `ADD ${side} thường trong khoảng +0.75 đến +3.50 D.`, 'Tham khảo theo tuổi: khoảng +1.00 (40–45), +1.75 (50), +2.50 (60+). Chỉ để gợi ý.');
    });
    const pdNeeded = form.type === 'MULTI' || (isNum(form.pdOd) && !isNum(form.pdOs));
    if (!isNum(form.pdOd) || !isNum(form.pdOs)) add(2, pdNeeded ? 'block' : 'warn', 'Chưa có PD từng mắt.', 'PD một mắt (mono) tính từ sống mũi đến tâm đồng tử, thường 28–35 mm. Bắt buộc với đa tròng.');
    if (showAdd() && !isNum(form.pdNear)) add(2, 'warn', 'Chưa có PD nhìn gần.', 'PD gần nhỏ hơn PD xa tổng khoảng 2–4 mm.');
    if (isNum(form.pdNear) && isNum(form.pdOd) && isNum(form.pdOs) && Number(form.pdNear) >= Number(form.pdOd) + Number(form.pdOs)) add(2, 'block', 'PD nhìn gần phải nhỏ hơn PD xa tổng.', 'Kiểm tra lại số đo.');
    if (form.prism.on && !form.prism.justification.trim()) add(2, 'block', 'Có lăng kính thì cần ghi cơ sở (số đo lệch trục mắt).', 'Ví dụ: kết quả cover test, phoria nhìn gần, triệu chứng song thị.');
    if (showFitting()) {
      const fr = SAMPLE_FRAMES.find((f) => f.id === form.fitting.frameId);
      if (!fr) add(2, 'warn', 'Chưa chọn gọng để kiểm tra chiều cao tròng đa tròng.', 'Có thể bỏ qua nếu khách chưa chọn gọng, nhưng Lab sẽ hỏi lại.');
      else if (fr.bMm < 30) add(2, 'warn', `Gọng chiều cao B ${fr.bMm} mm khá thấp cho đa tròng.`, 'Cần ≥ khoảng 30 mm; xác nhận chủ đích với khách.');
    }
    ['odB', 'osB'].forEach((k) => {
      const side = k === 'odB' ? 'mắt phải' : 'mắt trái';
      if (!form.va[k]) add(3, 'block', `Chưa ghi thị lực có kính ${side}.`, 'Chọn mức thị lực đạt được khi đeo kính thử cuối cùng.');
      else if (lowVa(form.va[k]) && !form.referralFlag) add(3, 'block', `Thị lực có kính ${side} dưới 7/10: cần bật khuyến nghị chuyển tuyến.`, 'Bật cờ chuyển tuyến và ghi lý do trước khi ký.');
    });
    if (form.referralFlag && !form.referralReason.trim()) add(3, 'block', 'Đã bật chuyển tuyến nhưng chưa ghi lý do.', 'Ghi ngắn gọn: dấu hiệu nào, khuyến nghị đi đâu.');
    return out;
  }
  const blockIssues = (is) => is.filter((i) => i.level === 'block');
  function stepState(n, is) {
    const b = is.filter((i) => i.step === n && i.level === 'block').length;
    if (n === 1) return form.autoref.skip ? 'skip' : (hasEyeData(form.autoref.od) || hasEyeData(form.autoref.os) ? 'done' : 'todo');
    return b ? 'todo' : 'done';
  }

  /* ---- dựng khối từ <template> ở index.html ---- */
  const { clone, bind } = Mockup;
  const first = (id) => clone(id).firstElementChild;
  // điều kiện hiển thị dùng trong data-if="ten" / data-if="!ten"
  let ifCtx = {};
  function applyIf(root, ctx = ifCtx) {
    root.querySelectorAll('[data-if]').forEach((el) => {
      const raw = el.dataset.if, neg = raw.startsWith('!'), v = !!ctx[neg ? raw.slice(1) : raw];
      if (neg ? v : !v) el.remove(); else el.removeAttribute('data-if');
    });
    return root;
  }
  // điền giá trị form vào mọi ô có data-k (khóa khi toa đã ký)
  function fillForm(root) {
    const sc = VA_SCALES[form.vaScale];
    root.querySelectorAll('select[data-kind="va"]').forEach((s) => s.append(...sc.options.map((o) => new Option(o))));
    root.querySelectorAll('[data-k]').forEach((el) => {
      const v = getPath(form, el.dataset.k), kind = el.dataset.kind;
      if (kind === 'bool' || kind === 'boolInv') { const on = kind === 'bool' ? !!v : !v; el.checked = on; el.closest('.chip').classList.toggle('on', on); }
      else if (el.tagName === 'TEXTAREA') el.textContent = v ?? '';
      else if (el.tagName === 'SELECT') { el.value = v ?? ''; if (el.selectedIndex < 0) el.selectedIndex = 0; }
      else el.value = v ?? '';
      if (locked() || el.hasAttribute('data-off')) el.disabled = true;
      el.removeAttribute('data-off');
    });
    return root;
  }
  const idFor = (p) => 'f-' + p.replace(/\./g, '-');
  function eyeTable(base, { add = false } = {}) {
    const t = clone('tpl-eye-table'), pre = base ? base + '.' : '';
    t.querySelectorAll('[data-ek]').forEach((el) => {
      const p = pre + el.dataset.ek; el.dataset.k = p; el.removeAttribute('data-ek');
      if (/\.axis$/.test(p) && roundQuarter(getPath(form, p.replace('axis', 'cyl'))) === 0) el.setAttribute('data-off', '');
    });
    t.querySelectorAll('[data-add]').forEach((el) => (add ? el.removeAttribute('data-add') : el.remove()));
    return t;
  }
  function eyeLine(e) { const s = first('tpl-eye-line'); s.textContent = `${fmtD(e.sph)} / ${fmtD(e.cyl)}${e.cyl ? ' × ' + e.axis + '°' : ''}`; return s; }
  const slot = (root, name, node) => root.querySelector(`[data-slot="${name}"]`).replaceWith(node);
  const badge = (cls, text) => { const b = first('tpl-badge'); b.className = 'badge ' + cls; b.textContent = text; return b; };
  const joinSpaced = (nodes) => nodes.flatMap((n, i) => (i ? [document.createTextNode(' '), n] : [n]));

  /* ---- các bước ---- */
  function renderTypeBar() {
    const fs = bind(first('tpl-type-bar'), { hint: EXAM_TYPES[form.type].hint });
    fs.disabled = locked();
    fs.querySelector('.chip-row').append(...Object.entries(EXAM_TYPES).map(([k, t]) => {
      const lab = first('tpl-type-chip'), inp = lab.querySelector('input');
      inp.value = k; inp.checked = form.type === k; lab.classList.toggle('on', form.type === k);
      lab.querySelector('span').textContent = t.label;
      return lab;
    }));
    return fs;
  }

  function renderStepper(is) {
    const ol = document.createElement('ol');
    ol.className = 'flow-steps'; ol.setAttribute('aria-label', 'Các bước khám');
    ol.append(...STEPS.map((s) => {
      const st = stepState(s.id, is);
      const li = bind(first('tpl-flow-step'), { mark: st === 'done' ? '✓' : st === 'skip' ? '–' : s.id, title: isExternal() && s.id === 1 ? 'Tiếp nhận toa ngoài' : s.title, sub: st === 'skip' ? 'Đã bỏ qua' : s.sub });
      const b = li.querySelector('button');
      b.dataset.step = s.id; b.classList.add(`st-${st}`);
      if (step === s.id) { b.classList.add('current'); b.setAttribute('aria-current', 'step'); }
      return li;
    }));
    return ol;
  }

  function renderStep1() {
    const f = document.createDocumentFragment();
    if (isExternal()) {
      const plusAny = ['od', 'os'].some((k) => roundQuarter(form[k].cyl) > 0);
      f.append(applyIf(clone('tpl-step1-external'), { plusConv: form.cylConvention === 'PLUS', plusMismatch: plusAny && form.cylConvention === 'MINUS' }));
      if (!form.autoref.skip) f.append(renderAutorefBlock());
      return f;
    }
    return renderAutorefBlock();
  }
  function renderAutorefBlock() {
    const b = clone('tpl-autoref');
    bind(b, { skipLabel: isExternal() ? 'Không cần đối chiếu' : 'Bỏ qua bước này (máy hỏng, khách không hợp tác, trẻ nhỏ)' });
    applyIf(b, { unlocked: !locked(), showK: showK(), habitual: form.habitual.has, kid: form.type === 'KID' });
    slot(b, 'eyes', eyeTable('autoref'));
    b.querySelector('details.more').open = !!form.habitual.has;
    if (form.habitual.has) slot(b, 'habitual', eyeTable('habitual')); else b.querySelector('[data-slot="habitual"]').remove();
    return b;
  }

  function renderStep2() {
    const conv = form.cylConvention;
    const fr = SAMPLE_FRAMES.find((f) => f.id === form.fitting.frameId);
    const purposeOpts = form.type === 'MULTI' ? ['PROGRESSIVE', 'OFFICE', 'READING'] : ['DISTANCE', 'READING', 'SUNGLASSES_RX', 'PROGRESSIVE', 'OFFICE'];
    const s2 = clone('tpl-step2');
    applyIf(s2, {
      canCopy: !form.autoref.skip && (hasEyeData(form.autoref.od) || hasEyeData(form.autoref.os)) && !locked(),
      plusConv: conv === 'PLUS', showAdd: showAdd(), showFitting: showFitting(), prismOn: form.prism.on, lowFrame: fr && fr.bMm < 30
    });
    slot(s2, 'eyes', eyeTable('', { add: showAdd() }));
    if (conv === 'PLUS') { slot(s2, 'odMinus', eyeLine(toMinusCyl(form.od, conv))); slot(s2, 'osMinus', eyeLine(toMinusCyl(form.os, conv))); }
    s2.querySelector('#f-purpose').append(...purposeOpts.map((p) => new Option(PURPOSES[p], p)));
    const fsel = s2.querySelector('#f-fitting-frameId'); if (fsel) fsel.append(...SAMPLE_FRAMES.map((f) => new Option(f.label, f.id)));
    bind(s2, {
      nearCalc: `OD ${fmtD(Number(form.od.sph || 0) + Number(form.od.add || 0))} · OS ${fmtD(Number(form.os.sph || 0) + Number(form.os.add || 0))}`,
      pdSum: isNum(form.pdOd) && isNum(form.pdOs) ? (Number(form.pdOd) + Number(form.pdOs)).toFixed(1) + ' mm' : '—',
      frameCheck: fr ? 'Phù hợp chiều cao' : '—'
    });
    s2.querySelector('details.more').open = !!form.prism.on;
    return s2;
  }

  function renderStep3(is) {
    const conv = form.cylConvention;
    const m = ['od', 'os'].map((k) => toMinusCyl(form[k], conv));
    const cls = m.map((e) => classifyEye(e, 'MINUS'));
    const lowAny = ['odB', 'osB'].some((k) => lowVa(form.va[k]));
    const defM = getCustomer().age < 18 ? 6 : 12;
    const s3 = clone('tpl-step3');
    applyIf(s3, { lowOd: lowVa(form.va.odB), lowOs: lowVa(form.va.osB), aniso: Math.abs(cls[0].se - cls[1].se) >= 2, needReferral: lowAny && !form.referralFlag, referralOn: form.referralFlag });
    s3.querySelector('[data-kind="scale"]').append(...Object.entries(VA_SCALES).map(([k, s]) => new Option(s.label, k)));
    s3.querySelector('#f-validity').append(...Array.from({ length: defM }, (_, i) => i + 1).filter((n) => [1, 3, 6, 9, 12].includes(n)).map((n) => new Option(`${n}${n === defM ? ' (mặc định)' : ''}`, n)));
    bind(s3, { expires: addMonths(TODAY, form.validityMonths).split('-').reverse().join('/'), signer: CURRENT_USER.name, license: CURRENT_USER.license });
    s3.querySelector('.summary tbody').append(...['od', 'os'].map((k, i) => {
      const tr = applyIf(first('tpl-summary-row'), { showAdd: showAdd() });
      bind(tr, { eye: k.toUpperCase(), near: `Gần: ${fmtD(m[i].sph + form[k].add)} (ADD ${fmtD(form[k].add)})`, se: hasEyeData(form[k]) ? fmtD(cls[i].se) : '—' });
      slot(tr, 'rx', eyeLine(m[i]));
      tr.lastElementChild.append(...(hasEyeData(form[k]) ? joinSpaced(cls[i].labels.map((l) => badge(l.cls, l.text))) : [clone('tpl-no-subj')]));
      return tr;
    }));
    return s3;
  }

  function renderExamForm() {
    const c = getCustomer(); const is = computeIssues(); const blocks = blockIssues(is);
    const sm = STATUS_META[form.status] || STATUS_META.DRAFT;
    const f = document.createDocumentFragment();
    const head = clone('tpl-exam-head');
    bind(head, { count: customers.length, name: c.name, ageLine: `${c.age} tuổi · ${c.phone}`, note: c.note, status: sm.label, revisionOf: `Bản sửa đổi của ${form.revisionOf}` });
    head.querySelector('[data-bind="status"]').classList.add(sm.cls);
    applyIf(head, { revision: !!form.revisionOf });
    head.querySelector('#custCombo').value = `${c.name} · ${c.phone}`;
    f.append(head);
    if (locked()) f.append(clone('tpl-lock-bar'));
    f.append(renderTypeBar(), renderStepper(is));
    const body = document.createElement('div'); body.className = 'step-body';
    const issuesHere = is.filter((i) => i.step === step);
    if ((showIssues || step === 3) && issuesHere.length && !locked()) {
      const box = first('tpl-issue-box');
      box.querySelector('ul').append(...issuesHere.map((i) => { const li = bind(first('tpl-issue-li'), { msg: i.msg, hint: i.hint }); li.className = `lv-${i.level}`; return li; }));
      body.append(box);
    }
    body.append(step === 1 ? renderStep1() : step === 2 ? renderStep2() : renderStep3(is));
    f.append(body);
    const otherBlock = blocks.filter((b) => b.step !== step);
    const nav = clone('tpl-step-nav');
    applyIf(nav, { hasNext: step < 3, canSign: step === 3 && !locked(), otherBlocks: step === 3 && otherBlock.length && !locked() });
    bind(nav, { step, nextLabel: step < 3 ? `Tiếp: ${STEPS[step].title}` : '', otherCount: otherBlock.length });
    nav.querySelector('[data-act="back"]').disabled = step === 1;
    const ul = nav.querySelector('.issue-box ul');
    if (ul) ul.append(...otherBlock.map((i) => { const li = bind(first('tpl-other-li'), { msg: i.msg, goLabel: `Đến bước ${i.step}` }); li.querySelector('[data-step]').dataset.step = i.step; return li; }));
    f.append(nav);
    fillForm(f);
    document.getElementById('examFormPanel').replaceChildren(f);
  }

  /* ---- sự kiện form (ủy quyền) ---- */
  function applyType(t) {
    form.type = t;
    const age = getCustomer().age;
    form.source = t === 'EXTERNAL' ? 'EXTERNAL_RX' : 'IN_STORE';
    form.autoref.skip = t === 'EXTERNAL';
    if (t === 'MULTI') form.purpose = 'PROGRESSIVE';
    else if (['PROGRESSIVE', 'OFFICE'].includes(form.purpose) && t !== 'MULTI') form.purpose = 'DISTANCE';
    form.validityMonths = t === 'KID' || age < 18 ? 6 : 12;
    if (t !== 'EXTERNAL') form.cylConvention = 'MINUS';
    step = t === 'EXTERNAL' ? 1 : step;
    showToast(`Đã đổi loại khám: ${EXAM_TYPES[t].label}. Trường không cần thiết được ẩn.`);
  }
  function commit(el) {
    const p = el.dataset.k; const kind = el.dataset.kind; let v = el.value;
    if (kind === 'dio') { const n = roundQuarter(v); if (Number(v) !== n && v !== '') showToast(`Làm tròn về bước 0.25 D: ${fmtD(n)}`); v = n;
      if (/\.cyl$/.test(p) && n === 0) setPath(form, p.replace('cyl', 'axis'), ''); }
    else if (kind === 'axis') v = v === '' ? '' : Math.min(180, Math.max(1, Math.round(Number(v))));
    else if (kind === 'num') v = v === '' ? '' : Number(v);
    else if (kind === 'int') v = Number(v);
    else if (kind === 'bool') v = el.checked;
    else if (kind === 'boolInv') v = !el.checked;
    else if (kind === 'conv') { setPath(form, p, v); return; }
    else if (kind === 'scale') { const from = form.vaScale; Object.keys(form.va).forEach((k) => { if (form.va[k]) form.va[k] = convertVa(form.va[k], from, v); }); form.vaScale = v; return; }
    else if (kind === 'purpose') { setPath(form, p, v); return; }
    setPath(form, p, v);
    if (/^(od|os)\./.test(p)) form.subjTouched = true;
    if (/\.cyl$/.test(p)) { const base = p.replace('.cyl', ''); const ax = getPath(form, base + '.axis'); if (roundQuarter(v) !== 0 && ax === '') setPath(form, base + '.axis', ''); }
  }
  const formEl = document.getElementById('examFormPanel');
  formEl.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'examType') { applyType(el.value); renderAll(); return; }
    if (!el.dataset.k) return;
    const keep = el.dataset.k; commit(el); renderExamForm(); renderChartPanel();
    const again = formEl.querySelector(`[data-k="${keep}"]`); if (again && again.type !== 'checkbox') { /* giữ vị trí tab */ }
  });
  formEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step],[data-act]'); if (!b || b.disabled) return;
    if (b.dataset.step) { step = Number(b.dataset.step); showIssues = true; renderExamForm(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const a = b.dataset.act;
    if (a === 'next') { showIssues = true; if (step < 3) step++; renderExamForm(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (a === 'back') { step = Math.max(1, step - 1); renderExamForm(); }
    else if (a === 'skip-autoref') { form.autoref.skip = true; step = 2; showToast('Đã bỏ qua đo máy. Nhập số thử kính trực tiếp ở bước 2.'); renderAll(); }
    else if (a === 'copy-autoref') { ['od', 'os'].forEach((k) => { const s = form.autoref[k]; form[k] = { sph: s.sph, cyl: s.cyl, axis: s.axis, add: form[k].add }; }); form.subjTouched = true; showToast('Đã chép số máy làm điểm xuất phát. Hãy chỉnh theo kết quả thử kính.'); renderAll(); }
    else if (a === 'convert-minus') { ['od', 'os'].forEach((k) => { form[k] = Object.assign(form[k], toMinusCyl(form[k], 'MINUS')); }); showToast('Đã chuyển sang trụ âm.'); renderAll(); }
    else if (a === 'suggest-referral') { form.referralFlag = true; if (!form.referralReason) form.referralReason = 'Thị lực có kính dưới 7/10: khuyến nghị khám bác sĩ nhãn khoa để loại trừ bệnh lý.'; renderExamForm(); }
    else if (a === 'draft') { saveRx('DRAFT'); }
    else if (a === 'sign') startSign();
    else if (a === 'print') openPrintModal();
    else if (a === 'revise') startRevision();
  });

  function startSign() {
    const bl = blockIssues(computeIssues());
    if (bl.length) { showIssues = true; step = bl[0].step; renderExamForm(); showToast('Còn việc cần hoàn tất trước khi ký. Xem danh sách trong khung vàng/đỏ.'); return; }
    openConfirm({
      title: 'Ký toa kính', confirmLabel: 'Ký toa',
      body: bind(clone('tpl-confirm-sign'), { name: CURRENT_USER.name, license: CURRENT_USER.license }),
      acks: ['Tôi xác nhận đây là kết quả đo khúc xạ, không phải chẩn đoán bệnh lý.'],
      onConfirm: () => saveRx('SIGNED')
    });
  }
  function saveRx(status) {
    const c = getCustomer();
    if (status === 'DRAFT') { c.defaultForm = deepClone(form); showToast('Đã lưu nháp (chưa có giá trị pháp lý, sửa tự do).'); return; }
    if (form.revisionOf) { const old = c.history.find((x) => x.id === form.revisionOf); if (old) old.status = 'SUPERSEDED'; }
    const conv = form.cylConvention;
    const od = Object.assign({}, toMinusCyl(form.od, conv), { add: form.od.add });
    const os = Object.assign({}, toMinusCyl(form.os, conv), { add: form.os.add });
    const id = `RX-2026-${String(++rxSeq).padStart(3, '0')}`;
    c.history.unshift({ id, version: form.revisionOf ? 2 : 1, date: TODAY, expiresAt: addMonths(TODAY, form.validityMonths), status: 'SIGNED', source: form.source, cylConvention: 'MINUS', purpose: form.purpose,
      signer: `${CURRENT_USER.name} (${CURRENT_USER.license})`, od, os, pdOd: Number(form.pdOd) || 0, pdOs: Number(form.pdOs) || 0, vaScale: form.vaScale, binocularVa: form.va.bino, referralFlag: form.referralFlag });
    form.status = 'SIGNED'; form.signedId = id;
    c.defaultForm = deepClone(form);
    showToast(`Đã ký toa ${id}. Toa chuyển sang bất biến.`); renderAll();
  }
  function startRevision() {
    const c = getCustomer(); const cur = c.history.find((x) => x.id === form.signedId) || c.history[0];
    openConfirm({ title: 'Tạo bản sửa đổi toa', confirmLabel: 'Tạo bản sửa đổi',
      body: bind(clone('tpl-confirm-revise'), { id: cur.id }), reasonLabel: 'Lý do sửa đổi (bắt buộc)', reasonPlaceholder: 'Ví dụ: nhập nhầm trục mắt trái',
      onConfirm: (reason) => { form.status = 'DRAFT'; form.revisionOf = cur.id; form.revisionReason = reason; step = 2; showToast('Đã mở bản sửa đổi ở dạng nháp. Cần ký lại.'); renderAll(); } });
  }

  /* ---- biểu đồ SE + lịch sử (PRJ-002) ---- */
  function seSeries() {
    const c = getCustomer();
    const pts = c.history.filter((h) => h.status !== 'CANCELLED').slice().reverse().map((h) => ({
      date: h.date, label: h.date.slice(0, 7).split('-').reverse().join('/'), od: calcSE(toMinusCyl(h.od, h.cylConvention)), os: calcSE(toMinusCyl(h.os, h.cylConvention)), draft: false }));
    if (!locked() && (form.subjTouched || hasEyeData(form.autoref.od))) {
      const src = form.subjTouched ? form : { cylConvention: 'MINUS', od: form.autoref.od, os: form.autoref.os };
      pts.push({ date: TODAY, label: 'Nay', od: calcSE(toMinusCyl(src.od, src.cylConvention || 'MINUS')), os: calcSE(toMinusCyl(src.os, src.cylConvention || 'MINUS')), draft: true });
    }
    return pts;
  }
  function renderChartPanel() {
    const pts = seSeries(); const W = 520, H = 220, P = { l: 44, r: 16, t: 14, b: 34 };
    const el = document.getElementById('chartPanel');
    if (pts.length < 2) { el.replaceChildren(clone('tpl-chart-empty')); return; }
    const vals = pts.flatMap((p) => [p.od, p.os]); let lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5); if (hi - lo < 2) hi = lo + 2;
    const x = (i) => P.l + (i * (W - P.l - P.r)) / (pts.length - 1), y = (v) => P.t + ((hi - v) * (H - P.t - P.b)) / (hi - lo);
    const firstPt = pts[0], last = pts[pts.length - 1];
    const yrs = Math.max(0.1, (new Date(last.date) - new Date(firstPt.date)) / 31557600000);
    const rate = (((last.od + last.os) / 2) - ((firstPt.od + firstPt.os) / 2)) / yrs;
    const rateTxt = Math.abs(rate) < 0.1 ? 'ổn định' : `${rate < 0 ? 'cận tăng' : 'viễn tăng'} khoảng ${Math.abs(rate).toFixed(2)} D/năm`;
    const f = applyIf(clone('tpl-chart'), { kidFlag: getCustomer().age < 18 && rate < -0.5 });
    bind(f, { summary: `Từ ${firstPt.label} đến ${last.label}: trung bình hai mắt ${rateTxt}. Chấm rỗng là kết quả đang nhập chưa ký.` });
    const svg = f.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const marks = clone('tpl-se-marks');
    const add = (tag, data) => svg.append(bind(marks.querySelector(tag).cloneNode(true), data));
    for (let g = lo; g <= hi; g++) {
      add('line', { left: P.l, right: W - P.r, y: y(g) });
      add('text', { x: P.l - 6, y: y(g) + 4, anchor: 'end',
        label: (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g).toFixed(1) });
    }
    pts.forEach((p, i) => add('text', { x: x(i), y: H - 12, anchor: 'middle', label: p.label }));
    for (const k of ['od', 'os']) {
      add('polyline', { cls: 'ln ' + k, points: pts.map((p, i) => `${x(i)},${y(p[k])}`).join(' ') });
      pts.forEach((p, i) => add('circle', {
        x: x(i), y: y(p[k]), r: p.draft ? 5 : 3.5, cls: 'dt ' + k + (p.draft ? ' draft' : ''),
        title: `${p.label} · ${k.toUpperCase()} SE ${fmtD(p[k])}`
      }));
    }
    el.replaceChildren(f);
  }
  function renderHistoryPanel() {
    const c = getCustomer();
    const f = bind(clone('tpl-history'), { title: `Lịch sử toa (${c.history.length})` });
    f.querySelector('ul').append(...(c.history.length ? c.history.map((h) => {
      const sm = STATUS_META[h.status] || STATUS_META.DRAFT;
      const li = applyIf(first('tpl-hist-item'), { expired: h.expiresAt < TODAY, referral: h.referralFlag, odAdd: h.od.add });
      bind(li, { id: h.id, date: h.date.split('-').reverse().join('/'), status: sm.label, odAdd: `ADD ${fmtD(h.od.add)}`, signer: h.signer });
      li.querySelector('[data-bind="status"]').classList.add(sm.cls);
      slot(li, 'od', eyeLine(toMinusCyl(h.od, h.cylConvention)));
      slot(li, 'os', eyeLine(toMinusCyl(h.os, h.cylConvention)));
      return li;
    }) : [clone('tpl-hist-empty')]));
    document.getElementById('historyPanel').replaceChildren(f);
  }

  /* ---- hộp thoại ---- */
  let confirmState = null;
  function openConfirm({ title, body, acks = [], reasonLabel = '', reasonPlaceholder = '', confirmLabel = 'Xác nhận', onConfirm }) {
    confirmState = { onConfirm };
    document.getElementById('confirmTitle').textContent = title;
    const f = document.createDocumentFragment();
    f.append(body, ...acks.map((a, i) => { const lab = first('tpl-ack'); lab.querySelector('input').dataset.i = i; lab.querySelector('span').textContent = a; return lab; }));
    if (reasonLabel) { const r = bind(clone('tpl-confirm-reason'), { label: reasonLabel }); r.querySelector('textarea').placeholder = reasonPlaceholder; f.append(r); }
    document.getElementById('confirmBody').replaceChildren(f);
    const ok = document.getElementById('confirmOkBtn'); ok.textContent = confirmLabel;
    const upd = () => { const allAck = [...document.querySelectorAll('.ack-cb')].every((c) => c.checked); const r = document.getElementById('confirmReason'); ok.disabled = !allAck || (r && !r.value.trim()); };
    document.getElementById('confirmBody').oninput = upd; document.getElementById('confirmBody').onchange = upd; upd();
    document.getElementById('confirmBackdrop').classList.remove('hidden'); document.getElementById('confirmModal').classList.remove('hidden');
  }
  function closeConfirm() { confirmState = null; document.getElementById('confirmBackdrop').classList.add('hidden'); document.getElementById('confirmModal').classList.add('hidden'); }
  function openPrintModal() {
    const c = getCustomer(); const conv = form.cylConvention; const m = ['od', 'os'].map((k) => toMinusCyl(form[k], conv));
    const cls = m.map((e) => classifyEye(e, 'MINUS'));
    const d = (s) => String(s).split('-').reverse().join('/');
    const val = (v) => (v === '' || v == null ? '—' : String(v));
    const sc = VA_SCALES[form.vaScale];
    const signed = locked();
    const sm = STATUS_META[form.status] || STATUS_META.DRAFT;
    const rxCode = signed && form.id ? form.id : 'Nháp';
    const fr = SAMPLE_FRAMES.find((f) => f.id === form.fitting.frameId);
    const eyeTbl = (src, withAdd) => {
      const t = first('tpl-pd-eye-table');
      if (!withAdd) t.querySelector('[data-add]').remove();
      t.querySelector('tbody').append(...['od', 'os'].map((k, i) => {
        const e = src(k, i), tr = first('tpl-pd-eye-row');
        bind(tr, { eye: k === 'od' ? 'Phải (OD)' : 'Trái (OS)', sph: fmtD(e.sph), cyl: fmtD(e.cyl), axis: e.cyl ? e.axis + '°' : '—', add: fmtD(form[k].add) });
        if (!withAdd) tr.querySelector('[data-add]').remove();
        return tr;
      }));
      return t;
    };
    const doc = clone('tpl-print-doc');
    applyIf(doc, {
      external: isExternal(), autorefOn: !form.autoref.skip && (hasEyeData(form.autoref.od) || hasEyeData(form.autoref.os)), showK: showK(),
      habOn: form.habitual.has && (hasEyeData(form.habitual.od) || hasEyeData(form.habitual.os)), showAdd: showAdd(), prismOn: form.prism.on, prismWhy: form.prism.justification,
      showFitting: showFitting(), showPh: !!(form.va.odPh || form.va.osPh), aniso: Math.abs(cls[0].se - cls[1].se) >= 2, referralOn: form.referralFlag, hasNote: form.note, signed
    });
    bind(doc, {
      rxCode, today: d(TODAY), customer: `${c.name} · ${c.age} tuổi`, phone: c.phone, type: EXAM_TYPES[form.type].label, purpose: PURPOSES[form.purpose],
      source: `${form.hospitalName || '—'} · trụ ${form.cylConvention === 'PLUS' ? 'dương (+CYL), đã quy đổi sang trụ âm' : 'âm (−CYL)'}`,
      kOd: `${val(form.autoref.k.k1od)} / ${val(form.autoref.k.k2od)}`, kOs: `${val(form.autoref.k.k1os)} / ${val(form.autoref.k.k2os)}`,
      noAutoref: isExternal() ? 'Toa ngoài, không đo máy đối chiếu.' : 'Không đo máy (đã bỏ qua bước này).',
      pdPair: `${val(form.pdOd)} / ${val(form.pdOs)} mm`, pdSum: isNum(form.pdOd) && isNum(form.pdOs) ? (Number(form.pdOd) + Number(form.pdOs)).toFixed(1) + ' mm' : '—',
      pdNear: isNum(form.pdNear) ? form.pdNear + ' mm' : '—',
      nearCalc: `OD ${fmtD(Number(form.od.sph || 0) + Number(form.od.add || 0))} · OS ${fmtD(Number(form.os.sph || 0) + Number(form.os.add || 0))}`,
      prism: `OD ${form.prism.od ?? ''}Δ · OS ${form.prism.os ?? ''}Δ · đáy ${form.prism.base ?? ''}`, prismWhy: form.prism.justification,
      frame: fr ? fr.label : 'Chưa chọn gọng',
      fitting: `BVD ${form.fitting.bvd ?? ''} mm · nghiêng ${form.fitting.panto ?? ''}° · ôm ${form.fitting.wrap ?? ''}°${form.fitting.ocHeight !== '' ? ' · cao tâm ' + (form.fitting.ocHeight ?? '') + ' mm' : ''}`,
      scale: `(thang ${sc.label})`,
      odU: val(form.va.odU), odB: val(form.va.odB), odPh: val(form.va.odPh), osU: val(form.va.osU), osB: val(form.va.osB), osPh: val(form.va.osPh), binoU: val(form.va.binoU), bino: val(form.va.bino),
      referral: form.referralReason || '—', validity: form.validityMonths, expires: d(addMonths(TODAY, form.validityMonths)), status: sm.label, note: form.note,
      signer: CURRENT_USER.name, license: CURRENT_USER.license
    });
    const ar = doc.querySelector('[data-slot="autoref"]'); if (ar) ar.replaceWith(eyeTbl((k) => form.autoref[k], false));
    if (doc.querySelector('[data-slot="habOd"]')) { slot(doc, 'habOd', eyeLine(form.habitual.od)); slot(doc, 'habOs', eyeLine(form.habitual.os)); }
    slot(doc, 'rx', eyeTbl((k, i) => m[i], showAdd()));
    doc.querySelectorAll('.pd-table')[doc.querySelectorAll('.pd-table').length - 1].querySelector('tbody').append(...['od', 'os'].map((k, i) => {
      const has = hasEyeData(form[k]);
      const tr = bind(first('tpl-pd-summary-row'), { eye: k === 'od' ? 'Phải (OD)' : 'Trái (OS)', se: has ? fmtD(cls[i].se) : '—', cls: has ? cls[i].labels.map((l) => l.text).join(' · ') : '—' });
      slot(tr, 'rx', has ? eyeLine(m[i]) : document.createTextNode('—'));
      return tr;
    }));
    document.getElementById('printBody').replaceChildren(doc);
    document.getElementById('printEyebrow').textContent = `PHIẾU ĐO KHÚC XẠ · ${rxCode}`;
    document.getElementById('printFootNote').textContent = signed ? 'Toa đã ký · chỉ xem, không sửa' : 'Bản nháp · chưa ký';
    document.getElementById('printBackdrop').classList.remove('hidden'); document.getElementById('printModal').classList.remove('hidden');
    document.getElementById('printBody').scrollTop = 0;
  }
  function closePrintModal() { document.getElementById('printBackdrop').classList.add('hidden'); document.getElementById('printModal').classList.add('hidden'); }
  function renderCustomerSelector() {
    document.querySelectorAll('#quickCasePills .pill').forEach((b) => b.classList.toggle('active', b.dataset.case === activeId));
  }
  // Sidebar, header (tìm nhanh ⌘K, Đơn mới, Zalo, vai trò) dùng part chung trong ../00-layout.
  // Combobox chọn khách: ủy quyền sự kiện vì form được vẽ lại mỗi lần đổi bước
  let comboIdx = -1;
  const comboEls = () => ({ inp: document.getElementById('custCombo'), list: document.getElementById('custComboList') });
  function comboMatches(q) {
    const s = q.trim().toLowerCase();
    return customers.filter((c) => !s || c.name.toLowerCase().includes(s) || c.phone.replace(/\s/g, '').includes(s.replace(/\s/g, '')) || c.id.toLowerCase().includes(s)).slice(0, 6);
  }
  function comboOpen(q) {
    const { inp, list } = comboEls(); const m = comboMatches(q); comboIdx = m.length ? 0 : -1;
    list.replaceChildren(...(m.length ? m.map((c, i) => { const o = bind(first('tpl-combo-opt'), { name: c.name, meta: `${c.age} tuổi · ${c.phone}`, id: c.id }); o.dataset.id = c.id; o.classList.toggle('on', i === 0); return o; }) : [clone('tpl-combo-empty')]));
    list.classList.remove('hidden'); inp.setAttribute('aria-expanded', 'true');
  }
  function comboClose() { const { inp, list } = comboEls(); if (!list) return; list.classList.add('hidden'); inp.setAttribute('aria-expanded', 'false'); }
  const examPanel = document.getElementById('examFormPanel');
  examPanel.addEventListener('focusin', (e) => { if (e.target.id === 'custCombo') { e.target.select(); comboOpen(''); } });
  examPanel.addEventListener('input', (e) => { if (e.target.id === 'custCombo') comboOpen(e.target.value); });
  examPanel.addEventListener('mousedown', (e) => {
    const o = e.target.closest('.combo-opt'); if (o) { e.preventDefault(); selectCustomer(o.dataset.id); renderAll(); return; }
    if (e.target.id === 'custComboClear') { e.preventDefault(); const { inp } = comboEls(); inp.value = ''; inp.focus(); comboOpen(''); }
  });
  examPanel.addEventListener('focusout', (e) => { if (e.target.id === 'custCombo') { comboClose(); const c = getCustomer(); e.target.value = `${c.name} · ${c.phone}`; } });
  examPanel.addEventListener('keydown', (e) => {
    if (e.target.id !== 'custCombo') return;
    const opts = [...document.querySelectorAll('#custComboList .combo-opt')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!opts.length) return; comboIdx = (comboIdx + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.classList.toggle('on', i === comboIdx)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (opts[comboIdx]) { selectCustomer(opts[comboIdx].dataset.id); renderAll(); } }
    else if (e.key === 'Escape') { e.stopPropagation(); comboClose(); e.target.blur(); }
  });
  document.querySelectorAll('#quickCasePills .pill').forEach((b) => { b.onclick = () => selectCustomer(b.dataset.case); });
  document.getElementById('closePrintBtn').onclick = closePrintModal;
  document.getElementById('closePrintBtn2').onclick = closePrintModal;
  document.getElementById('printBackdrop').onclick = closePrintModal;
  document.getElementById('doPrintBtn').onclick = () => window.print();
  document.getElementById('doPrintBtn2').onclick = () => window.print();
  document.getElementById('confirmCancelBtn').onclick = closeConfirm;
  document.getElementById('confirmBackdrop').onclick = closeConfirm;
  document.getElementById('confirmOkBtn').onclick = () => { if (!confirmState) return; const r = document.getElementById('confirmReason'); const fn = confirmState.onConfirm; const reason = r ? r.value.trim() : ''; closeConfirm(); if (fn) fn(reason); };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closePrintModal(); if (confirmState) closeConfirm(); }
  });

  function renderAll() { renderCustomerSelector(); renderExamForm(); renderChartPanel(); renderHistoryPanel(); }
  // Hỗ trợ xem nhanh trạng thái khi review: #case=CUS-02&step=3&type=MULTI
  const hp = new URLSearchParams(location.hash.slice(1));
  selectCustomer(hp.get('case') || 'CUS-01');
  if (hp.get('type')) { applyType(hp.get('type')); }
  if (hp.get('step')) { step = Number(hp.get('step')); showIssues = true; }
  renderAll();
})();
