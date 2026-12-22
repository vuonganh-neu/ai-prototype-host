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

const E = (sph, cyl, axis, add = 0) => ({ sph, cyl, axis, add });

function seedCustomers(newForm) {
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
