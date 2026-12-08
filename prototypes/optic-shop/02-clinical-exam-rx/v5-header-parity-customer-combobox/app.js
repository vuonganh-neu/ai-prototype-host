(() => {
  'use strict';

  const CERTIFIED_SIGNERS = [
    { id: 'STF-01', name: 'KTV Nguyễn Thu Hà', license: 'CCHN 004821/BYT-KX' },
    { id: 'STF-02', name: 'CN Khúc xạ Trần Đức Minh', license: 'CCHN 005192/BYT-KX' },
    { id: 'STF-03', name: 'BS CK1 Lê Hải Yến (Cố vấn)', license: 'CCHN 001934/BYT-NH' }
  ];

  const SAMPLE_FRAMES = [
    { id: 'FRM-01', label: 'Sabae Titanium tròn (49-20-145 · Cao B = 44 mm · ED 52)', bMm: 44, edMm: 52, rimType: 'FULL_RIM' },
    { id: 'FRM-02', label: 'Silhouette Minimal X (52-18-145 · Cao B = 36 mm · Không viền)', bMm: 36, edMm: 54, rimType: 'RIMLESS' },
    { id: 'FRM-03', label: 'Gọng nửa viền mảnh (53-17-140 · Cao B = 28 mm · Hẹp)', bMm: 28, edMm: 55, rimType: 'SEMI_RIMLESS' }
  ];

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

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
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
  const E = (sph, cyl, axis, add = 0) => ({ sph, cyl, axis, add });

  function seedCustomers() {
    const mk = (id, name, age, phone, note, type, patch, history) => {
      const f = Object.assign(newForm(type, age), patch);
      return { id, name, age, phone, note, defaultForm: f, history };
    };
    const h = (id, date, exp, od, os, extra = {}) => Object.assign({
      id, version: 1, date, expiresAt: exp, status: 'LOCKED_FOR_LAB', source: 'IN_STORE', cylConvention: 'MINUS', purpose: 'DISTANCE',
      signer: 'KTV Nguyễn Thu Hà (CCHN 004821/BYT-KX)', od, os, pdOd: 31.5, pdOs: 31.0, vaScale: 'DECIMAL_VN', binocularVa: '10/10', referralFlag: false
    }, extra);
    return [
      mk('CUS-01', 'Nguyễn Minh Anh', 27, '0912 456 789', 'Nhân viên thiết kế, làm việc màn hình > 9 giờ/ngày', 'SINGLE', {
        habitual: { has: true, od: E(-2.75, -0.75, 180), os: E(-2.25, -0.5, 5) },
        autoref: { skip: false, od: E(-3.25, -1.0, 178), os: E(-2.75, -0.75, 5), k: { k1od: '', k2od: '', k1os: '', k2os: '' } }
      }, [
        h('RX-2026-081', '2026-05-12', '2027-05-12', E(-2.75, -0.75, 180), E(-2.25, -0.5, 5)),
        h('RX-2025-044', '2025-04-18', '2026-04-18', E(-2.25, -0.5, 175), E(-2.0, -0.5, 10)),
        h('RX-2024-019', '2024-03-10', '2025-03-10', E(-1.75, -0.5, 175), E(-1.5, -0.25, 10), { signer: 'CN Khúc xạ Trần Đức Minh (CCHN 005192/BYT-KX)' })
      ]),
      mk('CUS-02', 'Phạm Quang Huy', 54, '0983 221 904', 'Viễn thị kèm lão thị, cần kính đa tròng để lái xe và đọc tài liệu', 'MULTI', {
        autoref: { skip: false, od: E(1.5, -0.5, 90), os: E(1.25, -0.5, 85), k: { k1od: '', k2od: '', k1os: '', k2os: '' } },
        fitting: { frameId: 'FRM-01', bvd: 12, panto: 10, wrap: 5, segHeight: '', ocHeight: '' }
      }, [
        h('RX-2025-112', '2025-09-20', '2026-09-20', E(1.0, -0.5, 90, 1.5), E(0.75, -0.5, 85, 1.5), { purpose: 'PROGRESSIVE', signer: 'CN Khúc xạ Trần Đức Minh (CCHN 005192/BYT-KX)', pdOd: 33.0, pdOs: 32.5 })
      ]),
      mk('CUS-03', 'Trần Thị Bích Ngọc', 38, '0904 778 312', 'Mang toa Bệnh viện Mắt TW (ghi trụ dương +CYL), có lăng kính, hai mắt lệch độ', 'EXTERNAL', {
        hospitalName: 'Bệnh viện Mắt Trung ương', cylConvention: 'PLUS',
        od: E(-5.5, 1.5, 85), os: E(-2.25, 0.75, 95), subjTouched: true, pdOd: 31.0, pdOs: 31.0,
        prism: { on: true, od: 1.5, os: 0, base: 'BI', justification: 'Theo toa BV: lác ẩn ngoài khi nhìn gần, khách mỏi mắt và song thị nhẹ khi đọc lâu.' },
        va: { odU: '1/10', osU: '3/10', odB: '6/10', osB: '10/10', odPh: '8/10', osPh: '', binoU: '3/10', bino: '8/10' },
        referralFlag: true, referralReason: 'BCVA mắt phải 6/10 (dưới 7/10), hai mắt lệch khúc xạ ≥ 2.00 D: khuyến nghị tái khám bác sĩ nhãn khoa.'
      }, [
        h('RX-2025-204', '2025-07-02', '2026-07-02', E(-3.75, -1.5, 175), E(-1.5, -0.75, 5), { source: 'EXTERNAL_RX', pdOd: 31.0, pdOs: 31.0, binocularVa: '8/10', referralFlag: true, signer: 'BS CK1 Lê Hải Yến (CCHN 001934/BYT-NH)' })
      ]),
      mk('CUS-04', 'Lê Gia Bảo', 12, '0977 305 118 (phụ huynh)', 'Học sinh lớp 6, hay nheo mắt nhìn bảng, bố mẹ đều cận', 'KID', {
        habitual: { has: true, od: E(-1.0, 0, ''), os: E(-0.75, 0, '') },
        autoref: { skip: false, od: E(-1.75, -0.25, 170), os: E(-1.5, -0.25, 10), k: { k1od: '', k2od: '', k1os: '', k2os: '' } }
      }, [
        h('RX-2026-009', '2026-02-03', '2026-08-03', E(-1.0, 0, ''), E(-0.75, 0, ''), { signer: 'KTV Nguyễn Thu Hà (CCHN 004821/BYT-KX)', pdOd: 29.5, pdOs: 29.5, status: 'SIGNED' }),
        h('RX-2025-071', '2025-07-20', '2026-01-20', E(-0.5, 0, ''), E(-0.5, 0, ''), { pdOd: 29.5, pdOs: 29.5 })
      ])
    ];
  }

  let customers = seedCustomers();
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

  /* ---- bộ dựng trường ---- */
  const idFor = (p) => 'f-' + p.replace(/\./g, '-');
  function numInput(path, label, o = {}) {
    const v = getPath(form, path);
    const dis = locked() || o.disabled ? 'disabled' : '';
    return `<div class="field"><label for="${idFor(path)}">${label}${o.unit ? ` <span class="unit">${o.unit}</span>` : ''}</label>
      <input class="input mono" id="${idFor(path)}" type="number" data-k="${path}" data-kind="${o.kind || 'num'}" step="${o.step || 0.25}" ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''} value="${esc(v)}" ${o.ph ? `placeholder="${o.ph}"` : ''} ${dis} />
      ${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`;
  }
  function cell(path, aria, o = {}) {
    const v = getPath(form, path);
    const dis = locked() || o.disabled ? 'disabled' : '';
    return `<input class="input mono cell-in" type="number" aria-label="${aria}" data-k="${path}" data-kind="${o.kind || 'num'}" step="${o.step || 0.25}" ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''} value="${esc(v)}" ${dis} />`;
  }
  function eyeTable(base, { axisNeeds = true, add = false, kind = 'rx' } = {}) {
    const row = (k, name, tag) => {
      const pre = base ? base + '.' : ''; const e = getPath(form, `${pre}${k}`);
      const noCyl = roundQuarter(e.cyl) === 0;
      return `<tr><th scope="row"><span class="eye-tag">${tag}</span> ${name}</th>
        <td data-label="SPH (cầu)">${cell(`${pre}${k}.sph`, `SPH ${name}`, { kind: 'dio' })}</td>
        <td data-label="CYL (trụ)">${cell(`${pre}${k}.cyl`, `CYL ${name}`, { kind: 'dio' })}</td>
        <td data-label="AXIS (trục)">${cell(`${pre}${k}.axis`, `Trục ${name}`, { kind: 'axis', step: 1, min: 1, max: 180, disabled: noCyl })}</td>
        ${add ? `<td data-label="ADD (cộng)">${cell(`${pre}${k}.add`, `ADD ${name}`, { kind: 'dio', min: 0 })}</td>` : ''}</tr>`;
    };
    return `<div class="table-scroll"><table class="rx-table stack"><thead><tr><th scope="col">Mắt</th><th scope="col">SPH (D)</th><th scope="col">CYL (D)</th><th scope="col">AXIS (°)</th>${add ? '<th scope="col">ADD (D)</th>' : ''}</tr></thead>
      <tbody>${row('od', 'phải', 'OD')}${row('os', 'trái', 'OS')}</tbody></table></div>`;
  }
  function vaSelect(path, label, opts = {}) {
    const v = getPath(form, path); const sc = VA_SCALES[form.vaScale];
    return `<div class="field"><label for="${idFor(path)}">${label}</label>
      <select class="select" id="${idFor(path)}" data-k="${path}" data-kind="va" ${locked() ? 'disabled' : ''}>
        <option value="">Chọn mức thị lực…</option>${sc.options.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      ${opts.hint ? `<div class="hint">${opts.hint}</div>` : ''}</div>`;
  }
  function note(kind, html) { return `<div class="note note-${kind}" role="note">${html}</div>`; }

  /* ---- các bước ---- */
  function renderTypeBar() {
    return `<fieldset class="type-bar" ${locked() ? 'disabled' : ''}><legend>Loại khám <span class="muted-xs">(quyết định bước và trường hiển thị)</span></legend>
      <div class="chip-row">${Object.entries(EXAM_TYPES).map(([k, t]) => `<label class="chip ${form.type === k ? 'on' : ''}"><input type="radio" name="examType" value="${k}" ${form.type === k ? 'checked' : ''} /><span>${t.label}</span></label>`).join('')}</div>
      <p class="hint type-hint">${EXAM_TYPES[form.type].hint}</p></fieldset>`;
  }

  function renderStepper(is) {
    return `<ol class="flow-steps" aria-label="Các bước khám">${STEPS.map((s) => {
      const st = stepState(s.id, is);
      const title = isExternal() && s.id === 1 ? 'Tiếp nhận toa ngoài' : s.title;
      const mark = st === 'done' ? '✓' : st === 'skip' ? '–' : s.id;
      return `<li><button type="button" class="flow-step ${step === s.id ? 'current' : ''} st-${st}" data-step="${s.id}" ${step === s.id ? 'aria-current="step"' : ''}>
        <span class="step-dot" aria-hidden="true">${mark}</span><span class="step-txt"><strong>${title}</strong><small>${st === 'skip' ? 'Đã bỏ qua' : s.sub}</small></span></button></li>`;
    }).join('')}</ol>`;
  }

  function renderStep1() {
    if (isExternal()) {
      const plusAny = ['od', 'os'].some((k) => roundQuarter(form[k].cyl) > 0);
      return `<div class="block-card"><h3 class="block-title">Nguồn toa và quy ước dấu trụ</h3>
        ${note('info', '<strong>Làm trước tiên:</strong> xem toa gốc ghi trụ (CYL) dương hay âm. Toa bệnh viện thường ghi trụ dương; Lab của cửa hàng nhận trụ âm. Chọn đúng quy ước rồi mới nhập số ở bước 2.')}
        <div class="grid-2"><div class="field"><label for="f-hospitalName">Nơi cấp toa</label><input class="input" id="f-hospitalName" data-k="hospitalName" data-kind="text" value="${esc(form.hospitalName)}" placeholder="Ví dụ: Bệnh viện Mắt Trung ương" ${locked() ? 'disabled' : ''} /></div>
        <div class="field"><label for="f-cylConvention">Toa gốc ghi trụ</label><select class="select" id="f-cylConvention" data-k="cylConvention" data-kind="conv" ${locked() ? 'disabled' : ''}>
          <option value="MINUS" ${form.cylConvention === 'MINUS' ? 'selected' : ''}>Trụ âm (−CYL)</option><option value="PLUS" ${form.cylConvention === 'PLUS' ? 'selected' : ''}>Trụ dương (+CYL)</option></select></div></div>
        ${form.cylConvention === 'PLUS' ? `<div class="note note-warn">Đang nhập theo trụ dương. Ở bước 2 hệ thống hiển thị song song dạng trụ âm (dạng Lab nhận).</div>` : ''}
        ${plusAny && form.cylConvention === 'MINUS' ? note('err', 'Có CYL dương nhưng quy ước đang là trụ âm. <button type="button" class="btn btn-secondary btn-sm" data-act="convert-minus">Chuyển sang trụ âm</button>') : ''}
        <p class="muted-xs">Khách mang toa ngoài không cần đo máy. Nếu cần kiểm tra lại số, mở khung dưới.</p>
        <label class="chip ${form.autoref.skip ? '' : 'on'}"><input type="checkbox" data-k="autoref.skip" data-kind="boolInv" ${form.autoref.skip ? '' : 'checked'} ${locked() ? 'disabled' : ''} /><span>Vẫn đo máy để đối chiếu với toa ngoài</span></label></div>
        ${form.autoref.skip ? '' : renderAutorefBlock()}`;
    }
    return renderAutorefBlock();
  }
  function renderAutorefBlock() {
    const sh = form.autoref;
    return `<div class="block-card"><div class="block-head"><h3 class="block-title">Số đo máy tự động (autorefractor)</h3>
        ${locked() ? '' : `<button type="button" class="btn btn-secondary btn-sm" data-act="skip-autoref">${isExternal() ? 'Không cần đối chiếu' : 'Bỏ qua bước này (máy hỏng, khách không hợp tác, trẻ nhỏ)'}</button>`}</div>
      ${note('info', 'Nhập đúng số in trên phiếu máy, 3 lần đo lấy trung bình nếu máy có. Đây chỉ là <strong>điểm xuất phát</strong>, chưa phải toa kính.')}
      ${eyeTable('autoref', {})}
      ${showK() ? `<div class="grid-4 k-grid">${numInput('autoref.k.k1od', 'K1 mắt phải', { step: 0.25, unit: 'D', ph: '43.00' })}${numInput('autoref.k.k2od', 'K2 mắt phải', { step: 0.25, unit: 'D', ph: '44.25' })}${numInput('autoref.k.k1os', 'K1 mắt trái', { step: 0.25, unit: 'D', ph: '43.00' })}${numInput('autoref.k.k2os', 'K2 mắt trái', { step: 0.25, unit: 'D', ph: '44.25' })}</div>` : ''}
      <details class="more" ${form.habitual.has ? 'open' : ''}><summary>Khách đang đeo kính? Ghi số kính cũ (đo bằng máy đo tròng)</summary>
        <label class="chip ${form.habitual.has ? 'on' : ''}"><input type="checkbox" data-k="habitual.has" data-kind="bool" ${form.habitual.has ? 'checked' : ''} ${locked() ? 'disabled' : ''} /><span>Có kính đang đeo</span></label>
        ${form.habitual.has ? eyeTable('habitual', {}) : '<p class="muted-xs">Giúp so sánh độ cũ/mới và giải thích khi khách thấy chênh.</p>'}</details>
      ${form.type === 'KID' ? note('warn', 'Trẻ em: máy đo không liệt điều tiết có thể ra cận hơn thực tế. Nếu nghi cận giả, lác hoặc nhược thị, khuyến nghị chuyển bác sĩ nhãn khoa (giả định chờ KTV xác nhận).') : ''}
      <p class="muted-xs">Không đo nhãn áp, soi đáy mắt hay đo chuyên sâu tại đây: các phép đó thuộc cơ sở khám bệnh. Khi nghi ngờ, dùng cờ chuyển tuyến ở bước 3.</p></div>`;
  }

  function renderStep2() {
    const conv = form.cylConvention;
    const minus = ['od', 'os'].map((k) => toMinusCyl(form[k], conv));
    const srcBtn = !form.autoref.skip && (hasEyeData(form.autoref.od) || hasEyeData(form.autoref.os)) && !locked()
      ? `<button type="button" class="btn btn-secondary btn-sm" data-act="copy-autoref">Lấy số từ máy</button>` : '';
    const parallel = conv === 'PLUS' ? `<div class="parallel"><strong>Dạng trụ âm (Lab nhận):</strong> OD ${eyeLine(minus[0])} · OS ${eyeLine(minus[1])}</div>` : '';
    const purposeOpts = form.type === 'MULTI' ? ['PROGRESSIVE', 'OFFICE', 'READING'] : ['DISTANCE', 'READING', 'SUNGLASSES_RX', 'PROGRESSIVE', 'OFFICE'];
    const fr = SAMPLE_FRAMES.find((f) => f.id === form.fitting.frameId);
    return `<div class="block-card"><div class="block-head"><h3 class="block-title">Số thử kính (chủ quan)</h3>${srcBtn}</div>
      ${note('info', 'Từ số máy, thử kính cho từng mắt đến khi khách nhìn rõ và thoải mái nhất. Ghi <strong>số cuối cùng khách chấp nhận</strong>. Bước nhảy 0.25 D; có trụ thì phải có trục.')}
      ${eyeTable('', { add: showAdd(), kind: 'rx' })}
      ${parallel}
      <div class="grid-2"><div class="field"><label for="f-purpose">Mục đích dùng kính</label><select class="select" id="f-purpose" data-k="purpose" data-kind="purpose" ${locked() ? 'disabled' : ''}>${purposeOpts.map((p) => `<option value="${p}" ${form.purpose === p ? 'selected' : ''}>${PURPOSES[p]}</option>`).join('')}</select><div class="hint">Lab và bước chọn tròng dùng mục này.</div></div>
      ${showAdd() ? `<div class="field"><label>Độ nhìn gần thực tế (tự tính)</label><div class="calc-box mono">OD ${fmtD(Number(form.od.sph || 0) + Number(form.od.add || 0))} · OS ${fmtD(Number(form.os.sph || 0) + Number(form.os.add || 0))}</div><div class="hint">= SPH + ADD, chỉ đọc.</div></div>` : ''}</div></div>

      <div class="block-card"><h3 class="block-title">Khoảng cách đồng tử (PD)</h3>
        <div class="grid-3">${numInput('pdOd', 'PD mắt phải', { step: 0.5, unit: 'mm', min: 24, max: 40, ph: '31.5', hint: 'Thường 28–35 mm' })}${numInput('pdOs', 'PD mắt trái', { step: 0.5, unit: 'mm', min: 24, max: 40, ph: '31.0' })}
        <div class="field"><label>PD xa tổng</label><div class="calc-box mono">${isNum(form.pdOd) && isNum(form.pdOs) ? (Number(form.pdOd) + Number(form.pdOs)).toFixed(1) + ' mm' : '—'}</div><div class="hint">Tự tính</div></div></div>
        ${showAdd() ? `<div class="grid-3">${numInput('pdNear', 'PD nhìn gần', { step: 0.5, unit: 'mm', min: 48, max: 76, ph: '60.0', hint: 'Nhỏ hơn PD xa tổng' })}</div>` : ''}</div>

      ${showFitting() ? `<div class="block-card"><h3 class="block-title">Thông số lắp đa tròng</h3>
        <div class="grid-2"><div class="field"><label for="f-fitting-frameId">Gọng khách chọn</label><select class="select" id="f-fitting-frameId" data-k="fitting.frameId" data-kind="text" ${locked() ? 'disabled' : ''}><option value="">Chưa chọn gọng</option>${SAMPLE_FRAMES.map((f) => `<option value="${f.id}" ${f.id === form.fitting.frameId ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}</select></div>
        <div class="field"><label>Kiểm tra theo gọng</label><div class="calc-box">${fr ? (fr.bMm < 30 ? '<span class="t-warn">Gọng thấp, cần xác nhận</span>' : 'Phù hợp chiều cao') : '—'}</div></div></div>
        <div class="grid-4">${numInput('fitting.bvd', 'BVD', { step: 1, unit: 'mm', ph: '12' })}${numInput('fitting.panto', 'Góc nghiêng', { step: 1, unit: '°', ph: '9' })}${numInput('fitting.wrap', 'Góc ôm', { step: 1, unit: '°', ph: '5' })}${numInput('fitting.ocHeight', 'Chiều cao tâm', { step: 0.5, unit: 'mm', ph: '21' })}</div>
        <p class="muted-xs">Mặc định BVD 12 mm, nghiêng 9°, ôm 5° khi chưa đo được (giả định chờ KTV xác nhận). Hai tròng mới cần thêm chiều cao đoạn.</p></div>` : ''}

      <details class="more" ${form.prism.on ? 'open' : ''}><summary>Thêm lăng kính (hiếm gặp, ví dụ theo toa bệnh viện)</summary>
        <label class="chip ${form.prism.on ? 'on' : ''}"><input type="checkbox" data-k="prism.on" data-kind="bool" ${form.prism.on ? 'checked' : ''} ${locked() ? 'disabled' : ''} /><span>Toa có lăng kính</span></label>
        ${form.prism.on ? `<div class="grid-4">${numInput('prism.od', 'Lăng kính OD', { step: 0.25, unit: 'Δ', min: 0, max: 15 })}${numInput('prism.os', 'Lăng kính OS', { step: 0.25, unit: 'Δ', min: 0, max: 15 })}
          <div class="field"><label for="f-prism-base">Đáy</label><select class="select" id="f-prism-base" data-k="prism.base" data-kind="text" ${locked() ? 'disabled' : ''}>${BASES.map((b) => `<option ${b === form.prism.base ? 'selected' : ''}>${b}</option>`).join('')}</select></div></div>
          <div class="field"><label for="f-prism-justification">Cơ sở kê lăng kính</label><textarea class="textarea" id="f-prism-justification" data-k="prism.justification" data-kind="text" placeholder="Ví dụ: cover test lác ẩn ngoài nhìn gần, song thị nhẹ khi đọc lâu" ${locked() ? 'disabled' : ''}>${esc(form.prism.justification)}</textarea></div>` : ''}</details>`;
  }

  function eyeLine(e) { return `<span class="mono">${fmtD(e.sph)} / ${fmtD(e.cyl)}${e.cyl ? ' × ' + e.axis + '°' : ''}</span>`; }

  function renderStep3(is) {
    const conv = form.cylConvention;
    const m = ['od', 'os'].map((k) => toMinusCyl(form[k], conv));
    const cls = m.map((e) => classifyEye(e, 'MINUS'));
    const aniso = Math.abs(cls[0].se - cls[1].se) >= 2;
    const lowAny = ['odB', 'osB'].some((k) => lowVa(form.va[k]));
    const exp = addMonths(TODAY, form.validityMonths);
    const defM = getCustomer().age < 18 ? 6 : 12;
    const phField = (k, side) => lowVa(form.va[k]) ? vaSelect(`va.${k === 'odB' ? 'odPh' : 'osPh'}`, `Lỗ kim ${side}`, { hint: 'Chỉ ghi khi thị lực có kính dưới 7/10' }) : '';
    return `<div class="block-card"><div class="block-head"><h3 class="block-title">Thị lực</h3>
        <details class="inline-more"><summary>Đổi thang thị lực</summary><select class="select" aria-label="Thang thị lực" data-k="vaScale" data-kind="scale" ${locked() ? 'disabled' : ''}>${Object.entries(VA_SCALES).map(([k, s]) => `<option value="${k}" ${form.vaScale === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></details></div>
      ${note('info', 'Đo bằng bảng thị lực ở 5 m, từng mắt rồi hai mắt. Ghi cả <strong>không kính</strong> và <strong>có kính thử cuối</strong>.')}
      <div class="va-grid"><h4>Mắt phải (OD)</h4><h4>Mắt trái (OS)</h4><h4>Hai mắt</h4>
        ${vaSelect('va.odU', 'Không kính')}${vaSelect('va.osU', 'Không kính')}${vaSelect('va.binoU', 'Không kính')}
        ${vaSelect('va.odB', 'Có kính')}${vaSelect('va.osB', 'Có kính')}${vaSelect('va.bino', 'Có kính')}
        ${phField('odB', 'mắt phải') || '<div class="va-empty" aria-hidden="true"></div>'}${phField('osB', 'mắt trái') || '<div class="va-empty" aria-hidden="true"></div>'}<div class="va-empty" aria-hidden="true"></div></div></div>

      <div class="block-card"><h3 class="block-title">Kết luận tự tính (từ số thử kính)</h3>
        <div class="table-scroll"><table class="rx-table summary"><thead><tr><th>Mắt</th><th>Toa nhìn xa (trụ âm)</th><th>SE</th><th>Phân loại</th></tr></thead><tbody>
        ${['od', 'os'].map((k, i) => `<tr><th scope="row"><span class="eye-tag">${k.toUpperCase()}</span></th><td>${eyeLine(m[i])}${showAdd() ? `<div class="muted-xs">Gần: ${fmtD(m[i].sph + form[k].add)} (ADD ${fmtD(form[k].add)})</div>` : ''}</td><td class="mono">${hasEyeData(form[k]) ? fmtD(cls[i].se) : '—'}</td><td>${hasEyeData(form[k]) ? cls[i].labels.map((l) => `<span class="badge ${l.cls}">${l.text}</span>`).join(' ') : '<span class="muted-xs">Chưa nhập số thử kính</span>'}</td></tr>`).join('')}
        </tbody></table></div>
        ${aniso ? note('warn', 'Hai mắt lệch khúc xạ từ 2.00 D: dễ chênh kích thước ảnh. Tư vấn tròng mỏng/nhẹ, báo khách thời gian làm quen.') : ''}</div>

      <div class="block-card"><h3 class="block-title">Chuyển tuyến</h3>
        ${lowAny && !form.referralFlag ? note('err', 'Thị lực có kính dưới 7/10: cần khuyến nghị khách đi khám bác sĩ nhãn khoa. <button type="button" class="btn btn-secondary btn-sm" data-act="suggest-referral">Bật và dùng lý do gợi ý</button>') : ''}
        <label class="chip ${form.referralFlag ? 'on' : ''}"><input type="checkbox" data-k="referralFlag" data-kind="bool" ${form.referralFlag ? 'checked' : ''} ${locked() ? 'disabled' : ''} /><span>Khuyến nghị chuyển tuyến nhãn khoa</span></label>
        ${form.referralFlag ? `<div class="field"><label for="f-referralReason">Lý do và khuyến nghị</label><textarea class="textarea" id="f-referralReason" data-k="referralReason" data-kind="text" ${locked() ? 'disabled' : ''}>${esc(form.referralReason)}</textarea></div>` : '<p class="muted-xs">Bật khi thị lực chưa đạt, khách đau/nhức/nhìn đôi hoặc nghi bệnh lý. Cửa hàng chỉ đo khúc xạ, không chẩn đoán bệnh.</p>'}</div>

      <div class="block-card"><h3 class="block-title">Hiệu lực và người ký</h3>
        <div class="grid-3"><div class="field"><label for="f-validity">Hiệu lực (tháng)</label><select class="select" id="f-validity" data-k="validityMonths" data-kind="int" ${locked() ? 'disabled' : ''}>${Array.from({ length: defM }, (_, i) => i + 1).filter((n) => [1, 3, 6, 9, 12].includes(n)).map((n) => `<option value="${n}" ${n === form.validityMonths ? 'selected' : ''}>${n}${n === defM ? ' (mặc định)' : ''}</option>`).join('')}</select><div class="hint">Hết hạn: <span class="mono">${exp.split('-').reverse().join('/')}</span>. Chỉ được rút ngắn.</div></div>
        <div class="field"><label>Người ký</label><div class="calc-box">${esc(CURRENT_USER.name)}<div class="muted-xs mono">${esc(CURRENT_USER.license)}</div></div></div>
        <div class="field"><label for="f-note">Ghi chú</label><input class="input" id="f-note" data-k="note" data-kind="text" value="${esc(form.note)}" placeholder="Tuỳ chọn" ${locked() ? 'disabled' : ''} /></div></div>
        <div class="disclaimer-box">Kết quả đo khúc xạ, không phải chẩn đoán bệnh lý. Người ký là nhân sự có chứng chỉ khúc xạ nhãn khoa.</div></div>`;
  }

  function renderExamForm() {
    const c = getCustomer(); const is = computeIssues(); const blocks = blockIssues(is);
    const st = form.status;
    const sm = STATUS_META[st] || STATUS_META.DRAFT;
    const head = `<div class="cust-picker no-print"><label class="eyebrow" for="custCombo">Hồ sơ khách hàng</label>
      <div class="combo" id="custComboWrap"><svg class="combo-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="text" id="custCombo" class="input combo-input" role="combobox" aria-expanded="false" aria-controls="custComboList" aria-autocomplete="list" autocomplete="off" placeholder="Gõ tên, SĐT hoặc mã khách để tìm hồ sơ..." value="${esc(c.name)} · ${esc(c.phone)}" />
        <button type="button" class="combo-clear" id="custComboClear" aria-label="Xóa để tìm khách khác">×</button>
        <div class="combo-list hidden" id="custComboList" role="listbox"></div></div>
      <p class="muted-xs combo-hint">Có ${customers.length} hồ sơ mẫu; cửa hàng thật có thể hàng nghìn hồ sơ, nên chỉ hiện tối đa 6 kết quả khớp nhất.</p></div>
      <div class="form-head"><div><div class="eyebrow">Khách hàng</div><h2 class="cust-name">${esc(c.name)} <span class="muted-xs">${c.age} tuổi · ${esc(c.phone)}</span></h2><p class="muted-xs">${esc(c.note)}</p></div>
      <div class="head-right"><span class="badge ${sm.cls}">${sm.label}</span>${form.revisionOf ? `<span class="badge badge-warn">Bản sửa đổi của ${esc(form.revisionOf)}</span>` : ''}</div></div>`;
    const lockBar = locked() ? `<div class="note note-info">Toa đã ký, không sửa trực tiếp. Muốn thay đổi, tạo bản sửa đổi kèm lý do (toa cũ chuyển sang "Đã thay thế").
      <button type="button" class="btn btn-secondary btn-sm" data-act="revise">Tạo bản sửa đổi</button> <button type="button" class="btn btn-secondary btn-sm" data-act="print">Xem bản in</button></div>` : '';
    const body = step === 1 ? renderStep1() : step === 2 ? renderStep2() : renderStep3(is);
    const issuesHere = is.filter((i) => i.step === step);
    const issueBox = (showIssues || step === 3) && issuesHere.length && !locked()
      ? `<div class="issue-box" role="alert"><strong>Cần chú ý ở bước này</strong><ul>${issuesHere.map((i) => `<li class="lv-${i.level}"><span>${i.msg}</span><em>${i.hint}</em></li>`).join('')}</ul></div>` : '';
    const otherBlock = blocks.filter((b) => b.step !== step);
    const nav = `<div class="step-nav no-print">
        <button type="button" class="btn btn-secondary" data-act="back" ${step === 1 ? 'disabled' : ''}>Quay lại</button>
        <span class="step-count muted-xs">Bước ${step}/3</span>
        <div class="nav-right">${step < 3 ? `<button type="button" class="btn btn-primary" data-act="next">Tiếp: ${STEPS[step].title}</button>` :
        (locked() ? '' : `<button type="button" class="btn btn-secondary" data-act="draft">Lưu nháp</button><button type="button" class="btn btn-secondary" data-act="print">Xem bản in</button><button type="button" class="btn btn-primary" data-act="sign">Ký toa</button>`)}</div></div>
      ${step === 3 && otherBlock.length && !locked() ? `<div class="issue-box"><strong>Còn ${otherBlock.length} việc ở bước trước cần hoàn tất trước khi ký</strong><ul>${otherBlock.map((i) => `<li class="lv-block"><span>${i.msg}</span><button type="button" class="link-btn" data-step="${i.step}">Đến bước ${i.step}</button></li>`).join('')}</ul></div>` : ''}`;
    document.getElementById('examFormPanel').innerHTML = `${head}${lockBar}${renderTypeBar()}${renderStepper(is)}<div class="step-body">${issueBox}${body}</div>${nav}`;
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
      bodyHtml: `<p>Người ký: <strong>${esc(CURRENT_USER.name)}</strong> (${esc(CURRENT_USER.license)}). Sau khi ký, toa không sửa trực tiếp.</p>`,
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
      bodyHtml: `<p>Toa <strong>${esc(cur.id)}</strong> sẽ chuyển sang "Đã thay thế" sau khi bản mới được ký.</p>`, reasonLabel: 'Lý do sửa đổi (bắt buộc)', reasonPlaceholder: 'Ví dụ: nhập nhầm trục mắt trái',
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
    if (pts.length < 2) { el.innerHTML = `<h3 class="block-title">Diễn tiến SE (cầu tương đương)</h3><p class="muted-xs">Cần ít nhất 2 lần đo để vẽ biểu đồ.</p>`; return; }
    const vals = pts.flatMap((p) => [p.od, p.os]); let lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5); if (hi - lo < 2) hi = lo + 2;
    const x = (i) => P.l + (i * (W - P.l - P.r)) / (pts.length - 1), y = (v) => P.t + ((hi - v) * (H - P.t - P.b)) / (hi - lo);
    const grid = []; for (let g = lo; g <= hi; g += 1) grid.push(`<line x1="${P.l}" x2="${W - P.r}" y1="${y(g)}" y2="${y(g)}" class="gl"/><text x="${P.l - 6}" y="${y(g) + 4}" text-anchor="end" class="ax">${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g).toFixed(1)}</text>`);
    const line = (k, cls) => `<polyline class="ln ${cls}" fill="none" points="${pts.map((p, i) => `${x(i)},${y(p[k])}`).join(' ')}"/>` + pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[k])}" r="${p.draft ? 5 : 3.5}" class="dt ${cls} ${p.draft ? 'draft' : ''}"><title>${p.label} · ${k.toUpperCase()} SE ${fmtD(p[k])}</title></circle>`).join('');
    const first = pts[0], last = pts[pts.length - 2 >= 0 && pts[pts.length - 1].draft ? pts.length - 1 : pts.length - 1];
    const yrs = Math.max(0.1, (new Date(last.date) - new Date(first.date)) / 31557600000);
    const rate = (((last.od + last.os) / 2) - ((first.od + first.os) / 2)) / yrs;
    const rateTxt = Math.abs(rate) < 0.1 ? 'ổn định' : `${rate < 0 ? 'cận tăng' : 'viễn tăng'} khoảng ${Math.abs(rate).toFixed(2)} D/năm`;
    const kidFlag = getCustomer().age < 18 && rate < -0.5;
    el.innerHTML = `<div class="block-head"><h3 class="block-title">Diễn tiến SE (cầu tương đương)</h3><div class="legend"><span class="lg od"></span>Mắt phải <span class="lg os"></span>Mắt trái</div></div>
      <svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Biểu đồ diễn tiến SE hai mắt theo thời gian">${grid.join('')}${pts.map((p, i) => `<text x="${x(i)}" y="${H - 12}" text-anchor="middle" class="ax">${p.label}</text>`).join('')}${line('od', 'od')}${line('os', 'os')}</svg>
      <p class="muted-xs">Từ ${first.label} đến ${last.label}: trung bình hai mắt ${rateTxt}. Chấm rỗng là kết quả đang nhập chưa ký.</p>
      ${kidFlag ? note('warn', 'Trẻ cận tăng nhanh hơn 0.50 D/năm: cân nhắc khuyến nghị bác sĩ nhãn khoa về kiểm soát cận thị (ngưỡng là giả định).') : ''}`;
  }
  function renderHistoryPanel() {
    const c = getCustomer();
    const rows = c.history.map((h) => { const sm = STATUS_META[h.status] || STATUS_META.DRAFT; const expired = h.expiresAt < TODAY;
      return `<li class="hist"><div class="hist-top"><strong class="mono">${h.id}</strong><span class="muted-xs">${h.date.split('-').reverse().join('/')}</span><span class="badge ${sm.cls}">${sm.label}</span>${expired ? '<span class="badge badge-warn">Hết hạn</span>' : ''}${h.referralFlag ? '<span class="badge badge-err">Chuyển tuyến</span>' : ''}</div>
        <div class="hist-rx">OD ${eyeLine(toMinusCyl(h.od, h.cylConvention))}${h.od.add ? ` <span class="muted-xs">ADD ${fmtD(h.od.add)}</span>` : ''}<br>OS ${eyeLine(toMinusCyl(h.os, h.cylConvention))}</div>
        <div class="muted-xs">${esc(h.signer)}</div></li>`; }).join('');
    document.getElementById('historyPanel').innerHTML = `<div class="block-head"><h3 class="block-title">Lịch sử toa (${c.history.length})</h3></div><ul class="hist-list">${rows || '<li class="muted-xs">Chưa có lần đo nào.</li>'}</ul>`;
  }

  /* ---- hộp thoại ---- */
  let confirmState = null;
  function openConfirm({ title, bodyHtml, acks = [], reasonLabel = '', reasonPlaceholder = '', confirmLabel = 'Xác nhận', onConfirm }) {
    confirmState = { onConfirm };
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmBody').innerHTML = `${bodyHtml}${acks.map((a, i) => `<label class="chip ack"><input type="checkbox" class="ack-cb" data-i="${i}" /><span>${esc(a)}</span></label>`).join('')}
      ${reasonLabel ? `<div class="field"><label for="confirmReason">${reasonLabel}</label><textarea class="textarea" id="confirmReason" placeholder="${esc(reasonPlaceholder)}"></textarea></div>` : ''}`;
    const ok = document.getElementById('confirmOkBtn'); ok.textContent = confirmLabel;
    const upd = () => { const allAck = [...document.querySelectorAll('.ack-cb')].every((c) => c.checked); const r = document.getElementById('confirmReason'); ok.disabled = !allAck || (r && !r.value.trim()); };
    document.getElementById('confirmBody').oninput = upd; document.getElementById('confirmBody').onchange = upd; upd();
    document.getElementById('confirmBackdrop').classList.remove('hidden'); document.getElementById('confirmModal').classList.remove('hidden');
  }
  function closeConfirm() { confirmState = null; document.getElementById('confirmBackdrop').classList.add('hidden'); document.getElementById('confirmModal').classList.add('hidden'); }
  function openPrintModal() {
    const c = getCustomer(); const conv = form.cylConvention; const m = ['od', 'os'].map((k) => toMinusCyl(form[k], conv));
    const cls = m.map((e) => classifyEye(e, 'MINUS'));
    const aniso = Math.abs(cls[0].se - cls[1].se) >= 2;
    const d = (s) => String(s).split('-').reverse().join('/');
    const val = (v) => (v === '' || v == null ? '—' : esc(v));
    const sc = VA_SCALES[form.vaScale];
    const signed = locked();
    const sm = STATUS_META[form.status] || STATUS_META.DRAFT;
    const rxCode = signed && form.id ? form.id : 'Nháp';
    const rows3 = (src, withAdd) => ['od', 'os'].map((k, i) => { const e = src(k, i); return `<tr><th scope="row">${k === 'od' ? 'Phải (OD)' : 'Trái (OS)'}</th><td class="mono">${fmtD(e.sph)}</td><td class="mono">${fmtD(e.cyl)}</td><td class="mono">${e.cyl ? e.axis + '°' : '—'}</td>${withAdd ? `<td class="mono">${fmtD(form[k].add)}</td>` : ''}</tr>`; }).join('');
    const eyeTbl = (src, withAdd) => `<table class="pd-table"><thead><tr><th>Mắt</th><th>SPH</th><th>CYL</th><th>AXIS</th>${withAdd ? '<th>ADD</th>' : ''}</tr></thead><tbody>${rows3(src, withAdd)}</tbody></table>`;
    const autorefOn = !form.autoref.skip && (hasEyeData(form.autoref.od) || hasEyeData(form.autoref.os));
    const habOn = form.habitual.has && (hasEyeData(form.habitual.od) || hasEyeData(form.habitual.os));
    const pdSum = isNum(form.pdOd) && isNum(form.pdOs) ? (Number(form.pdOd) + Number(form.pdOs)).toFixed(1) + ' mm' : '—';
    const fr = SAMPLE_FRAMES.find((f) => f.id === form.fitting.frameId);
    const kv = (label, v, wide) => `<div${wide ? ' class="span-all"' : ''}><span>${label}</span><b>${v}</b></div>`;
    const vaRows = [['Phải (OD)', 'odU', 'odB', 'odPh'], ['Trái (OS)', 'osU', 'osB', 'osPh'], ['Hai mắt (OU)', 'binoU', 'bino', null]];
    const showPh = !!(form.va.odPh || form.va.osPh);
    const html = `<article class="print-doc" data-testid="rx.print.doc">
      <div class="pd-top"><div class="pd-store"><strong>Kính Mắt Minh Quang</strong><br>148 Xã Đàn, Đống Đa, Hà Nội</div>
        <div class="pd-code">Mã toa: <strong class="mono">${esc(rxCode)}</strong><br>Ngày đo: <span class="mono">${d(TODAY)}</span></div></div>
      <h2 class="pd-title">PHIẾU ĐO KHÚC XẠ &amp; TOA KÍNH</h2>
      <div class="pd-meta">
        ${kv('Khách hàng', `${esc(c.name)} · ${c.age} tuổi`)}${kv('Điện thoại', `<span class="mono">${esc(c.phone)}</span>`)}
        ${kv('Loại khám', esc(EXAM_TYPES[form.type].label))}${kv('Mục đích dùng kính', esc(PURPOSES[form.purpose]))}
        ${isExternal() ? kv('Nơi cấp toa gốc', `${esc(form.hospitalName) || '—'} · trụ ${form.cylConvention === 'PLUS' ? 'dương (+CYL), đã quy đổi sang trụ âm' : 'âm (−CYL)'}`, true) : ''}
      </div>
      ${autorefOn ? `<h3 class="pd-sec">1. Số đo máy tự động</h3>${eyeTbl((k) => form.autoref[k], false)}
        ${showK() ? `<p class="pd-line">K1/K2 mắt phải <span class="mono">${val(form.autoref.k.k1od)} / ${val(form.autoref.k.k2od)}</span> · mắt trái <span class="mono">${val(form.autoref.k.k1os)} / ${val(form.autoref.k.k2os)}</span> (D)</p>` : ''}` : `<h3 class="pd-sec">1. Số đo máy tự động</h3><p class="pd-line muted-xs">${isExternal() ? 'Toa ngoài, không đo máy đối chiếu.' : 'Không đo máy (đã bỏ qua bước này).'}</p>`}
      ${habOn ? `<p class="pd-line"><strong>Kính đang đeo:</strong> OD ${eyeLine(form.habitual.od)} · OS ${eyeLine(form.habitual.os)}</p>` : ''}
      <h3 class="pd-sec">2. Toa kính (số thử kính cuối, trụ âm)</h3>
      ${eyeTbl((k, i) => m[i], showAdd())}
      <div class="pd-meta pd-meta-3">
        ${kv('PD mắt phải / trái', `<span class="mono">${val(form.pdOd)} / ${val(form.pdOs)} mm</span>`)}${kv('PD xa tổng', `<span class="mono">${pdSum}</span>`)}
        ${showAdd() ? kv('PD nhìn gần', `<span class="mono">${isNum(form.pdNear) ? esc(form.pdNear) + ' mm' : '—'}</span>`) : ''}
        ${showAdd() ? kv('Độ nhìn gần (SPH + ADD)', `<span class="mono">OD ${fmtD(Number(form.od.sph || 0) + Number(form.od.add || 0))} · OS ${fmtD(Number(form.os.sph || 0) + Number(form.os.add || 0))}</span>`) : ''}
        ${form.prism.on ? kv('Lăng kính', `<span class="mono">OD ${esc(form.prism.od)}Δ · OS ${esc(form.prism.os)}Δ · đáy ${esc(form.prism.base)}</span>${form.prism.justification ? `<div class="sm">${esc(form.prism.justification)}</div>` : ''}`) : ''}
        ${showFitting() ? kv('Gọng / thông số lắp', `${fr ? esc(fr.label) : 'Chưa chọn gọng'}<div class="sm mono">BVD ${esc(form.fitting.bvd)} mm · nghiêng ${esc(form.fitting.panto)}° · ôm ${esc(form.fitting.wrap)}°${form.fitting.ocHeight !== '' ? ' · cao tâm ' + esc(form.fitting.ocHeight) + ' mm' : ''}</div>`, true) : ''}
      </div>
      <h3 class="pd-sec">3. Thị lực <span class="pd-sec-sub">(thang ${esc(sc.label)})</span></h3>
      <table class="pd-table"><thead><tr><th>Mắt</th><th>Không kính</th><th>Có kính thử cuối</th>${showPh ? '<th>Lỗ kim</th>' : ''}</tr></thead><tbody>
        ${vaRows.map((r) => `<tr><th scope="row">${r[0]}</th><td>${val(form.va[r[1]])}</td><td>${val(form.va[r[2]])}</td>${showPh ? `<td>${r[3] ? val(form.va[r[3]]) : '—'}</td>` : ''}</tr>`).join('')}</tbody></table>
      <h3 class="pd-sec">Kết luận tự tính</h3>
      <table class="pd-table"><thead><tr><th>Mắt</th><th>Toa nhìn xa (trụ âm)</th><th>SE</th><th>Phân loại</th></tr></thead><tbody>
        ${['od', 'os'].map((k, i) => `<tr><th scope="row">${k === 'od' ? 'Phải (OD)' : 'Trái (OS)'}</th><td>${hasEyeData(form[k]) ? eyeLine(m[i]) : '—'}</td><td class="mono">${hasEyeData(form[k]) ? fmtD(cls[i].se) : '—'}</td><td>${hasEyeData(form[k]) ? cls[i].labels.map((l) => esc(l.text)).join(' · ') : '—'}</td></tr>`).join('')}</tbody></table>
      ${aniso ? '<p class="pd-line">Hai mắt lệch khúc xạ từ 2.00 D: dễ chênh kích thước ảnh, cần tròng mỏng/nhẹ và thời gian làm quen.</p>' : ''}
      ${form.referralFlag ? `<div class="pd-refer"><strong>Khuyến nghị chuyển tuyến nhãn khoa:</strong> ${esc(form.referralReason) || '—'}</div>` : ''}
      <div class="pd-meta pd-meta-3" style="margin-top:14px">
        ${kv('Hiệu lực', `${form.validityMonths} tháng · hết hạn <span class="mono">${d(addMonths(TODAY, form.validityMonths))}</span>`)}
        ${kv('Trạng thái', esc(sm.label))}${form.note ? kv('Ghi chú', esc(form.note)) : ''}
      </div>
      <div class="pd-sign pd-sign-2"><div><b>Khách hàng</b><span>(Ký, ghi rõ họ tên)</span></div><div><b>Người đo &amp; ký toa</b><span>${esc(CURRENT_USER.name)}</span><span class="mono">${esc(CURRENT_USER.license)}</span></div></div>
      <div class="pd-note">Kết quả đo khúc xạ, không phải chẩn đoán bệnh lý. Trụ ghi theo quy ước âm. ${signed ? 'Toa đã ký, không sửa trực tiếp.' : '<strong>Bản nháp, chưa ký</strong> — chưa có giá trị để cắt kính.'}</div>
    </article>`;
    document.getElementById('printBody').innerHTML = html;
    document.getElementById('printEyebrow').textContent = `PHIẾU ĐO KHÚC XẠ · ${rxCode}`;
    document.getElementById('printFootNote').textContent = signed ? 'Toa đã ký · chỉ xem, không sửa' : 'Bản nháp · chưa ký';
    document.getElementById('printBackdrop').classList.remove('hidden'); document.getElementById('printModal').classList.remove('hidden');
    document.getElementById('printBody').scrollTop = 0;
  }
  function closePrintModal() { document.getElementById('printBackdrop').classList.add('hidden'); document.getElementById('printModal').classList.add('hidden'); }
  function openCmdk() { document.getElementById('cmdkBackdrop').classList.remove('hidden'); document.getElementById('cmdkModal').classList.remove('hidden'); renderCmdk(''); const i = document.getElementById('cmdkInput'); i.value = ''; i.focus(); }
  function closeCmdk() { document.getElementById('cmdkBackdrop').classList.add('hidden'); document.getElementById('cmdkModal').classList.add('hidden'); }
  function renderCmdk(q) {
    const s = q.trim().toLowerCase(); const list = customers.filter((c) => !s || c.name.toLowerCase().includes(s) || c.phone.includes(s) || c.id.toLowerCase().includes(s));
    const box = document.getElementById('cmdkResults');
    box.innerHTML = list.map((c) => `<button type="button" class="cmdk-item" data-id="${c.id}"><span><strong>${esc(c.name)}</strong> <span class="muted-xs">${esc(c.phone)}</span></span><span class="badge badge-neutral">${c.id}</span></button>`).join('') || '<div class="muted-xs" style="padding:10px">Không tìm thấy khách hàng.</div>';
    box.querySelectorAll('.cmdk-item').forEach((b) => { b.onclick = () => { closeCmdk(); selectCustomer(b.dataset.id); }; });
  }
  function renderCustomerSelector() {
    document.querySelectorAll('#quickCasePills .pill').forEach((b) => b.classList.toggle('active', b.dataset.case === activeId));
  }
  function closeMobileSidebar() { document.getElementById('storeSidebar').classList.remove('mobile-open'); document.getElementById('sidebarBackdrop').classList.add('hidden'); }
  document.getElementById('sidebarCollapseBtn').onclick = () => document.getElementById('appLayout').classList.toggle('sidebar-collapsed');
  document.getElementById('mobileMenuBtn').onclick = () => { document.getElementById('storeSidebar').classList.add('mobile-open'); document.getElementById('sidebarBackdrop').classList.remove('hidden'); };
  document.getElementById('sidebarBackdrop').onclick = closeMobileSidebar;
  document.querySelectorAll('.nav-item').forEach((btn) => { btn.onclick = () => { closeMobileSidebar(); if (btn.dataset.nav !== 'exam') showToast(`Mục "${btn.title}" thuộc phạm vi màn hình khác của hệ thống.`); }; });
  // Combobox chọn khách: ủy quyền sự kiện vì form được vẽ lại mỗi lần đổi bước
  let comboIdx = -1;
  const comboEls = () => ({ inp: document.getElementById('custCombo'), list: document.getElementById('custComboList') });
  function comboMatches(q) {
    const s = q.trim().toLowerCase();
    return customers.filter((c) => !s || c.name.toLowerCase().includes(s) || c.phone.replace(/\s/g, '').includes(s.replace(/\s/g, '')) || c.id.toLowerCase().includes(s)).slice(0, 6);
  }
  function comboOpen(q) {
    const { inp, list } = comboEls(); const m = comboMatches(q); comboIdx = m.length ? 0 : -1;
    list.innerHTML = m.map((c, i) => `<div class="combo-opt${i === 0 ? ' on' : ''}" role="option" data-id="${c.id}"><span><strong>${esc(c.name)}</strong> <span class="muted-xs">${c.age} tuổi · ${esc(c.phone)}</span></span><span class="badge badge-neutral">${c.id}</span></div>`).join('') || '<div class="muted-xs combo-empty">Không tìm thấy khách. Thử số điện thoại hoặc mã khách.</div>';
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
  // header: nút chỉ để đồng bộ hình dạng với màn 01/03 (ngoài phạm vi màn này)
  const shellStub = (id, msg) => { document.getElementById(id).onclick = () => showToast(msg); };
  shellStub('headerNewOrderBtn', 'Mockup: “Đơn mới” mở màn POS bán hàng (không thiết kế ở màn này).');
  shellStub('headerZaloBtn', 'Mockup: mở ngăn Zalo OA Outbox (không thiết kế ở màn này).');
  shellStub('headerLogoutBtn', 'Mockup: “Đăng xuất” (không thiết kế ở màn này).');
  document.querySelectorAll('#quickCasePills .pill').forEach((b) => { b.onclick = () => selectCustomer(b.dataset.case); });
  document.getElementById('globalSearchTrigger').onclick = openCmdk;
  document.getElementById('closeCmdkBtn').onclick = closeCmdk;
  document.getElementById('cmdkBackdrop').onclick = closeCmdk;
  document.getElementById('cmdkInput').oninput = (e) => renderCmdk(e.target.value);
  document.getElementById('closePrintBtn').onclick = closePrintModal;
  document.getElementById('closePrintBtn2').onclick = closePrintModal;
  document.getElementById('printBackdrop').onclick = closePrintModal;
  document.getElementById('doPrintBtn').onclick = () => window.print();
  document.getElementById('doPrintBtn2').onclick = () => window.print();
  document.getElementById('confirmCancelBtn').onclick = closeConfirm;
  document.getElementById('confirmBackdrop').onclick = closeConfirm;
  document.getElementById('confirmOkBtn').onclick = () => { if (!confirmState) return; const r = document.getElementById('confirmReason'); const fn = confirmState.onConfirm; const reason = r ? r.value.trim() : ''; closeConfirm(); if (fn) fn(reason); };
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdk(); }
    else if (e.key === 'Escape') { closeCmdk(); closePrintModal(); if (confirmState) closeConfirm(); closeMobileSidebar(); }
  });

  function renderAll() { renderCustomerSelector(); renderExamForm(); renderChartPanel(); renderHistoryPanel(); }
  // Hỗ trợ xem nhanh trạng thái khi review: #case=CUS-02&step=3&type=MULTI
  const hp = new URLSearchParams(location.hash.slice(1));
  selectCustomer(hp.get('case') || 'CUS-01');
  if (hp.get('type')) { applyType(hp.get('type')); }
  if (hp.get('step')) { step = Number(hp.get('step')); showIssues = true; }
  renderAll();
})();
