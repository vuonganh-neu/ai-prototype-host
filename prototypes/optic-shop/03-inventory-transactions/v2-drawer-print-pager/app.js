(function () {
  'use strict';
  const ICONS = {
    dashboard: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    pos: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
    budget: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    orders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    lab: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    customers: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    exam: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    catalog: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    inventory: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    appointments: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    warranty: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    crm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    cms: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    settings: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    grid: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
  };

  // ===================== TIỆN ÍCH =====================
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtN = (n) => new Intl.NumberFormat('vi-VN').format(n);
  const fmtVnd = (n) => fmtN(Math.round(n)) + 'đ';
  const dio = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const sgn = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0');
  const NOW = new Date('2026-12-07T10:30:00');
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const viDate = (s) => { const [d, t] = s.split(' '); const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y} ${t}`; };
  const ic = {
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/></svg>',
    adj: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3v18M4 8h8M12 16h8"/></svg>',
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 6 15 12 9 18"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    warn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
    ok: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    book: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/></svg>',
    print: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    file: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>',
    box: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>'
  };

  // ===================== DỮ LIỆU MẪU =====================
  // Thuật ngữ theo hợp đồng: variant (màu/size, đơn vị chiếc) · tier = dải độ SPH×CYL (đơn vị cặp) · ledger = sổ giao dịch bất biến
  const CATS = { FRAME: 'Gọng kính', SUNGLASSES: 'Kính mát', LENS: 'Tròng kính (phôi)', ACCESSORY: 'Phụ kiện', CONSUMABLE: 'Vật tư' };
  const CAT_FILTERS = [['ALL', 'Tất cả'], ['FRAME', 'Gọng'], ['SUNGLASSES', 'Kính mát'], ['LENS', 'Tròng'], ['OTHER', 'Phụ kiện & vật tư']];
  const T = (id, sf, st, cf, ct, stock) => ({ id, sphFrom: sf, sphTo: st, cylFrom: cf, cylTo: ct, stock });
  const V = (id, sku, color, hex, size, stock) => ({ id, sku, color, hex, size, stock });
  const seedProducts = () => ([
    { id: 'P01', sku: 'GK-TIT-018', name: 'Gọng Titanium Nhật Bản dáng tròn mảnh', cat: 'FRAME', unit: 'chiếc', cost: 780000, min: 3,
      variants: [V('V01a', 'GK-TIT-018-BK', 'Đen mờ', '#1F2937', '49-20-145', 3), V('V01b', 'GK-TIT-018-SV', 'Bạc', '#CBD5E1', '49-20-145', 2), V('V01c', 'GK-TIT-018-RG', 'Vàng hồng', '#D6A77A', '47-20-140', 0)] },
    { id: 'P02', sku: 'GK-ACE-204', name: 'Gọng Acetate đồi mồi dáng vuông cổ điển', cat: 'FRAME', unit: 'chiếc', cost: 490000, min: 4,
      variants: [V('V02a', 'GK-ACE-204-TS51', 'Đồi mồi', '#78350F', '51-19-145', 5), V('V02b', 'GK-ACE-204-TS53', 'Đồi mồi', '#78350F', '53-19-145', 2), V('V02c', 'GK-ACE-204-BK51', 'Đen bóng', '#111827', '51-19-145', 3), V('V02d', 'GK-ACE-204-GR51', 'Xanh rêu', '#3F6212', '51-19-145', 1)] },
    { id: 'P03', sku: 'GK-TR9-055', name: 'Gọng TR90 siêu nhẹ cho học sinh', cat: 'FRAME', unit: 'chiếc', cost: 190000, min: 5,
      variants: [V('V03a', 'GK-TR9-055-NV', 'Xanh navy', '#1E3A8A', '47-17-138', 1), V('V03b', 'GK-TR9-055-PK', 'Hồng phấn', '#F9A8D4', '47-17-138', 1), V('V03c', 'GK-TR9-055-BK', 'Đen', '#111827', '47-17-138', 0)] },
    { id: 'P05', sku: 'GK-MET-114', name: 'Gọng kim loại mảnh dáng đa giác vàng hồng', cat: 'FRAME', unit: 'chiếc', cost: 310000, min: 3, stock: 9 },
    { id: 'P09', sku: 'KM-POL-881', name: 'Kính mát Polarized chống chói lái xe', cat: 'SUNGLASSES', unit: 'chiếc', cost: 640000, min: 2, stock: 5 },
    { id: 'P10', sku: 'KM-URB-312', name: 'Kính mát thời trang dáng Cat-eye đen bóng', cat: 'SUNGLASSES', unit: 'chiếc', cost: 410000, min: 2, stock: 0 },
    { id: 'P13', sku: 'TR-ESS-160B', name: 'Phôi tròng Essilor Crizal Rock 1.60 (lọc ánh sáng xanh)', cat: 'LENS', unit: 'cặp', cost: 920000, min: 6,
      tiers: [T('T13a', 0, -2, 0, -2, 12), T('T13b', -2.25, -4, 0, -2, 8), T('T13c', -4.25, -6, 0, -2, 3), T('T13d', -6.25, -8, 0, -2, 0), T('T13e', 0, -4, -2.25, -4, 2)] },
    { id: 'P14', sku: 'TR-ESS-167R', name: 'Phôi tròng Essilor Crizal Rock 1.67 siêu mỏng', cat: 'LENS', unit: 'cặp', cost: 1420000, min: 4,
      tiers: [T('T14a', -2.25, -4, 0, -2, 2), T('T14b', -4.25, -6, 0, -2, 3), T('T14c', -6.25, -9, 0, -2, 1)] },
    { id: 'P15', sku: 'TR-CHE-160U', name: 'Phôi tròng Chemi U6 1.60 lọc ánh sáng xanh', cat: 'LENS', unit: 'cặp', cost: 360000, min: 6,
      tiers: [T('T15a', 0, -2, 0, -2, 9), T('T15b', -2.25, -4, 0, -2, 7), T('T15c', -4.25, -6, 0, -2, 2)] },
    { id: 'P16', sku: 'TR-CHE-167P', name: 'Phôi tròng Chemi U6 1.67 siêu mỏng', cat: 'LENS', unit: 'cặp', cost: 580000, min: 6,
      tiers: [T('T16a', -3, -5, 0, -2, 2), T('T16b', -5.25, -8, 0, -2, 1), T('T16c', -3, -8, -2.25, -4, 1)] },
    { id: 'P17', sku: 'TR-ZES-160T', name: 'Phôi tròng đổi màu Zeiss PhotoFusion X 1.60', cat: 'LENS', unit: 'cặp', cost: 1750000, min: 2,
      tiers: [T('T17a', 0, -3, 0, -2, 1), T('T17b', -3.25, -6, 0, -2, 1)] },
    { id: 'P18', sku: 'TR-HOY-174S', name: 'Phôi tròng Hoya Stellify 1.74 cực mỏng (cận nặng)', cat: 'LENS', unit: 'cặp', cost: 2050000, min: 2,
      tiers: [T('T18a', -6, -9, 0, -2, 1), T('T18b', -9.25, -12, 0, -2, 1)] },
    { id: 'P19', sku: 'TR-KSC-159', name: 'Phôi tròng kiểm soát cận thị học sinh Stellest', cat: 'LENS', unit: 'cặp', cost: 2700000, min: 2, tiers: [] },
    { id: 'P20', sku: 'PK-BOX-001', name: 'Hộp kính da cứng cao cấp + khăn microfiber', cat: 'ACCESSORY', unit: 'cái', cost: 45000, min: 10, stock: 34 },
    { id: 'P21', sku: 'PK-CLN-002', name: 'Dung dịch xịt rửa kính chống bám hơi nước 60ml', cat: 'ACCESSORY', unit: 'chai', cost: 22000, min: 8, stock: 28 },
    { id: 'P22', sku: 'VT-LO-OCVIT', name: 'Lô vật tư tiêu hao bàn kỹ thuật (ốc, đệm mũi, miếng dán mài)', cat: 'CONSUMABLE', unit: 'lô', cost: 320000, min: 2, stock: 6 }
  ]);
  const L = (id, slip, at, pid, oid, type, delta, after, ref, note, by) => ({ id, slip, at, pid, oid, type, delta, after, ref, note, by });
  const seedLedger = () => ([
    L('GD-016', 'PK-2612-003', '2026-12-07 09:10', 'P01', 'V01a', 'SALE_OUT', -1, 3, 'ORD-2612-009', 'Bán qua POS', 'Hệ thống POS'),
    L('GD-015', 'PK-2612-002', '2026-12-05 09:20', 'P13', 'T13c', 'LAB_CONSUME', -1, 3, 'JOB-2612-004', 'Xuất phôi cho phiếu Lab', 'Lê Thị Hạnh (Lab)'),
    L('GD-014', 'PK-2612-002', '2026-12-05 09:20', 'P13', 'T13b', 'LAB_CONSUME', -1, 8, 'JOB-2612-003', 'Xuất phôi cho phiếu Lab', 'Lê Thị Hạnh (Lab)'),
    L('GD-013', 'PK-2612-001', '2026-12-03 14:05', 'P16', 'T16b', 'LAB_SPOILAGE', -1, 1, 'JOB-2612-001', 'Mài hỏng mắt phải — làm lại', 'Lê Thị Hạnh (Lab)'),
    L('GD-012', 'PK-2611-021', '2026-12-02 10:15', 'P02', 'V02b', 'INBOUND', 2, 2, 'PO-ACE-1202', 'Nhập bổ sung size 53', 'Nguyễn Văn Quản'),
    L('GD-011', 'PK-2611-020', '2026-12-01 15:30', 'P15', 'T15a', 'INBOUND', 6, 9, 'PO-CHE-1201', 'Nhập lô phôi Chemi 1.60', 'Nguyễn Văn Quản'),
    L('GD-010', 'PK-2611-020', '2026-12-01 15:30', 'P15', 'T15b', 'INBOUND', 4, 7, 'PO-CHE-1201', 'Nhập lô phôi Chemi 1.60', 'Nguyễn Văn Quản'),
    L('GD-009', 'PK-2611-019', '2026-11-28 17:10', 'P20', null, 'STOCKTAKE', -2, 34, '', 'Kiểm kê cuối tháng: thiếu 2 hộp', 'Nguyễn Văn Quản'),
    L('GD-008', 'PK-2611-018', '2026-11-26 11:00', 'P13', 'T13a', 'INBOUND', 10, 12, 'PO-ESS-1126', 'Nhập lô Essilor 1.60', 'Nguyễn Văn Quản'),
    L('GD-007', 'PK-2611-017', '2026-11-22 09:45', 'P17', 'T17a', 'RETURN_IN', 1, 1, 'ORD-2611-002', 'Khách trả phôi chưa cắt', 'Nguyễn Văn Quản'),
    L('GD-006', 'PK-2611-016', '2026-11-18 10:20', 'P01', 'V01c', 'SALE_OUT', -1, 0, 'ORD-2611-001', 'Bán qua POS', 'Hệ thống POS'),
    L('GD-005', 'PK-2611-015', '2026-11-15 09:00', 'P09', null, 'ADJUSTMENT', 1, 5, '', 'Tìm thấy 1 chiếc ở tủ trưng bày', 'Nguyễn Văn Quản')
  ]);

  // ===================== TRẠNG THÁI =====================
  const KEY = 'optic.p05.inventory.v1';
  let S;
  function fresh() { return { products: seedProducts(), ledger: seedLedger(), role: 'OWNER_ADMIN', slipSeq: 4, txSeq: 17, collapsed: false }; }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.products) return r; } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  const ui = { tab: 'stock', q: '', cat: 'ALL', stock: 'ALL', onlyOpt: false, open: new Set(), lq: '', ltype: 'ALL', lcat: 'ALL', lrange: 'ALL', lopt: false, lpage: 1, spage: 1, pq: '', ptype: 'ALL', ppage: 1, flash: new Set() };
  let draft = null;
  const PER_PAGE = 10, STOCK_PER_PAGE = 8, SLIP_PER_PAGE = 8;
  const ROLES = { OWNER_ADMIN: { edit: true, cost: true, who: 'Nguyễn Văn Quản' }, SALES_CASHIER: { edit: false, cost: false, who: 'Phạm Thu Hà' }, OPTOMETRIST: { edit: false, cost: false, who: 'KTV Khúc xạ' }, LAB_TECHNICIAN: { edit: true, cost: false, who: 'Lê Thị Hạnh (Lab)' } };
  const can = () => ROLES[S.role].edit;

  const prod = (id) => S.products.find((p) => p.id === id);
  const kindOf = (p) => (p.tiers ? (p.tiers.length ? 'tier' : 'tier-empty') : p.variants ? 'variant' : 'plain');
  const opts = (p) => p.tiers || p.variants || [];
  const optOf = (p, oid) => opts(p).find((o) => o.id === oid);
  const total = (p) => (p.tiers ? p.tiers : p.variants) ? opts(p).reduce((a, o) => a + o.stock, 0) : p.stock;
  const balOf = (p, oid) => (oid ? optOf(p, oid).stock : p.stock);
  const tierLabel = (t) => `SPH ${dio(t.sphFrom)} → ${dio(t.sphTo)} · CYL ${dio(t.cylFrom)} → ${dio(t.cylTo)}`;
  const optLabel = (p, o) => (!o ? '' : p.tiers ? tierLabel(o) : `${o.color} · ${o.size}`);
  const stockBadge = (p) => { const t = total(p); return t === 0 ? '<span class="badge badge-err">Hết hàng</span>' : t <= p.min ? '<span class="badge badge-warn">Sắp hết</span>' : '<span class="badge badge-ok">Đủ hàng</span>'; };
  const matchCat = (p, c) => c === 'ALL' || p.cat === c || (c === 'OTHER' && (p.cat === 'ACCESSORY' || p.cat === 'CONSUMABLE'));
  const TYPE = {
    INBOUND: ['Nhập kho NCC', 'badge-ok'], RETURN_IN: ['Khách trả hàng', 'badge-ok'], SALE_OUT: ['Bán hàng (POS)', 'badge-info'], LAB_CONSUME: ['Xuất cho Lab', 'badge-info'],
    LAB_SPOILAGE: ['Hao hụt / hỏng', 'badge-err'], ADJUSTMENT: ['Điều chỉnh', 'badge-warn'], STOCKTAKE: ['Kiểm kê', 'badge-warn']
  };

  function toast(msg, act) {
    const el = document.createElement('div'); el.className = 'toast'; el.appendChild(document.createTextNode(msg));
    if (act) { const b = document.createElement('button'); b.className = 'toast-act'; b.textContent = act.label; b.onclick = () => { el.remove(); act.fn(); }; el.appendChild(b); }
    $('#toastBox').appendChild(el);
    setTimeout(() => el.remove(), act ? 9000 : 3600);
  }
  function pagerHtml(key, page, pages, n, per, unit, note) {
    const from = n ? (page - 1) * per + 1 : 0, to = Math.min(page * per, n);
    const b = (p, label, dis, cls, aria) => `<button class="page-btn ${cls || ''}" data-pg="${key}:${p}" ${dis ? 'disabled' : ''} aria-label="${aria}" ${cls === 'active' ? 'aria-current="page"' : ''}>${label}</button>`;
    return `<div class="pager" data-testid="inv.pager.${key}"><span class="muted-xs">Hiển thị ${from}–${to} / ${n} ${unit}${note ? ' · ' + note : ''}</span>
      <div class="page-btns">${b(page - 1, '‹', page <= 1, '', 'Trang trước')}${Array.from({ length: pages }, (_, i) => b(i + 1, i + 1, false, page === i + 1 ? 'active' : '', 'Trang ' + (i + 1))).join('')}${b(page + 1, '›', page >= pages, '', 'Trang sau')}</div></div>`;
  }
  function bindPager() {
    $$('[data-pg]').forEach((b) => b.onclick = () => { const [k, p] = b.dataset.pg.split(':'); ui[k] = Number(p); rerenderTab(); });
  }
  const rerenderTab = () => (ui.tab === 'stock' ? renderStock() : ui.tab === 'ledger' ? renderLedger() : renderSlips());
  // ---- phiếu = nhóm các dòng sổ cùng mã phiếu
  const MODE_OF = { INBOUND: 'IN', RETURN_IN: 'IN', SALE_OUT: 'OUT', LAB_CONSUME: 'OUT', LAB_SPOILAGE: 'OUT', ADJUSTMENT: 'ADJ', STOCKTAKE: 'ADJ' };
  const SLIP_TITLE = { IN: 'Phiếu nhập kho', OUT: 'Phiếu xuất kho', ADJ: 'Phiếu điều chỉnh kho' };
  function slipGroups() {
    const m = new Map();
    S.ledger.forEach((t) => { if (!m.has(t.slip)) m.set(t.slip, { slip: t.slip, at: t.at, by: t.by, ref: t.ref, note: t.note, type: t.type, mode: MODE_OF[t.type], rows: [] }); m.get(t.slip).rows.push(t); });
    return Array.from(m.values()).map((g) => ({ ...g, rows: g.rows.slice().reverse(), inQ: g.rows.reduce((a, r) => a + (r.delta > 0 ? r.delta : 0), 0), outQ: g.rows.reduce((a, r) => a + (r.delta < 0 ? -r.delta : 0), 0) }));
  }

  // ===================== KHUNG (giữ nguyên bản chốt) =====================
  function renderSidebar() {
    const low = S.products.filter((p) => total(p) <= p.min).length;
    const R = S.role;
    const g = [
      { label: '', items: [['dashboard', 'Tổng quan', ['OWNER_ADMIN', 'SALES_CASHIER', 'OPTOMETRIST', 'LAB_TECHNICIAN']]] },
      { label: 'BÁN HÀNG', items: [['pos', 'POS bán hàng', ['OWNER_ADMIN', 'SALES_CASHIER', 'OPTOMETRIST']], ['budget', 'Tư vấn Ngân sách AI', ['OWNER_ADMIN', 'SALES_CASHIER', 'OPTOMETRIST']], ['orders', 'Đơn hàng', ['OWNER_ADMIN', 'SALES_CASHIER'], 3]] },
      { label: 'VẬN HÀNH KÍNH', items: [['exam', 'Đo mắt & Toa kính', ['OWNER_ADMIN', 'OPTOMETRIST', 'SALES_CASHIER']], ['lab', 'Sản xuất Lab & QC', ['OWNER_ADMIN', 'LAB_TECHNICIAN', 'OPTOMETRIST'], 3], ['customers', 'Khách hàng', ['OWNER_ADMIN', 'SALES_CASHIER', 'OPTOMETRIST']]] },
      { label: 'HÀNG HOÁ', items: [['catalog', 'Sản phẩm (Web & Ảnh)', ['OWNER_ADMIN', 'SALES_CASHIER']], ['inventory', 'Kho hàng & Giao dịch', ['OWNER_ADMIN', 'SALES_CASHIER', 'LAB_TECHNICIAN'], low, true]] },
      { label: 'CHĂM SÓC KHÁCH HÀNG', items: [['appointments', 'Lịch hẹn & Yêu cầu', ['OWNER_ADMIN', 'SALES_CASHIER', 'OPTOMETRIST'], 1, true], ['warranty', 'Bảo hành & Dịch vụ', ['OWNER_ADMIN', 'SALES_CASHIER', 'LAB_TECHNICIAN']], ['crm', 'CSKH Tự động & Zalo', ['OWNER_ADMIN', 'SALES_CASHIER']]] },
      { label: 'HỆ THỐNG', items: [['cms', 'Quản trị Website', ['OWNER_ADMIN']], ['settings', 'Cài đặt hệ thống', ['OWNER_ADMIN']]] }
    ];
    $('#sidebarNav').innerHTML = g.map((gr) => {
      const vis = gr.items.filter((i) => i[2].includes(R)); if (!vis.length) return '';
      return (gr.label ? `<div class="sidebar-group-label">${gr.label}</div>` : '') + vis.map((i) => `
        <button class="nav-item ${i[0] === 'inventory' ? 'active' : ''}" data-view="${i[0]}" data-testid="store.nav.${i[0]}" title="${i[1]}">${ICONS[i[0]]}<span class="nav-label">${i[1]}</span>${i[3] ? `<span class="nav-badge ${i[4] ? 'warn' : ''}">${i[3]}</span>` : ''}</button>`).join('');
    }).join('');
    $$('.nav-item', $('#sidebarNav')).forEach((b) => b.onclick = () => { if (b.dataset.view !== 'inventory') toast('Màn hình khác nằm ngoài phạm vi bản nháp này — khung điều hướng giữ nguyên bản chốt.'); closeMobileSidebar(); });
    $('#storeSurface').classList.toggle('sidebar-collapsed', !!S.collapsed);
    $('#roleSelect').value = S.role;
    $('#roleAvatar').textContent = { OWNER_ADMIN: 'Q', SALES_CASHIER: 'T', OPTOMETRIST: 'K', LAB_TECHNICIAN: 'L' }[S.role];
  }
  function openMobileSidebar() { $('#storeSidebar').classList.add('open'); $('#sidebarBackdrop').classList.remove('hidden'); }
  function closeMobileSidebar() { $('#storeSidebar').classList.remove('open'); $('#sidebarBackdrop').classList.add('hidden'); }

  // ===================== MÀN HÌNH CHÍNH =====================
  function render() {
    renderSidebar();
    const out = S.products.filter((p) => total(p) === 0).length;
    const low = S.products.filter((p) => total(p) > 0 && total(p) <= p.min).length;
    const todayN = S.ledger.filter((t) => t.at.startsWith('2026-12-07')).length;
    const noTier = S.products.filter((p) => kindOf(p) === 'tier-empty').length;
    $('#storeMain').innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Kho hàng &amp; Sổ giao dịch kho</h1>
          <p class="page-sub">Tồn kho theo từng <strong>biến thể (màu/size)</strong> và <strong>dải độ tròng (SPH × CYL)</strong> · mọi thay đổi đều ghi vào sổ giao dịch, không sửa/xoá được.</p></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          ${can() ? '' : '<span class="role-note">Vai trò này chỉ được xem. Lập phiếu: Chủ cửa hàng hoặc KTV Lab.</span>'}
          <button class="btn btn-primary" id="newSlipBtn" data-testid="inv.newSlip" ${can() ? '' : 'disabled style="opacity:.5;cursor:not-allowed"'}>${ic.plus}<span>Lập phiếu kho</span></button>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Mã đang theo dõi tồn</div><div class="kpi-val mono">${S.products.length} mã</div><div class="kpi-sub">${S.products.filter((p) => kindOf(p) === 'tier').length} tròng có dải độ · ${S.products.filter((p) => kindOf(p) === 'variant').length} gọng có biến thể</div></div>
        <div class="kpi-card amber"><div class="kpi-label">Sắp hết</div><div class="kpi-val mono">${low} mã</div><div class="kpi-sub">Tổng tồn ≤ định mức tối thiểu</div></div>
        <div class="kpi-card slate" style="border-left-color:var(--err-text)"><div class="kpi-label">Hết hàng</div><div class="kpi-val mono">${out} mã</div><div class="kpi-sub">${noTier ? noTier + ' tròng chưa khai báo dải độ' : 'Tổng tồn = 0'}</div></div>
        <div class="kpi-card blue"><div class="kpi-label">Giao dịch hôm nay</div><div class="kpi-val mono">${todayN}</div><div class="kpi-sub">${S.ledger.length} dòng trong sổ</div></div>
      </div>
      <div class="card">
        <div style="padding:0 16px"><div class="tabs" role="tablist" style="margin:0;border:none">
          <button class="tab ${ui.tab === 'stock' ? 'active' : ''}" data-tab="stock" role="tab" data-testid="inv.tab.stock">${ic.box}Tồn kho hiện tại <span class="count">${S.products.length}</span></button>
          <button class="tab ${ui.tab === 'ledger' ? 'active' : ''}" data-tab="ledger" role="tab" data-testid="inv.tab.ledger">${ic.book}Sổ giao dịch kho <span class="count">${S.ledger.length}</span></button>
          <button class="tab ${ui.tab === 'slips' ? 'active' : ''}" data-tab="slips" role="tab" data-testid="inv.tab.slips">${ic.file}Phiếu kho <span class="count">${slipGroups().length}</span></button>
        </div></div>
        <div id="tabBody" style="border-top:1px solid var(--border-subtle)"></div>
      </div>`;
    $$('[data-tab]').forEach((b) => b.onclick = () => { ui.tab = b.dataset.tab; render(); });
    $('#newSlipBtn').onclick = () => openSlip();
    rerenderTab();
  }

  function keepFocus(id, fn) { const el = $('#' + id); const pos = el ? el.selectionStart : 0; fn(); const n = $('#' + id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }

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
    const cost = ROLES[S.role].cost;
    const spages = Math.max(1, Math.ceil(list.length / STOCK_PER_PAGE)); ui.spage = Math.min(ui.spage, spages);
    const pageList = list.slice((ui.spage - 1) * STOCK_PER_PAGE, ui.spage * STOCK_PER_PAGE);
    const rows = pageList.map((p) => {
      const k = kindOf(p), o = opts(p), open = ui.open.has(p.id);
      const tag = k === 'tier' ? `<span class="opt-badge">${o.length} dải độ</span>` : k === 'variant' ? `<span class="opt-badge">${o.length} biến thể</span>` : k === 'tier-empty' ? '<span class="opt-badge warn">Chưa khai báo dải độ</span>' : '';
      let html = `<tr class="${ui.flash.has(p.id) ? 'flash' : ''}" data-pid="${p.id}">
        <td style="width:34px">${o.length ? `<button class="chev ${open ? 'open' : ''}" data-open="${p.id}" aria-label="Mở rộng ${esc(p.name)}" aria-expanded="${open}">${ic.chev}</button>` : ''}</td>
        <td class="mono">${p.sku}</td>
        <td><div style="font-weight:600;line-height:1.35">${esc(p.name)}</div><div style="margin-top:3px">${tag}</div></td>
        <td><span class="muted">${CATS[p.cat]}</span></td>
        ${cost ? `<td class="num mono">${fmtN(p.cost)}</td>` : ''}
        <td class="num mono" style="font-weight:700">${fmtN(total(p))} <span class="muted-xs" style="font-weight:400">${p.unit}</span></td>
        <td class="num mono muted">${p.min}</td>
        <td>${stockBadge(p)}</td>
        <td style="white-space:nowrap">${can() && k !== 'tier-empty' ? `<button class="btn btn-xs" data-slip="IN" data-p="${p.id}">Nhập</button> <button class="btn btn-xs" data-slip="OUT" data-p="${p.id}">Xuất</button>` : ''}</td></tr>`;
      if (open) {
        html += o.map((x) => `<tr class="sub-row ${ui.flash.has(x.id) ? 'flash' : ''}"><td></td><td class="mono muted-xs">${p.tiers ? '' : x.sku}</td>
          <td colspan="${cost ? 3 : 2}"><div class="cell-flex">${p.tiers ? `<span class="mono" style="font-size:12.5px">${tierLabel(x)}</span>` : `<span class="swatch" style="background:${x.hex}"></span><span>${esc(x.color)} · <span class="mono">${x.size}</span></span>`}</div></td>
          <td class="num mono" style="font-weight:700">${x.stock} <span class="muted-xs" style="font-weight:400">${p.unit}</span></td><td></td>
          <td>${x.stock === 0 ? '<span class="badge badge-err">Hết</span>' : ''}</td>
          <td style="white-space:nowrap">${can() ? `<button class="btn btn-xs" data-slip="IN" data-p="${p.id}" data-o="${x.id}">Nhập</button> <button class="btn btn-xs" data-slip="OUT" data-p="${p.id}" data-o="${x.id}" ${x.stock === 0 ? 'disabled style="opacity:.45"' : ''}>Xuất</button>` : ''}</td></tr>`).join('');
        if (p.tiers && !o.length) html += '';
      }
      if (k === 'tier-empty' && open) html += '';
      return html;
    }).join('');
    $('#tabBody').innerHTML = `
      <div class="toolbar">
        <input id="qInp" class="input search" placeholder="Tìm tên, SKU, màu…" value="${esc(ui.q)}" aria-label="Tìm hàng hoá" />
        <div class="pill-group">${CAT_FILTERS.map((c) => `<button class="pill ${ui.cat === c[0] ? 'active' : ''}" data-cat="${c[0]}">${c[1]}</button>`).join('')}</div>
        <select id="stSel" class="select" aria-label="Lọc tồn kho"><option value="ALL" ${ui.stock === 'ALL' ? 'selected' : ''}>Mọi tồn kho</option><option value="LOW" ${ui.stock === 'LOW' ? 'selected' : ''}>Sắp hết / hết hàng</option><option value="OUT" ${ui.stock === 'OUT' ? 'selected' : ''}>Hết hàng (0)</option></select>
        <span class="grow"></span>
        <label class="chk"><input type="checkbox" id="optOnly" ${ui.onlyOpt ? 'checked' : ''} />Chỉ mã có biến thể / dải độ</label>
        <button class="btn btn-sm" id="expAll">${ui.open.size ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}</button>
      </div>
      <div class="table-wrap"><table class="data-table" data-testid="inv.stockTable">
        <thead><tr><th></th><th>SKU</th><th>Hàng hoá / Vật tư</th><th>Nhóm</th>${cost ? '<th class="num">Giá vốn</th>' : ''}<th class="num">Tồn</th><th class="num">Định mức</th><th>Cảnh báo</th><th></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="9" class="empty">Không có hàng hoá khớp bộ lọc.</td></tr>`}</tbody></table></div>
      ${pagerHtml('spage', ui.spage, spages, list.length, STOCK_PER_PAGE, 'mã hàng', '')}
      <div style="padding:10px 16px;border-top:1px solid var(--border-subtle)" class="muted-xs">Tồn của sản phẩm có biến thể / dải độ = tổng tồn các biến thể / dải · Định mức cảnh báo áp dụng trên tổng. Bấm mũi tên ở đầu dòng để xem và nhập/xuất từng biến thể hoặc dải độ.</div>`;
    $('#qInp').oninput = (e) => { ui.q = e.target.value; ui.spage = 1; keepFocus('qInp', renderStock); };
    $$('[data-cat]').forEach((b) => b.onclick = () => { ui.cat = b.dataset.cat; ui.spage = 1; renderStock(); });
    $('#stSel').onchange = (e) => { ui.stock = e.target.value; ui.spage = 1; renderStock(); };
    $('#optOnly').onchange = (e) => { ui.onlyOpt = e.target.checked; ui.spage = 1; renderStock(); };
    $('#expAll').onclick = () => { if (ui.open.size) ui.open.clear(); else pageList.filter((p) => opts(p).length).forEach((p) => ui.open.add(p.id)); renderStock(); };
    $$('[data-open]').forEach((b) => b.onclick = () => { const id = b.dataset.open; ui.open.has(id) ? ui.open.delete(id) : ui.open.add(id); renderStock(); });
    bindPager();
    $$('[data-slip]').forEach((b) => b.onclick = () => openSlip({ mode: b.dataset.slip, pid: b.dataset.p, oid: b.dataset.o }));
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
      if (ui.lq) { const o = optOf(p, t.oid); const hay = `${p.name} ${p.sku} ${t.ref} ${t.slip} ${t.note} ${optLabel(p, o)}`.toLowerCase(); if (!hay.includes(ui.lq.toLowerCase())) return false; }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE)); ui.lpage = Math.min(ui.lpage, pages);
    const slice = list.slice((ui.lpage - 1) * PER_PAGE, ui.lpage * PER_PAGE);
    const slipCount = (s) => S.ledger.filter((t) => t.slip === s).length;
    $('#tabBody').innerHTML = `
      <div class="toolbar">
        <input id="lqInp" class="input search" placeholder="Tìm sản phẩm, chứng từ/PO, mã phiếu, diễn giải…" value="${esc(ui.lq)}" aria-label="Tìm trong sổ" />
        <select id="ltSel" class="select" aria-label="Loại giao dịch"><option value="ALL">Mọi loại giao dịch</option>${Object.keys(TYPE).map((k) => `<option value="${k}" ${ui.ltype === k ? 'selected' : ''}>${TYPE[k][0]}</option>`).join('')}</select>
        <select id="lcSel" class="select" aria-label="Nhóm hàng">${CAT_FILTERS.map((c) => `<option value="${c[0]}" ${ui.lcat === c[0] ? 'selected' : ''}>${c[0] === 'ALL' ? 'Mọi nhóm hàng' : c[1]}</option>`).join('')}</select>
        <select id="lrSel" class="select" aria-label="Thời gian">${[['ALL', 'Toàn bộ thời gian'], ['TODAY', 'Hôm nay'], ['7D', '7 ngày qua'], ['30D', '30 ngày qua']].map((r) => `<option value="${r[0]}" ${ui.lrange === r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select>
        <span class="grow"></span>
        <label class="chk"><input type="checkbox" id="loOnly" ${ui.lopt ? 'checked' : ''} />Chỉ dòng có biến thể / dải độ</label>
      </div>
      <div class="table-wrap"><table class="data-table" data-testid="inv.ledgerTable">
        <thead><tr><th>Thời gian</th><th>Phiếu</th><th>Loại</th><th>Hàng hoá</th><th>Biến thể / Dải độ</th><th class="num">+/−</th><th class="num">Tồn sau</th><th>Chứng từ / PO</th><th>Diễn giải</th><th>Người lập</th></tr></thead>
        <tbody>${slice.map((t) => { const p = prod(t.pid), o = optOf(p, t.oid); return `<tr class="${ui.flash.has(t.id) ? 'flash' : ''}">
          <td class="mono muted-xs" style="white-space:nowrap">${viDate(t.at)}</td>
          <td><div class="slip-cell"><button class="lnk-btn" data-viewslip="${t.slip}" title="Xem phiếu ${t.slip}">${t.slip}</button><button class="icon-btn-sm" data-printslip="${t.slip}" title="In phiếu ${t.slip}" aria-label="In phiếu ${t.slip}">${ic.print}</button></div><button class="lnk-sub" data-slipq="${t.slip}" title="Lọc các dòng cùng phiếu">${slipCount(t.slip)} dòng · lọc</button></td>
          <td><span class="badge ${TYPE[t.type][1]}">${TYPE[t.type][0]}</span></td>
          <td style="min-width:200px"><div style="font-weight:600;line-height:1.35">${esc(p.name)}</div><div class="mono muted-xs">${p.sku}</div></td>
          <td style="min-width:200px">${o ? (p.tiers ? `<span class="mono" style="font-size:12px">${tierLabel(o)}</span>` : `<div class="cell-flex"><span class="swatch" style="background:${o.hex}"></span><span>${esc(o.color)} · <span class="mono">${o.size}</span></span></div>`) : '<span class="muted-xs">—</span>'}</td>
          <td class="num delta ${t.delta > 0 ? 'pos' : 'neg'}">${sgn(t.delta)}</td>
          <td class="num mono">${t.after}</td>
          <td class="mono">${esc(t.ref) || '<span class="muted-xs">—</span>'}</td>
          <td class="muted" style="min-width:180px">${esc(t.note)}</td>
          <td class="muted-xs">${esc(t.by)}</td></tr>`; }).join('') || '<tr><td colspan="10" class="empty">Không có giao dịch khớp bộ lọc.</td></tr>'}</tbody></table></div>
      ${pagerHtml('lpage', ui.lpage, pages, list.length, PER_PAGE, 'dòng', 'Sổ bất biến: sai sót được sửa bằng phiếu Điều chỉnh mới')}`;
    $('#lqInp').oninput = (e) => { ui.lq = e.target.value; ui.lpage = 1; keepFocus('lqInp', renderLedger); };
    $('#ltSel').onchange = (e) => { ui.ltype = e.target.value; ui.lpage = 1; renderLedger(); };
    $('#lcSel').onchange = (e) => { ui.lcat = e.target.value; ui.lpage = 1; renderLedger(); };
    $('#lrSel').onchange = (e) => { ui.lrange = e.target.value; ui.lpage = 1; renderLedger(); };
    $('#loOnly').onchange = (e) => { ui.lopt = e.target.checked; ui.lpage = 1; renderLedger(); };
    bindPager();
    $$('[data-viewslip]').forEach((b) => b.onclick = () => openView(b.dataset.viewslip));
    $$('[data-printslip]').forEach((b) => b.onclick = () => openView(b.dataset.printslip, true));
    $$('[data-slipq]').forEach((b) => b.onclick = () => { ui.lq = b.dataset.slipq; ui.lpage = 1; renderLedger(); });
    ui.flash.clear();
  }

  // ---------- Phiếu kho (danh sách phiếu đã ghi sổ) ----------
  function renderSlips() {
    const q = ui.pq.trim().toLowerCase();
    const list = slipGroups().filter((g) => (ui.ptype === 'ALL' || g.mode === ui.ptype) && (!q || `${g.slip} ${g.ref} ${g.note} ${g.by}`.toLowerCase().includes(q)));
    const pages = Math.max(1, Math.ceil(list.length / SLIP_PER_PAGE)); ui.ppage = Math.min(ui.ppage, pages);
    const slice = list.slice((ui.ppage - 1) * SLIP_PER_PAGE, ui.ppage * SLIP_PER_PAGE);
    $('#tabBody').innerHTML = `
      <div class="toolbar">
        <input id="pqInp" class="input search" placeholder="Tìm mã phiếu, chứng từ/PO, diễn giải, người lập…" value="${esc(ui.pq)}" aria-label="Tìm phiếu kho" />
        <select id="ptSel" class="select" aria-label="Loại phiếu"><option value="ALL">Mọi loại phiếu</option>${['IN', 'OUT', 'ADJ'].map((m) => `<option value="${m}" ${ui.ptype === m ? 'selected' : ''}>${MODE_NAME[m]}</option>`).join('')}</select>
        <span class="grow"></span><span class="muted-xs">Mỗi phiếu gom các dòng cùng mã · xem lại, in hoặc lưu PDF để lưu trữ</span>
      </div>
      <div class="table-wrap"><table class="data-table" data-testid="inv.slipTable">
        <thead><tr><th>Mã phiếu</th><th>Thời gian</th><th>Loại phiếu</th><th>Chứng từ / PO</th><th class="num">Số dòng</th><th class="num">Nhập</th><th class="num">Xuất</th><th>Người lập</th><th>Diễn giải</th><th></th></tr></thead>
        <tbody>${slice.map((g) => `<tr class="${ui.flash.has(g.slip) ? 'flash' : ''}">
          <td><button class="lnk-btn" data-viewslip="${g.slip}" title="Xem phiếu">${g.slip}</button></td>
          <td class="mono muted-xs" style="white-space:nowrap">${viDate(g.at)}</td>
          <td><span class="badge ${TYPE[g.type][1]}">${MODE_NAME[g.mode]}</span><div class="muted-xs" style="margin-top:3px">${TYPE[g.type][0]}</div></td>
          <td class="mono">${esc(g.ref) || '<span class="muted-xs">—</span>'}</td>
          <td class="num mono">${g.rows.length}</td>
          <td class="num delta pos">${g.inQ ? '+' + g.inQ : '<span class="muted-xs" style="font-weight:400">—</span>'}</td>
          <td class="num delta neg">${g.outQ ? '−' + g.outQ : '<span class="muted-xs" style="font-weight:400">—</span>'}</td>
          <td class="muted-xs">${esc(g.by)}</td>
          <td class="muted" style="min-width:180px">${esc(g.note)}</td>
          <td style="white-space:nowrap"><button class="btn btn-xs" data-viewslip="${g.slip}">Xem</button> <button class="btn btn-xs" data-printslip="${g.slip}" data-testid="inv.slip.print">${ic.print}<span>In</span></button></td></tr>`).join('') || '<tr><td colspan="10" class="empty">Không có phiếu khớp bộ lọc.</td></tr>'}</tbody></table></div>
      ${pagerHtml('ppage', ui.ppage, pages, list.length, SLIP_PER_PAGE, 'phiếu', 'Phiếu đã ghi sổ không sửa/xoá được')}`;
    $('#pqInp').oninput = (e) => { ui.pq = e.target.value; ui.ppage = 1; keepFocus('pqInp', renderSlips); };
    $('#ptSel').onchange = (e) => { ui.ptype = e.target.value; ui.ppage = 1; renderSlips(); };
    bindPager();
    $$('[data-viewslip]').forEach((b) => b.onclick = () => openView(b.dataset.viewslip));
    $$('[data-printslip]').forEach((b) => b.onclick = () => openView(b.dataset.printslip, true));
    ui.flash.clear();
  }
  const MODE_NAME = { IN: 'Nhập kho', OUT: 'Xuất kho', ADJ: 'Điều chỉnh' };

  // ---------- Xem / In phiếu ----------
  function openView(slip, hint) {
    const g = slipGroups().find((x) => x.slip === slip); if (!g) return;
    const cost = ROLES[S.role].cost;
    const val = g.rows.reduce((a, r) => a + r.delta * prod(r.pid).cost, 0);
    const title = SLIP_TITLE[g.mode];
    $('#modalRoot').innerHTML = `
      <div class="modal-backdrop drawer-wrap" id="viewBackdrop" role="dialog" aria-modal="true" aria-labelledby="vwTitle">
        <div class="slip-card" data-testid="slip.view">
          <div class="slip-head no-print"><div><div class="drawer-eyebrow">PHIẾU KHO · ${g.slip}</div><h2 class="drawer-title" id="vwTitle">${title}</h2></div>
            <div class="head-actions"><button class="btn btn-primary btn-sm" id="vwPrint" data-testid="slip.print">${ic.print}<span>In phiếu</span></button><button class="icon-close-btn" id="vwClose" aria-label="Đóng">${ic.x}</button></div></div>
          <div class="slip-body paper-bg">
            ${hint ? `<div class="guide no-print" style="margin-bottom:12px">${ic.info}<div>Bấm <strong>In phiếu</strong> rồi chọn máy in hoặc <em>Lưu dưới dạng PDF</em> để lưu trữ. Chỉ phần giấy bên dưới được in.</div></div>` : ''}
            <article class="print-doc" data-testid="slip.doc">
              <div class="pd-top"><div class="pd-store"><strong>Kính Mắt Minh Quang</strong><br>148 Xã Đàn, Đống Đa, Hà Nội</div>
                <div class="pd-code">Mã phiếu: <strong class="mono">${g.slip}</strong><br>Ngày lập: <span class="mono">${viDate(g.at)}</span></div></div>
              <h2 class="pd-title">${title.toUpperCase()}</h2>
              <div class="pd-meta">
                <div><span>Loại / Lý do</span><b>${MODE_NAME[g.mode]} · ${TYPE[g.type][0]}</b></div>
                <div><span>Chứng từ / PO</span><b class="mono">${esc(g.ref) || '—'}</b></div>
                <div><span>Người lập</span><b>${esc(g.by)}</b></div>
                <div><span>Số dòng</span><b>${g.rows.length}</b></div>
                <div class="span-all"><span>Diễn giải</span><b>${esc(g.note) || '—'}</b></div>
              </div>
              <table class="pd-table"><thead><tr><th>#</th><th>Hàng hoá</th><th>Biến thể / Dải độ</th><th>ĐVT</th><th class="num">+/−</th><th class="num">Tồn sau</th></tr></thead>
                <tbody>${g.rows.map((r, n) => { const p = prod(r.pid), o = optOf(p, r.oid); return `<tr><td class="mono">${n + 1}</td><td><strong>${esc(p.name)}</strong><div class="mono sm">${p.sku}</div></td>
                  <td>${o ? (p.tiers ? `<span class="mono">${tierLabel(o)}</span>` : `${esc(o.color)} · <span class="mono">${o.size}</span><div class="mono sm">${o.sku || ''}</div>`) : '—'}</td>
                  <td>${p.unit}</td><td class="num delta ${r.delta > 0 ? 'pos' : 'neg'}">${sgn(r.delta)}</td><td class="num mono">${r.after}</td></tr>`; }).join('')}</tbody>
                <tfoot><tr><td colspan="4" style="text-align:right">Tổng nhập / xuất</td><td class="num"><span class="delta pos">${g.inQ ? '+' + g.inQ : ''}</span> <span class="delta neg">${g.outQ ? '−' + g.outQ : ''}</span></td><td></td></tr>
                ${cost ? `<tr><td colspan="4" style="text-align:right">Giá trị theo giá vốn</td><td class="num" colspan="2"><span class="delta ${val >= 0 ? 'pos' : 'neg'}">${val >= 0 ? '+' : '−'}${fmtVnd(Math.abs(val))}</span></td></tr>` : ''}</tfoot></table>
              <div class="pd-sign"><div><b>Người lập phiếu</b><span>(Ký, ghi rõ họ tên)</span></div><div><b>Thủ kho / KTV Lab</b><span>(Ký, ghi rõ họ tên)</span></div><div><b>Chủ cửa hàng</b><span>(Ký, ghi rõ họ tên)</span></div></div>
              <div class="pd-note">Phiếu đã ghi vào sổ giao dịch kho, không sửa hoặc xoá được. Nếu có sai sót, lập phiếu Điều chỉnh mới. In từ hệ thống lúc ${viDate(stamp(NOW)).slice(0, 16)}.</div>
            </article>
          </div>
          <div class="slip-foot no-print"><div class="muted" style="font-size:13px">Phiếu đã ghi sổ · chỉ xem, không sửa</div>
            <div style="display:flex;gap:8px"><button class="btn" id="vwLedger">Xem các dòng trong sổ</button><button class="btn" id="vwClose2">Đóng</button><button class="btn btn-primary" id="vwPrint2">${ic.print}<span>In / Lưu PDF</span></button></div></div>
        </div></div>`;
    ui.view = slip;
    const close = () => { ui.view = null; $('#modalRoot').innerHTML = ''; };
    $('#vwClose').onclick = $('#vwClose2').onclick = close;
    $('#vwPrint').onclick = $('#vwPrint2').onclick = () => window.print();
    $('#vwLedger').onclick = () => { close(); ui.tab = 'ledger'; ui.lq = slip; ui.ltype = 'ALL'; ui.lcat = 'ALL'; ui.lrange = 'ALL'; ui.lopt = false; ui.lpage = 1; render(); };
    $('#viewBackdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'viewBackdrop') close(); });
  }

  // ===================== PHIẾU KHO =====================
  const MODE_META = {
    IN: { name: 'Nhập kho', icon: ic.plus, reasons: [['INBOUND', 'Nhập hàng từ nhà cung cấp (NCC)'], ['RETURN_IN', 'Khách trả hàng nhập lại kho']], ref: 'Số chứng từ / PO nhà cung cấp', refPh: 'VD: PO-ESS-1207', refHint: 'Nên nhập để đối chiếu hoá đơn NCC.', noteReq: false,
      guide: 'Chọn hàng, <strong>chọn đúng biến thể hoặc dải độ</strong> rồi nhập số lượng nhận thực tế. Tồn của từng biến thể / dải được cộng riêng.' },
    OUT: { name: 'Xuất kho', icon: ic.minus, reasons: [['LAB_CONSUME', 'Xuất phôi / gọng cho phiếu Lab'], ['LAB_SPOILAGE', 'Hao hụt, mài hỏng, vỡ'], ['ADJUSTMENT', 'Xuất khác (tặng, trả NCC…)']], ref: 'Mã phiếu Lab / chứng từ', refPh: 'VD: JOB-2612-005', refHint: 'Xuất cho Lab: nhập mã phiếu JOB để truy vết.', noteReq: false,
      guide: 'Không xuất quá <strong>tồn hiện tại của đúng biến thể / dải độ</strong>. Hệ thống báo ngay trên dòng nếu vượt tồn.' },
    ADJ: { name: 'Điều chỉnh', icon: ic.adj, reasons: [['ADJUSTMENT', 'Điều chỉnh tăng / giảm trực tiếp'], ['STOCKTAKE', 'Kiểm kê: nhập số đếm thực tế']], ref: 'Số chứng từ / biên bản kiểm kê', refPh: 'VD: KK-2612', refHint: 'Không bắt buộc.', noteReq: true,
      guide: 'Dùng khi tồn sổ sách lệch thực tế. <strong>Bắt buộc ghi diễn giải</strong> để chủ cửa hàng đối chiếu. Chọn <em>Kiểm kê</em> để nhập số đếm thực tế, hệ thống tự tính chênh lệch.' }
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
  function lineMsg(l, i) {
    const u = i.p ? i.p.unit : '';
    switch (i.st) {
      case 'pick': return `<span class="m warn">${ic.warn}${i.k === 'tier' ? '<span><strong>Chọn dải độ SPH/CYL</strong> của tròng này — tồn được theo dõi riêng từng dải.</span>' : '<span><strong>Chọn màu / size</strong> của gọng này — tồn được theo dõi riêng từng biến thể.</span>'}</span>`;
      case 'setup': return `<span class="m err">${ic.warn}<span>Tròng này <strong>chưa khai báo dải độ</strong>, nên chưa nhập kho được. Mở <em>Sản phẩm</em> để thêm dải độ (hoặc nhập tồn đầu kỳ ở đó), rồi quay lại.</span></span>`;
      case 'qty': if (i.cur === 0 && (draft.mode === 'OUT' || (draft.mode === 'ADJ' && !isCount() && l.sign === -1))) return `<span class="m err">${ic.warn}Biến thể / dải này đang <strong>hết hàng (0 ${u})</strong> — không có gì để xuất. Chọn dải khác hoặc đổi sang phiếu Nhập.</span>`;
        return draft.showErr ? `<span class="m warn">${ic.warn}Nhập số lượng ${isCount() ? 'đếm được' : ''} (số nguyên).</span>` : '';
      case 'qtybad': return `<span class="m err">${ic.warn}Số lượng phải là số nguyên ${isCount() ? 'từ 0' : 'lớn hơn 0'}.</span>`;
      case 'dup': return `<span class="m err">${ic.warn}Biến thể / dải này đã có ở dòng khác trong phiếu — gộp số lượng vào một dòng.</span>`;
      case 'over': return `<span class="m err">${ic.warn}<span>Kho chỉ còn <strong>${i.cur} ${u}</strong> — không thể ${draft.mode === 'OUT' ? 'xuất' : 'giảm'} ${i.q}.</span></span>${i.cur > 0 ? `<button class="lnk" data-fixmax="${l.id}">Xuất tối đa ${i.cur} ${u}</button>` : ''}`;
      case 'zero': return `<span class="m warn">${ic.info}Số đếm trùng với tồn hiện tại — không cần điều chỉnh, có thể bỏ dòng này.</span>`;
      case 'ok': return i.after === 0 ? `<span class="m warn">${ic.info}Sau phiếu này biến thể / dải sẽ <strong>hết hàng</strong>.</span>` : '';
      default: return '';
    }
  }
  const isBad = (i, l) => ['setup', 'qtybad', 'dup', 'over', 'zero'].includes(i.st) || (draft.showErr && ['empty', 'pick', 'qty'].includes(i.st));

  function renderSlip() {
    const M = MODE_META[draft.mode];
    const root = $('#modalRoot');
    if (draft.step === 'confirm') { renderConfirm(); return; }
    root.innerHTML = `
      <div class="modal-backdrop drawer-wrap" id="slipBackdrop" role="dialog" aria-modal="true" aria-labelledby="slipTitle">
        <div class="slip-card" data-testid="slip.dialog">
          <div class="slip-head"><div><div class="drawer-eyebrow">SỔ GIAO DỊCH KHO · PHIẾU MỚI</div><h2 class="drawer-title" id="slipTitle">Lập phiếu Nhập / Xuất / Điều chỉnh kho</h2></div>
            <button class="icon-close-btn" id="slipClose" aria-label="Đóng">${ic.x}</button></div>
          <div class="slip-body">
            <div class="slip-grid">
              <div class="field"><label>Loại phiếu</label>
                <div class="seg mode" role="tablist">${['IN', 'OUT', 'ADJ'].map((m) => `<button type="button" data-mode="${m}" class="${draft.mode === m ? 'active' : ''}" data-testid="slip.mode.${m}">${MODE_META[m].icon}${MODE_META[m].name}</button>`).join('')}</div></div>
              <div class="field"><label for="reasonSel">Lý do</label><select id="reasonSel" class="select" data-testid="slip.reason">${M.reasons.map((r) => `<option value="${r[0]}" ${draft.reason === r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select></div>
              <div class="field"><label for="refInp">${M.ref}</label><input id="refInp" class="input mono" placeholder="${M.refPh}" value="${esc(draft.ref)}" data-testid="slip.ref" /><div class="hint">${M.refHint}</div></div>
              <div class="field span-all"><label for="noteInp">Diễn giải ${M.noteReq ? '<span style="color:var(--err-text)">*</span> <span class="muted-xs" style="font-weight:400">(bắt buộc với phiếu điều chỉnh)</span>' : '<span class="muted-xs" style="font-weight:400">(không bắt buộc)</span>'}</label>
                <input id="noteInp" class="input" placeholder="${draft.mode === 'ADJ' ? 'VD: Kiểm kê cuối tháng — đếm thiếu 1 cặp do mài hỏng chưa ghi' : 'VD: Nhập lô hàng tháng 12 từ NPP miền Bắc'}" value="${esc(draft.note)}" data-testid="slip.note" /></div>
            </div>
            <div class="guide" style="margin:14px 0">${ic.info}<div>${M.guide}</div></div>
            <div class="lines" id="linesBox" data-testid="slip.lines"></div>
            <div id="issueBox" style="margin-top:12px"></div>
          </div>
          <div class="slip-foot">
            <div id="slipSummary" class="muted" style="font-size:13px"></div>
            <div style="display:flex;gap:8px"><button class="btn" id="slipCancel">Hủy phiếu</button><button class="btn btn-primary" id="slipReview" data-testid="slip.review">Kiểm tra &amp; xem lại phiếu</button></div>
          </div>
        </div></div>`;
    $('#slipClose').onclick = $('#slipCancel').onclick = closeSlip;
    $('#slipBackdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'slipBackdrop' && !draft.lines.some((l) => l.pid)) closeSlip(); });
    $$('[data-mode]').forEach((b) => b.onclick = () => { draft.mode = b.dataset.mode; draft.reason = MODE_META[draft.mode].reasons[0][0]; draft.lines.forEach((l) => { l.qty = ''; l.sign = 1; }); draft.showErr = false; renderSlip(); });
    $('#reasonSel').onchange = (e) => { draft.reason = e.target.value; draft.lines.forEach((l) => { l.qty = ''; }); renderSlip(); };
    $('#refInp').oninput = (e) => draft.ref = e.target.value;
    $('#noteInp').oninput = (e) => { draft.note = e.target.value; refreshIssues(); };
    $('#slipReview').onclick = reviewSlip;
    renderLines();
  }
  function closeSlip() {
    if (draft && draft.lines.some((l) => l.pid && (l.oid || l.qty)) && !confirm('Hủy phiếu đang nhập? Các dòng đã nhập sẽ mất.')) return;
    draft = null; $('#modalRoot').innerHTML = '';
  }

  function renderLines() {
    const M = MODE_META[draft.mode];
    const qLabel = isCount() ? 'Số đếm thực tế' : draft.mode === 'ADJ' ? 'Tăng / giảm' : 'Số lượng';
    const head = `<div class="ln-head"><span>#</span><span>Hàng hoá</span><span>Biến thể / Dải độ</span><span style="text-align:right">Tồn hiện tại</span><span style="text-align:right">${qLabel}</span><span style="text-align:right">Tồn sau phiếu</span><span></span></div>`;
    const body = draft.lines.map((l, idx) => {
      const p = l.pid ? prod(l.pid) : null, k = p ? kindOf(p) : null, o = p && l.oid ? optOf(p, l.oid) : null;
      const i = info(l);
      const prodBtn = `<button type="button" class="pick-btn ${!p && draft.showErr ? 'need' : ''}" data-pickprod="${l.id}" data-testid="slip.line.${idx}.product">${p ? `<span class="t"><strong>${esc(p.name)}</strong><br><span class="mono muted-xs">${p.sku}</span></span>` : '<span class="t ph">Chọn hàng hoá / phôi / vật tư…</span>'}<span class="muted-xs">▾</span></button>`;
      let optCell;
      if (!p) optCell = '<button type="button" class="pick-btn off" disabled><span class="t ph">Chọn hàng hoá trước</span></button>';
      else if (k === 'plain') optCell = '<div class="muted-xs" style="padding:0 4px">Không có biến thể / dải độ</div>';
      else if (k === 'tier-empty') optCell = '<button type="button" class="pick-btn off" disabled><span class="t ph">Chưa có dải độ</span></button>';
      else optCell = `<button type="button" class="pick-btn ${!o ? 'need' : ''}" data-pickopt="${l.id}" data-testid="slip.line.${idx}.option">${o ? `<span class="t">${p.tiers ? `<span class="mono" style="font-size:12px">${tierLabel(o)}</span>` : `<span class="cell-flex"><span class="swatch" style="background:${o.hex}"></span>${esc(o.color)} · <span class="mono">${o.size}</span></span>`}</span>` : `<span class="t">${k === 'tier' ? 'Chọn dải độ SPH / CYL…' : 'Chọn màu / size…'}</span>`}<span style="font-size:11px">▾</span></button>`;
      const qtyCell = `<div class="qty-wrap">${draft.mode === 'ADJ' && !isCount() ? `<div class="sign"><button type="button" data-sign="${l.id}" data-v="1" class="plus ${l.sign === 1 ? 'active' : ''}" aria-label="Tăng">+</button><button type="button" data-sign="${l.id}" data-v="-1" class="minus ${l.sign === -1 ? 'active' : ''}" aria-label="Giảm">−</button></div>` : ''}<input class="input ${isBad(i, l) && ['qtybad', 'over', 'zero'].includes(i.st) ? 'bad' : ''}" inputmode="numeric" data-qty="${l.id}" value="${esc(l.qty)}" placeholder="0" aria-label="Số lượng dòng ${idx + 1}" ${!p || i.st === 'pick' || i.st === 'setup' ? 'disabled' : ''} data-testid="slip.line.${idx}.qty" /></div>`;
      return `<div class="ln ${isBad(i, l) ? 'bad' : ''}" data-ln="${l.id}">
        <div class="ln-row"><span class="idx">${idx + 1}</span><div>${prodBtn}</div><div>${optCell}</div>
          <div class="n" data-cur="${l.id}">${['empty', 'pick', 'setup'].includes(i.st) ? '<span class="muted-xs">—</span>' : `<b>${i.cur}</b> <span class="muted-xs">${p.unit}</span>`}</div>
          <div>${qtyCell}</div>
          <div class="n" data-after="${l.id}"></div>
          <button type="button" class="icon-close-btn" data-del="${l.id}" aria-label="Xoá dòng ${idx + 1}" title="Xoá dòng" ${draft.lines.length === 1 && !l.pid ? 'disabled style="opacity:.4"' : ''}>${ic.x}</button></div>
        <div class="ln-msg" data-msg="${l.id}"></div>
        ${draft.picker && draft.picker.lid === l.id ? pickerHtml(l) : ''}
      </div>`;
    }).join('');
    $('#linesBox').innerHTML = head + body + `<div class="lines-foot"><button class="btn btn-sm" id="addLine" data-testid="slip.addLine">${ic.plus}Thêm dòng hàng</button><span class="muted-xs" style="align-self:center">Mỗi biến thể / dải độ là một dòng riêng.</span></div>`;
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
    $$('[data-fixmax]', box).forEach((b) => b.onclick = () => { const l = lineBy(Number(b.dataset.fixmax)); l.qty = String(balOf(prod(l.pid), l.oid)); renderLines(); });
    $('#addLine').onclick = () => {
      const last = draft.lines[draft.lines.length - 1];
      const l = newLine(); draft.lines.push(l); draft.picker = { lid: l.id, step: 'product', q: '', cat: 'ALL' }; renderLines();
      setTimeout(() => $('#pkQ') && $('#pkQ').focus(), 0);
    };
    bindPicker();
  }

  // Cập nhật phần tính toán mà không dựng lại ô nhập (giữ nguyên con trỏ)
  function refreshComputed(light) {
    draft.lines.forEach((l) => {
      const i = info(l), p = i.p;
      const ln = $(`[data-ln="${l.id}"]`); if (!ln) return;
      const after = $(`[data-after="${l.id}"]`);
      after.innerHTML = i.st === 'ok' ? `<b class="delta ${i.delta >= 0 ? 'pos' : 'neg'}">${i.after}</b> <span class="muted-xs">${p.unit}</span><div class="delta ${i.delta >= 0 ? 'pos' : 'neg'}" style="font-size:11px">${sgn(i.delta)}</div>`
        : i.st === 'over' ? `<b class="delta neg">${i.after}</b>` : '<span class="muted-xs">—</span>';
      $(`[data-msg="${l.id}"]`).innerHTML = lineMsg(l, i);
      ln.classList.toggle('bad', isBad(i, l));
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
  const PMSG = { empty: 'chưa chọn hàng hoá', pick: 'chưa chọn biến thể / dải độ', qty: 'chưa nhập số lượng', qtybad: 'số lượng không hợp lệ', dup: 'trùng biến thể / dải với dòng khác', over: 'vượt tồn hiện tại', zero: 'không có chênh lệch', setup: 'tròng chưa có dải độ' };
  function refreshIssues() {
    const ps = problems(), okLines = draft.lines.filter((l) => info(l).st === 'ok');
    const sum = okLines.reduce((a, l) => { const i = info(l); a.in += i.delta > 0 ? i.delta : 0; a.out += i.delta < 0 ? -i.delta : 0; return a; }, { in: 0, out: 0 });
    $('#slipSummary').innerHTML = `<strong>${draft.lines.length} dòng</strong> · hợp lệ ${okLines.length}${sum.in ? ` · <span class="delta pos">+${sum.in}</span>` : ''}${sum.out ? ` · <span class="delta neg">−${sum.out}</span>` : ''}`;
    const box = $('#issueBox');
    if (!draft.showErr) { box.innerHTML = ''; return; }
    box.innerHTML = ps.length ? `<div class="guide err">${ic.warn}<div><strong>Chưa ghi được — cần sửa ${ps.length} mục:</strong><ul style="margin:4px 0 0;padding-left:18px">${ps.map((x) => x.st === 'note' ? '<li>Điền <em>Diễn giải</em> cho phiếu điều chỉnh.</li>' : x.st === 'note2' ? '<li>Ghi <em>Diễn giải</em> nguyên nhân hao hụt / hỏng.</li>' : `<li>Dòng ${x.idx + 1}: ${PMSG[x.st]}${x.p ? ' — ' + esc(x.p.name) : ''}</li>`).join('')}</ul></div></div>` : '';
  }
  function reviewSlip() {
    // bỏ các dòng trống hoàn toàn (không chọn gì) nếu còn dòng khác
    if (draft.lines.length > 1) draft.lines = draft.lines.filter((l) => l.pid || l.qty);
    if (!draft.lines.length) draft.lines.push(newLine());
    draft.showErr = true; draft.picker = null;
    const ps = problems();
    if (ps.length) { renderLines(); const first = ps.find((x) => x.id); if (first) { const el = $(`[data-ln="${first.id}"]`); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else if (ps[0].st.startsWith('note')) { $('#noteInp').focus(); } return; }
    draft.step = 'confirm'; draft.ack = false; renderConfirm();
  }

  // ---------- Bộ chọn ----------
  function pickerHtml(l) {
    const pk = draft.picker;
    if (pk.step === 'product') {
      const list = S.products.filter((p) => matchCat(p, pk.cat) && (!pk.q || (p.name + ' ' + p.sku).toLowerCase().includes(pk.q.toLowerCase())));
      return `<div class="picker" data-testid="slip.picker.product"><div class="picker-head"><span>Chọn hàng hoá cho dòng ${draft.lines.indexOf(l) + 1}</span><button type="button" class="lnk" data-pkclose>Đóng</button></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input id="pkQ" class="input" style="flex:1;min-width:200px" placeholder="Tìm theo tên hoặc SKU…" value="${esc(pk.q)}" aria-label="Tìm hàng hoá" />
        <div class="pill-group">${CAT_FILTERS.map((c) => `<button type="button" class="pill ${pk.cat === c[0] ? 'active' : ''}" data-pkcat="${c[0]}">${c[1]}</button>`).join('')}</div></div>
        <div class="prod-list" id="pkList">${list.map((p) => { const k = kindOf(p); return `<button type="button" class="prod-item" data-pkprod="${p.id}"><div><div class="nm">${esc(p.name)}</div><div class="sk">${p.sku} · ${CATS[p.cat]}</div></div>
          <div style="display:flex;gap:8px;align-items:center;flex:none">${k === 'tier' ? `<span class="opt-badge">${opts(p).length} dải độ</span>` : k === 'variant' ? `<span class="opt-badge">${opts(p).length} biến thể</span>` : k === 'tier-empty' ? '<span class="opt-badge warn">chưa có dải độ</span>' : ''}<span class="mono" style="font-weight:700;font-size:12.5px">${total(p)} ${p.unit}</span></div></button>`; }).join('') || '<div class="empty">Không tìm thấy hàng hoá.</div>'}</div></div>`;
    }
    const p = prod(l.pid), k = kindOf(p);
    const used = new Set(draft.lines.filter((x) => x.id !== l.id && x.pid === l.pid).map((x) => x.oid));
    const finder = k === 'tier' ? `<div class="finder"><div class="field"><label for="fSph">SPH khách (độ cầu)</label><input id="fSph" class="input sm mono" placeholder="VD: -3.50" inputmode="decimal" value="${esc(pk.sph || '')}" /></div>
      <div class="field"><label for="fCyl">CYL khách (loạn)</label><input id="fCyl" class="input sm mono" placeholder="VD: -0.75 hoặc 0" inputmode="decimal" value="${esc(pk.cyl || '')}" /></div>
      <div class="res" id="fRes"></div></div>` : '';
    return `<div class="picker" data-testid="slip.picker.option"><div class="picker-head"><span>${k === 'tier' ? 'Chọn dải độ' : 'Chọn biến thể (màu / size)'} — <span style="font-weight:600">${esc(p.name)}</span></span><span><button type="button" class="lnk" data-pkback>← Đổi hàng hoá</button> &nbsp; <button type="button" class="lnk" data-pkclose>Đóng</button></span></div>
      ${k === 'tier' ? '<div class="muted-xs" style="margin-bottom:8px">Mỗi dải gồm khoảng SPH (cận/viễn) × CYL (loạn). Số trên thẻ là <strong>tồn hiện tại của dải đó</strong>. Nhập độ khách để hệ thống gợi ý đúng dải.</div>' : '<div class="muted-xs" style="margin-bottom:8px">Số trên thẻ là <strong>tồn hiện tại của biến thể đó</strong>.</div>'}
      ${finder}
      <div class="opt-grid" role="listbox">${opts(p).map((o) => { const dis = used.has(o.id); return `<button type="button" role="option" class="opt-card" data-pkopt="${o.id}" ${dis ? 'disabled' : ''}>
        <div class="r1"><span class="cell-flex">${p.tiers ? `<span class="mono">SPH ${dio(o.sphFrom)} → ${dio(o.sphTo)}</span>` : `<span class="swatch" style="background:${o.hex}"></span>${esc(o.color)}`}</span><span class="stk" style="color:${o.stock === 0 ? 'var(--err-text)' : 'inherit'}">${o.stock} ${p.unit}</span></div>
        <div class="r2">${p.tiers ? `CYL ${dio(o.cylFrom)} → ${dio(o.cylTo)}` : `${o.size} · ${o.sku}`}</div>
        ${dis ? '<div class="muted-xs">Đã có trong phiếu</div>' : o.stock === 0 ? '<div><span class="badge badge-err" style="font-size:10.5px">Hết hàng</span></div>' : ''}</button>`; }).join('')}</div></div>`;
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
      const p = prod(b.dataset.pkprod); l.pid = p.id; l.oid = ''; l.qty = '';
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
        const s = parseFloat(fs.value.replace(',', '.')); const c0 = fc.value.trim() === '' ? 0 : parseFloat(fc.value.replace(',', '.'));
        if (fs.value.trim() === '' || isNaN(s)) { res.innerHTML = '<span class="muted-xs">Nhập SPH để tìm dải phù hợp (CYL bỏ trống = 0).</span>'; return; }
        if (s > 0 || c0 > 0) { res.innerHTML = `<span style="color:var(--warn-text)">Dải độ tròng trong kho dùng quy ước cận (−) và loạn (−). Kiểm tra lại dấu.</span>`; return; }
        const t = tierHit(p, s, c0);
        if (!t) res.innerHTML = `<span style="color:var(--err-text)">Không có dải nào chứa SPH ${dio(s)} / CYL ${dio(c0)} — sản phẩm này chưa phủ độ này.</span>`;
        else { const card = $(`[data-pkopt="${t.id}"]`, root); card && card.classList.add('hit'); res.innerHTML = `<span style="color:var(--ok-text)"><strong>Gợi ý:</strong> ${tierLabel(t)} (tồn ${t.stock} cặp)</span>`; }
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
    const cost = ROLES[S.role].cost;
    const needAck = draft.mode === 'ADJ' && sumOut > 0;
    const reasonName = M.reasons.find((r) => r[0] === draft.reason)[1];
    $('#modalRoot').innerHTML = `
      <div class="modal-backdrop drawer-wrap" role="dialog" aria-modal="true" aria-labelledby="cfTitle"><div class="slip-card" data-testid="slip.confirm">
        <div class="slip-head"><div><div class="drawer-eyebrow">XÁC NHẬN TRƯỚC KHI GHI SỔ</div><h2 class="drawer-title" id="cfTitle">Xem lại phiếu ${M.name.toLowerCase()}</h2></div><button class="icon-close-btn" id="cfClose" aria-label="Đóng">${ic.x}</button></div>
        <div class="slip-body">
          <div class="confirm-sum">
            <div class="c"><div class="k">Loại · Lý do</div><div class="v" style="font-size:13.5px">${M.name} · ${reasonName}</div></div>
            <div class="c"><div class="k">Chứng từ / PO</div><div class="v mono" style="font-size:13.5px">${esc(draft.ref) || '—'}</div></div>
            <div class="c"><div class="k">Tổng nhập / xuất</div><div class="v">${sumIn ? `<span class="delta pos">+${sumIn}</span>` : ''} ${sumOut ? `<span class="delta neg">−${sumOut}</span>` : ''}</div></div>
            <div class="c"><div class="k">${cost ? 'Giá trị theo giá vốn' : 'Số dòng'}</div><div class="v">${cost ? `<span class="delta ${val >= 0 ? 'pos' : 'neg'}">${val >= 0 ? '+' : '−'}${fmtVnd(Math.abs(val))}</span>` : rows.length}</div></div>
          </div>
          ${draft.note ? `<div class="muted" style="margin-bottom:12px;font-size:13px"><strong>Diễn giải:</strong> ${esc(draft.note)}</div>` : ''}
          <div class="table-wrap" style="border:1px solid var(--border-subtle);border-radius:10px"><table class="data-table">
            <thead><tr><th>#</th><th>Hàng hoá</th><th>Biến thể / Dải độ</th><th class="num">Tồn trước</th><th class="num">+/−</th><th class="num">Tồn sau</th></tr></thead>
            <tbody>${rows.map((r, n) => { const o = r.l.oid ? optOf(r.i.p, r.l.oid) : null; return `<tr><td class="mono muted-xs">${n + 1}</td><td><strong>${esc(r.i.p.name)}</strong><div class="mono muted-xs">${r.i.p.sku}</div></td><td>${o ? (r.i.p.tiers ? `<span class="mono" style="font-size:12px">${tierLabel(o)}</span>` : `<span class="cell-flex"><span class="swatch" style="background:${o.hex}"></span>${esc(o.color)} · <span class="mono">${o.size}</span></span>`) : '<span class="muted-xs">—</span>'}</td>
              <td class="num mono">${r.i.cur}</td><td class="num delta ${r.i.delta >= 0 ? 'pos' : 'neg'}">${sgn(r.i.delta)} <span class="muted-xs" style="font-weight:400">${r.i.p.unit}</span></td><td class="num mono" style="font-weight:700">${r.i.after}${r.i.after === 0 ? ' <span class="badge badge-warn">hết</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div>
          <div class="guide warn" style="margin-top:14px">${ic.warn}<div>Sau khi ghi, các dòng <strong>không sửa hoặc xoá được</strong>. Nếu nhập nhầm, lập phiếu Điều chỉnh mới để đưa tồn về đúng.</div></div>
          ${needAck ? `<div style="margin-top:12px"><label class="chk"><input type="checkbox" id="ackChk" ${draft.ack ? 'checked' : ''} />Tôi đã kiểm đếm thực tế và đồng ý giảm tồn ${sumOut} đơn vị</label></div>` : ''}
        </div>
        <div class="slip-foot"><div class="muted" style="font-size:13px">${rows.length} dòng · ghi bởi <strong>${ROLES[S.role].who}</strong> lúc ${viDate(stamp(NOW)).slice(0, 16)}</div>
          <div style="display:flex;gap:8px"><button class="btn" id="cfBack">← Quay lại sửa</button><button class="btn btn-primary" id="cfOk" data-testid="slip.commit" ${needAck && !draft.ack ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>Xác nhận ghi sổ</button></div></div>
      </div></div>`;
    $('#cfClose').onclick = closeSlip;
    $('#cfBack').onclick = () => { draft.step = 'edit'; draft.showErr = false; renderSlip(); };
    const ack = $('#ackChk'); if (ack) ack.onchange = () => { draft.ack = ack.checked; renderConfirm(); };
    $('#cfOk').onclick = commit;
  }
  function commit() {
    const slip = 'PK-2612-' + String(S.slipSeq++).padStart(3, '0');
    const at = stamp(NOW); const rows = draft.lines.map((l) => ({ l, i: info(l) }));
    const newTx = [];
    rows.forEach((r) => {
      const p = r.i.p; if (r.l.oid) optOf(p, r.l.oid).stock = r.i.after; else p.stock = r.i.after;
      const type = draft.reason;
      const t = { id: 'GD-' + String(S.txSeq++).padStart(3, '0'), slip, at, pid: p.id, oid: r.l.oid || null, type, delta: r.i.delta, after: r.i.after, ref: draft.ref.trim(), note: draft.note.trim() || MODE_META[draft.mode].reasons.find((x) => x[0] === draft.reason)[1], by: ROLES[S.role].who };
      S.ledger.unshift(t); newTx.push(t); ui.flash.add(t.id); ui.flash.add(p.id); if (r.l.oid) ui.flash.add(r.l.oid); ui.open.add(p.id);
    });
    save(); draft = null; $('#modalRoot').innerHTML = '';
    ui.tab = 'ledger'; ui.lq = slip; ui.ltype = 'ALL'; ui.lcat = 'ALL'; ui.lrange = 'ALL'; ui.lopt = false; ui.lpage = 1;
    render(); toast(`Đã ghi sổ phiếu ${slip}: ${newTx.length} dòng · tồn kho đã cập nhật.`, { label: 'Xem / In phiếu', fn: () => openView(slip, true) });
  }

  // ===================== SỰ KIỆN KHUNG =====================
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.view) { ui.view = null; $('#modalRoot').innerHTML = ''; return; } if (e.key === 'Escape' && draft) { if (draft.picker) { draft.picker = null; draft.step === 'edit' && renderLines(); } else closeSlip(); } });
  $('#sidebarCollapseBtn').onclick = () => { S.collapsed = !S.collapsed; save(); renderSidebar(); };
  $('#mobileMenuBtn').onclick = openMobileSidebar; $('#sidebarBackdrop').onclick = closeMobileSidebar;
  $('#roleSelect').onchange = (e) => { S.role = e.target.value; save(); render(); };
  $('#resetDemoBtn').onclick = () => { S = fresh(); save(); Object.assign(ui, { tab: 'stock', q: '', cat: 'ALL', stock: 'ALL', onlyOpt: false, lq: '', ltype: 'ALL', lcat: 'ALL', lrange: 'ALL', lopt: false, lpage: 1, spage: 1, pq: '', ptype: 'ALL', ppage: 1 }); ui.open.clear(); ui.view = null; draft = null; $('#modalRoot').innerHTML = ''; render(); toast('Đã khôi phục dữ liệu mẫu.'); };
  ['pubBtn', 'headerNewOrderBtn', 'openZaloBtn', 'globalSearchTrigger'].forEach((id) => { const el = $('#' + id); if (el) el.onclick = () => toast('Ngoài phạm vi bản nháp này — chỉ thiết kế màn hình Kho hàng.'); });
  render();
})();
