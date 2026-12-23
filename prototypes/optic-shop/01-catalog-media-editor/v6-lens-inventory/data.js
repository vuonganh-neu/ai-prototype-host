export const CATEGORIES = {
  FRAME: 'Gọng kính',
  SUNGLASSES: 'Kính mát',
  LENS_BLANK: 'Tròng kính',
  CONTACT_LENS: 'Kính áp tròng',
  READING_GLASSES: 'Kính đọc sẵn độ',
  ACCESSORY: 'Phụ kiện',
  CONSUMABLE: 'Vật tư tiêu hao',
  SERVICE: 'Dịch vụ'
};

export const FRAME_SHAPES = {
  round: 'Dáng tròn',
  square: 'Dáng vuông',
  rectangle: 'Chữ nhật',
  cateye: 'Mắt mèo',
  aviator: 'Phi công (Aviator)',
  geometric: 'Đa giác'
};

export const RIM_TYPES = {
  FULL_RIM: 'Có viền (Full-rim)',
  SEMI_RIMLESS: 'Nửa viền / Cước (Semi-rimless)',
  RIMLESS: 'Không viền / Khoan ốc (Rimless)'
};

export const COATINGS = [
  { id: 'hard_coat', label: 'Chống trầy (Hard Coat)' },
  { id: 'ar_hmc', label: 'Chống chói HMC / AR' },
  { id: 'blue_cut', label: 'Cắt ánh sáng xanh bước sóng ngắn (400–420nm)' },
  { id: 'photochromic', label: 'Đổi màu ra nắng' },
  { id: 'uv400', label: 'Chống tia UV400' },
  { id: 'hydrophobic', label: 'Trượt nước / Chống bám vân tay' },
  { id: 'polarized', label: 'Phân cực chống lóa (Polarized)' }
];

export const LAB_SURCHARGES = [
  { id: 'prism', label: 'Ghép lăng kính (Prism)', fee: 250000 },
  { id: 'rimless_drill', label: 'Khoan lắp gọng không viền', fee: 150000 },
  { id: 'tint', label: 'Nhuộm màu thời trang / Râm cận', fee: 200000 },
  { id: 'edge_polish', label: 'Vát cạnh đánh bóng thẩm mỹ', fee: 100000 }
];

export const ANGLES = [
  { key: 'front', label: '1. Ảnh chính diện' },
  { key: 'angle45', label: '2. Ảnh góc nghiêng 45°' },
  { key: 'side', label: '3. Ảnh càng kính ngang' },
  { key: 'dims', label: '4. Bản vẽ thông số kích thước' }
];

export function defaultSpecsForCategory(cat) {
  if (cat === 'FRAME' || cat === 'SUNGLASSES') {
    return {
      shape: 'round',
      rimType: 'FULL_RIM',
      material: 'Titanium nguyên chất',
      aMm: 49,
      dblMm: 20,
      templeMm: 145,
      bMm: 43,
      edMm: 52,
      weightG: 14,
      maxSphLimit: 8.0,
      nosePad: 'Đệm mũi rời (Asian Fit)',
      faceShapes: [],
      features: [],
      uvNote: cat === 'SUNGLASSES' ? 'UV400 · Phân cực cấp lọc 3' : ''
    };
  }
  if (cat === 'LENS_BLANK') {
    return {
      lensDesign: 'Đơn tròng phi cầu (Aspheric)',
      refractiveIndex: '1.60',
      material: 'MR-8 High-Index',
      stockMode: 'POWER_MATRIX',
      lensSide: 'UNIVERSAL',
      leadTimeDays: 3,
      coatings: ['hard_coat', 'ar_hmc', 'uv400'],
      surcharges: ['rimless_drill', 'edge_polish'],
      powerTiers: [
        { id: 'T1', sphFrom: -8.0, sphTo: -6.25, cylFrom: -4.0, cylTo: -2.25, price: 1250000 },
        { id: 'T2', sphFrom: -8.0, sphTo: -6.25, cylFrom: -2.0, cylTo: 0.0, price: 1150000 },
        { id: 'T3', sphFrom: -6.0, sphTo: -4.25, cylFrom: -2.0, cylTo: 0.0, price: 890000 },
        { id: 'T4', sphFrom: -4.0, sphTo: 0.0, cylFrom: -2.0, cylTo: 0.0, price: 650000 },
        { id: 'T5', sphFrom: 0.25, sphTo: 2.0, cylFrom: -2.0, cylTo: 0.0, price: 650000 }
      ]
    };
  }
  if (cat === 'CONTACT_LENS') {
    return {
      clType: 'Cầu (Spherical)',
      bcMm: 8.5,
      diaMm: 14.3,
      powerRange: '−0.50 → −9.00 D (bước 0.25/0.50)',
      waterContentPct: 38,
      dkT: 121,
      wearSchedule: '1 ngày (Daily)',
      lotTrackingNote: 'Quản lý chi tiết theo lô & hạn dùng dự kiến bật ở P01D-3'
    };
  }
  if (cat === 'READING_GLASSES') {
    return {
      readPower: '+1.50 D',
      standardPdMm: 62,
      shape: 'rectangle',
      rimType: 'FULL_RIM',
      weightG: 19
    };
  }
  return {
    unitSpec: 'Chai 60ml / Bộ tiêu chuẩn',
    origin: 'Việt Nam / Hàn Quốc',
    usageNote: 'Bảo quản nơi khô mát, tránh ánh nắng trực tiếp.'
  };
}

export const SAMPLE_ART = {
  round: './images/round-475569-front.svg',
  angle45: './images/round-475569-angle45.svg',
  side: './images/round-475569-side.svg',
  dims: './images/round-475569-dims.svg',
  lens: './images/lens-0f766e-front.svg',
  rectangle: './images/rectangle-94a3b8-front.svg',
  contact: './images/contact-0369a1-front.svg'
};

export function createSeedProducts() {
  return [
    {
      id: 'PRD-01',
      sku: 'FRM-TI-8801',
      name: 'Gọng Titanium Nhật Bản dáng tròn mảnh',
      brand: 'Sabae Craft',
      category: 'FRAME',
      salePrice: 1650000,
      stockQty: 14,
      showOnWeb: true,
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      specs: {
        shape: 'round',
        rimType: 'FULL_RIM',
        material: 'Beta-Titanium Nhật Bản',
        aMm: 49,
        dblMm: 20,
        templeMm: 145,
        bMm: 44,
        edMm: 52,
        weightG: 13.5,
        maxSphLimit: 8.0,
        nosePad: 'Đệm mũi silicone cao (Asian Fit)'
      },
      variants: [
        {
          id: 'VAR-101',
          colorName: 'Xám Titan mờ',
          colorHex: '#475569',
          sizeLabel: '49-20-145',
          sku: 'FRM-TI-8801-GRY',
          stockQty: 8,
          price: 1650000,
          media: {
            front: './images/round-475569-front.svg',
            angle45: './images/round-475569-angle45.svg',
            side: './images/round-475569-side.svg',
            dims: './images/round-475569-dims.svg'
          }
        },
        {
          id: 'VAR-102',
          colorName: 'Vàng Hồng Champagne',
          colorHex: '#B4836B',
          sizeLabel: '49-20-145',
          sku: 'FRM-TI-8801-RGD',
          stockQty: 4,
          price: 1720000,
          media: {
            front: './images/round-b4836b-front.svg',
            angle45: './images/round-b4836b-angle45.svg',
            side: './images/round-b4836b-side.svg',
            dims: './images/round-b4836b-dims.svg'
          }
        },
        {
          id: 'VAR-103',
          colorName: 'Đen Nhám',
          colorHex: '#1E293B',
          sizeLabel: '51-20-145',
          sku: 'FRM-TI-8801-BLK',
          stockQty: 2,
          price: 1650000,
          media: {
            front: './images/round-1e293b-front.svg',
            angle45: '',
            side: '',
            dims: ''
          }
        }
      ],
      media: { front: '', angle45: '', side: '', dims: '' },
      docBlocks: [
        { type: 'heading', text: 'Thiết kế siêu nhẹ cho người đeo kính cả ngày' },
        { type: 'paragraph', text: 'Khung Beta-Titanium đàn hồi cao, trọng lượng chỉ 13.5g kết hợp đệm mũi cao phù hợp sống mũi người Việt.' },
        { type: 'spec_table' },
        { type: 'optometrist_box', text: 'Khuyên dùng cho khách có độ cận đến −8.00 D và khoảng PD 61–69 mm. Bản viền tròn giúp che cạnh tròng tốt khi kết hợp chiết suất 1.67.', approved: true, approvedBy: 'KTV. Nguyễn Minh Tâm (CCHN-KX-0412)' }
      ]
    },
    {
      id: 'PRD-02',
      sku: 'LNS-ESS-160-ROCK',
      name: 'Tròng Essilor Crizal Rock 1.60 Aspheric',
      brand: 'Essilor',
      category: 'LENS_BLANK',
      salePrice: 650000,
      stockQty: 42,
      showOnWeb: true,
      videoUrl: '',
      specs: defaultSpecsForCategory('LENS_BLANK'),
      lensCells: [
        { sph: -7, cyl: -3, qty: 8 }, { sph: -7, cyl: -1, qty: 12 },
        { sph: -5, cyl: -1, qty: 28 }, { sph: -3, cyl: -1, qty: 17 },
        { sph: -2.5, cyl: -0.75, qty: 30 }, { sph: 1, cyl: 0, qty: 20 }
      ],
      variants: [],
      media: {
        front: './images/lens-0f766e-front.svg',
        angle45: '',
        side: '',
        dims: ''
      },
      docBlocks: [
        { type: 'heading', text: 'Chống trầy gấp 3 lần và chống chói tối ưu' },
        { type: 'paragraph', text: 'Giá bán và tình trạng tồn kho thay đổi theo dải độ SPH/CYL. Tròng độ cao hoặc ghép lăng kính đặt hãng 3–5 ngày.' },
        { type: 'spec_table' },
        { type: 'optometrist_box', text: 'Phù hợp độ cận −2.00 D đến −6.00 D. Với gọng khoan không viền, vui lòng bật phụ phí khoan ốc chống nứt.', approved: false, approvedBy: '' }
      ]
    },
    {
      id: 'PRD-03',
      sku: 'FRM-SIL-RIM-09',
      name: 'Gọng khoan ốc không viền Silhouette Minimal X',
      brand: 'Silhouette',
      category: 'FRAME',
      salePrice: 3450000,
      stockQty: 5,
      showOnWeb: true,
      videoUrl: '',
      specs: {
        shape: 'rectangle',
        rimType: 'RIMLESS',
        material: 'SPX+ & Titanium',
        aMm: 52,
        dblMm: 18,
        templeMm: 145,
        bMm: 36,
        edMm: 54,
        weightG: 7.8,
        maxSphLimit: 4.0,
        nosePad: 'Đệm mũi rời siêu mềm'
      },
      variants: [
        {
          id: 'VAR-301',
          colorName: 'Bạc Ánh Kim',
          colorHex: '#94A3B8',
          sizeLabel: '52-18-145',
          sku: 'FRM-SIL-RIM-09-SLV',
          stockQty: 3,
          price: 3450000,
          media: {
            front: './images/rectangle-94a3b8-front.svg',
            angle45: './images/rectangle-94a3b8-angle45.svg',
            side: '',
            dims: ''
          }
        },
        {
          id: 'VAR-302',
          colorName: 'Vàng Gold Mờ',
          colorHex: '#CA8A04',
          sizeLabel: '52-18-145',
          sku: 'FRM-SIL-RIM-09-GLD',
          stockQty: 2,
          price: 3550000,
          media: {
            front: './images/rectangle-ca8a04-front.svg',
            angle45: '',
            side: '',
            dims: ''
          }
        }
      ],
      media: { front: '', angle45: '', side: '', dims: '' },
      docBlocks: [
        { type: 'heading', text: 'Gọng khoan ốc tối giản không bản lề' },
        { type: 'paragraph', text: 'Lưu ý giới hạn độ lắp gọng không viền: khuyến nghị tối đa −4.00 D và bắt buộc dùng tròng dai (Polycarbonate / Trivex / 1.60 MR-8).' },
        { type: 'spec_table' }
      ]
    },
    {
      id: 'PRD-04',
      sku: 'CL-ACV-1DAY-30',
      name: 'Kính áp tròng Acuvue Oasys 1-Day (Hộp 30 chiếc)',
      brand: 'Johnson & Johnson',
      category: 'CONTACT_LENS',
      salePrice: 780000,
      stockQty: 18,
      showOnWeb: true,
      videoUrl: '',
      specs: defaultSpecsForCategory('CONTACT_LENS'),
      variants: [],
      media: {
        front: './images/contact-0369a1-front.svg',
        angle45: '',
        side: '',
        dims: ''
      },
      docBlocks: [
        { type: 'heading', text: 'Cấp ẩm HydraLuxe cho mắt nhạy cảm' },
        { type: 'paragraph', text: 'Kính áp tròng dùng 1 lần, hệ số thấm oxy Dk/t 121 giúp đeo thoải mái suốt ngày làm việc.' },
        { type: 'spec_table' }
      ]
    },
    {
      id: 'PRD-05',
      sku: 'RD-MQ-150-COMP',
      name: 'Kính đọc sách sẵn độ Minh Quang Compact +1.50 D',
      brand: 'Minh Quang',
      category: 'READING_GLASSES',
      salePrice: 320000,
      stockQty: 12,
      showOnWeb: false,
      videoUrl: '',
      specs: defaultSpecsForCategory('READING_GLASSES'),
      variants: [],
      media: {
        front: './images/rectangle-1e293b-front.svg',
        angle45: '',
        side: '',
        dims: ''
      },
      docBlocks: [
        { type: 'paragraph', text: 'Kính đọc sách tiện lợi cho người lão thị hai mắt cân độ, khoảng cách đồng tử chuẩn 62 mm.' },
        { type: 'spec_table' }
      ]
    },
    {
      id: 'PRD-06',
      sku: 'CON-SPRAY-60ML',
      name: 'Dung dịch xịt rửa tròng chống mờ sương 60ml',
      brand: 'Zeiss Care',
      category: 'CONSUMABLE',
      salePrice: 120000,
      stockQty: 45,
      showOnWeb: true,
      videoUrl: '',
      specs: defaultSpecsForCategory('CONSUMABLE'),
      variants: [],
      media: { front: '', angle45: '', side: '', dims: '' },
      docBlocks: [
        { type: 'paragraph', text: 'An toàn cho mọi lớp váng phủ AR/HMC, không chứa cồn gây bong lớp phủ.' }
      ]
    }
  ];
}
