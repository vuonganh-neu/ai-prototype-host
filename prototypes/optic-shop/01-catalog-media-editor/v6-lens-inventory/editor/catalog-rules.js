import { ANGLES } from '../data.js';
import { products } from './state.js';
import { fmtVnd } from './ui.js';
import { analyzePowerTiers } from './specs/lens-tiers.js';

export function isValidHttpsUrl(raw) {
  const str = String(raw || '').trim();
  if (!str || /[\s"'<>]/.test(str)) return false;
  try {
    const u = new URL(str);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeImageUrl(raw) {
  const str = String(raw || '').trim();
  if (!str) return '';
  if (/^\.\/images\/[a-z0-9-]+\.svg$/.test(str)) return str;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);/i.test(str) && !/["'<>]/.test(str)) {
    return str;
  }
  if (isValidHttpsUrl(str)) {
    try {
      return new URL(str).href;
    } catch {
      return '';
    }
  }
  return '';
}

export function hasVariants(cat) {
  return cat === 'FRAME' || cat === 'SUNGLASSES';
}

// v3: gọng có thể là "1 mẫu" (không biến thể) hoặc "có biến thể màu/size".
export function hasVariantsOf(p) {
  return hasVariants(p.category) && p.useVariants !== false;
}

export const TYPE_FAMILIES = {
  LENS: { label: 'Tròng kính', hint: 'Giá theo dải, tồn theo chiếc', cats: ['LENS_BLANK'] },
  FRAME: { label: 'Gọng kính', hint: '1 mẫu, không chia màu/size', cats: ['FRAME', 'SUNGLASSES', 'READING_GLASSES'] },
  FRAME_VAR: { label: 'Gọng có biến thể', hint: 'Nhiều màu/size, mỗi biến thể có tồn & ảnh riêng', cats: ['FRAME', 'SUNGLASSES'] },
  OTHER: { label: 'Phụ kiện & khác', hint: 'Kính áp tròng, hộp, nước rửa, dịch vụ…', cats: ['CONTACT_LENS', 'ACCESSORY', 'CONSUMABLE', 'SERVICE'] }
};

export function familyOf(d) {
  if (d.category === 'LENS_BLANK') return 'LENS';
  if (d.category === 'FRAME' || d.category === 'SUNGLASSES') return hasVariantsOf(d) ? 'FRAME_VAR' : 'FRAME';
  if (d.category === 'READING_GLASSES') return 'FRAME';
  return 'OTHER';
}

export const FACE_SHAPES = [
  { id: 'oval', label: 'Mặt trái xoan' },
  { id: 'round', label: 'Mặt tròn' },
  { id: 'square', label: 'Mặt vuông' },
  { id: 'heart', label: 'Mặt trái tim' },
  { id: 'diamond', label: 'Mặt kim cương' }
];
export const FRAME_FEATURES = [
  { id: 'titanium', label: 'Titanium siêu bền' },
  { id: 'ultra_light', label: 'Siêu nhẹ' },
  { id: 'hypoallergenic', label: 'Ít gây dị ứng' },
  { id: 'spring_hinge', label: 'Bản lề lò xo' }
];
export const SUN_FEATURES = [
  { id: 'uv400', label: 'Chống tia UV400' },
  { id: 'polarized', label: 'Phân cực chống lóa' }
];

// Trường áp dụng theo loại (hiển thị ở dải "Trường áp dụng")
export const FIELD_MATRIX = {
  LENS: { on: ['Thiết kế & chiết suất', 'Váng phủ', 'Dải độ SPH × CYL', 'Tồn & giá theo dải', 'Phụ phí Lab'], off: ['Dáng gọng', 'Kích thước hiển thị', 'Dáng khuôn mặt', 'Biến thể màu/size'] },
  FRAME: { on: ['Dáng gọng & kiểu viền', 'Kích thước A-DBL-Càng', 'Dáng khuôn mặt', 'Thẻ tính năng', 'Giá & tồn một mẫu'], off: ['Dải độ SPH × CYL', 'Váng phủ', 'Biến thể màu/size'] },
  FRAME_VAR: { on: ['Dáng gọng & kiểu viền', 'Kích thước A-DBL-Càng', 'Dáng khuôn mặt', 'Thẻ tính năng', 'Biến thể màu/size (tồn riêng)'], off: ['Dải độ SPH × CYL', 'Váng phủ', 'Tồn một mẫu'] },
  OTHER: { on: ['Quy cách / xuất xứ', 'Giá bán & giá vốn', 'Tồn kho'], off: ['Dáng gọng', 'Dải độ SPH × CYL', 'Biến thể màu/size', 'Dáng khuôn mặt'] }
};

export function calcRecommendedPd(specs) {
  const a = Number(specs.aMm) || 0;
  const dbl = Number(specs.dblMm) || 0;
  if (!a || !dbl) return null;
  const fpd = a + dbl;
  return { fpd, minPd: Math.max(52, fpd - 8), maxPd: fpd };
}

export function getTotalStock(p) {
  if (p.category === 'LENS_BLANK') {
    if (p.specs.stockMode === 'RX_ORDER') return null;
    return (p.lensCells || []).reduce((sum, cell) => sum + cell.qty, 0);
  }
  if (hasVariantsOf(p) && p.variants && p.variants.length) {
    return p.variants.reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0);
  }
  return Number(p.stockQty) || 0;
}

export function getDisplayPrice(p) {
  if (p.category === 'LENS_BLANK' && p.specs.powerTiers && p.specs.powerTiers.length) {
    const prices = p.specs.powerTiers.map((t) => Number(t.price) || 0).filter((x) => x > 0);
    if (prices.length) {
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      return minP === maxP ? fmtVnd(minP) : `Từ ${fmtVnd(minP)}`;
    }
  }
  if (hasVariantsOf(p) && p.variants && p.variants.length) {
    const prices = p.variants.map((v) => Number(v.price) || 0).filter((x) => x > 0);
    if (prices.length) {
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      return minP === maxP ? fmtVnd(minP) : `${fmtVnd(minP)} – ${fmtVnd(maxP)}`;
    }
  }
  return fmtVnd(p.salePrice);
}

export function getPrimaryThumb(p) {
  if (hasVariantsOf(p) && p.variants && p.variants.length) {
    const firstWithImg = p.variants.find((v) => v.media && v.media.front);
    if (firstWithImg) return firstWithImg.media.front;
  }
  return p.media && p.media.front ? p.media.front : '';
}

export function countMediaSlots(p) {
  let count = 0;
  if (hasVariantsOf(p) && p.variants && p.variants.length) {
    p.variants.forEach((v) => {
      ANGLES.forEach((a) => { if (v.media && v.media[a.key]) count++; });
    });
  } else {
    ANGLES.forEach((a) => { if (p.media && p.media[a.key]) count++; });
  }
  if (p.videoUrl) count++;
  return count;
}

export function validateDraft(draft) {
  const errors = {};
  const checkRange = (key, val, min, max, label, unit = '') => {
    const n = Number(val);
    if (val === '' || val === null || val === undefined || !Number.isFinite(n) || n < min || n > max) {
      errors[key] = `${label} phải nằm trong khoảng ${min}–${max}${unit ? ' ' + unit : ''}.`;
    }
  };

  if (!String(draft.name || '').trim()) errors.name = 'Vui lòng nhập tên sản phẩm.';
  if (draft.costPrice !== '' && draft.costPrice != null && (!Number.isFinite(Number(draft.costPrice)) || Number(draft.costPrice) < 0)) errors.costPrice = 'Giá vốn không được là số âm.';
  if (!Number.isFinite(Number(draft.minStock ?? 0)) || Number(draft.minStock ?? 0) < 0) errors.minStock = 'Định mức tồn tối thiểu không được là số âm.';

  // Collect all SKUs from OTHER products (both main SKU and variant SKUs) for global uniqueness (B-03)
  const otherSkus = new Map();
  products.forEach((p) => {
    if (p.id === draft.id) return;
    if (p.sku) otherSkus.set(p.sku.trim().toLowerCase(), p.name);
    (p.variants || []).forEach((v) => {
      if (v.sku) otherSkus.set(v.sku.trim().toLowerCase(), `${p.name} (biến thể ${v.colorName})`);
    });
  });

  const skuTrim = String(draft.sku || '').trim();
  if (!skuTrim) {
    errors.sku = 'Vui lòng nhập mã SKU chính.';
  } else if (otherSkus.has(skuTrim.toLowerCase())) {
    errors.sku = `Mã SKU "${skuTrim}" đã trùng với "${otherSkus.get(skuTrim.toLowerCase())}".`;
  }

  if (draft.category !== 'LENS_BLANK' && !hasVariantsOf(draft)) {
    if (!Number.isFinite(Number(draft.salePrice)) || Number(draft.salePrice) < 0) {
      errors.salePrice = 'Giá bán không được là số âm.';
    }
    if (!Number.isFinite(Number(draft.stockQty)) || Number(draft.stockQty) < 0) {
      errors.stockQty = 'Tồn kho không được là số âm.';
    }
  }

  const s = draft.specs || {};
  if (draft.category === 'FRAME' || draft.category === 'SUNGLASSES') {
    checkRange('specA', s.aMm, 35, 68, 'A (Rộng mắt)', 'mm');
    checkRange('specDbl', s.dblMm, 12, 26, 'DBL (Cầu mũi)', 'mm');
    checkRange('specTemple', s.templeMm, 120, 160, 'Càng kính', 'mm');
    checkRange('specB', s.bMm, 24, 60, 'B (Cao tròng)', 'mm');
    checkRange('specEd', s.edMm, 40, 72, 'ED (Đ.kính hiệu dụng)', 'mm');
    if (!errors.specA && !errors.specEd && Number(s.edMm) < Number(s.aMm)) {
      errors.specEd = `ED (${s.edMm} mm) phải lớn hơn hoặc bằng A (${s.aMm} mm).`;
    }
    checkRange('specWeight', s.weightG, 4, 80, 'Trọng lượng', 'g');
    checkRange('specMaxSph', s.maxSphLimit, 1, 15, 'Giới hạn độ tối đa', '±D');
  } else if (draft.category === 'LENS_BLANK') {
    if (s.stockMode === 'RX_ORDER') checkRange('lensLeadTime', s.leadTimeDays, 1, 30, 'Thời gian đặt hãng', 'ngày');
  } else if (draft.category === 'CONTACT_LENS') {
    checkRange('clBc', s.bcMm, 8.0, 9.2, 'Độ cong nền BC', 'mm');
    checkRange('clDia', s.diaMm, 13.5, 15.0, 'Đường kính DIA', 'mm');
    checkRange('clWater', s.waterContentPct, 20, 80, 'Độ ẩm', '%');
    checkRange('clDkt', s.dkT, 10, 200, 'Hệ số thấm oxy Dk/t');
  } else if (draft.category === 'READING_GLASSES') {
    checkRange('rdPd', s.standardPdMm, 56, 70, 'Khoảng cách đồng tử PD', 'mm');
    checkRange('rdWeight', s.weightG, 4, 80, 'Trọng lượng', 'g');
  }

  if (hasVariantsOf(draft)) {
    if (!draft.variants || !draft.variants.length) {
      errors.variants = 'Gọng kính / Kính mát cần ít nhất 1 biến thể màu/size.';
    } else {
      const seenVarSkus = new Set();
      const varErrs = [];
      draft.variants.forEach((v, idx) => {
        const vSku = String(v.sku || '').trim();
        const vKey = vSku.toLowerCase();
        if (!String(v.colorName || '').trim() || !vSku || !Number.isFinite(Number(v.price)) || Number(v.price) < 0 || !Number.isFinite(Number(v.stockQty)) || Number(v.stockQty) < 0) {
          varErrs.push(`Dòng ${idx + 1}: tên màu, SKU bắt buộc và giá/tồn kho không được âm.`);
        } else if (skuTrim && vKey === skuTrim.toLowerCase()) {
          varErrs.push(`Dòng ${idx + 1}: SKU "${vSku}" trùng với SKU chính của sản phẩm.`);
        } else if (seenVarSkus.has(vKey)) {
          varErrs.push(`Dòng ${idx + 1}: SKU biến thể "${vSku}" bị trùng trong bảng.`);
        } else if (otherSkus.has(vKey)) {
          varErrs.push(`Dòng ${idx + 1}: SKU "${vSku}" đã trùng với "${otherSkus.get(vKey)}".`);
        }
        if (vSku) seenVarSkus.add(vKey);
      });
      if (varErrs.length) errors.variants = varErrs.join(' ');
    }
  }

  if (draft.category === 'LENS_BLANK') {
    if (draft.specs.stockMode !== 'RX_ORDER' && !Number.isInteger(Number(draft.minStock ?? 0))) errors.minStock = 'Nhập số chiếc nguyên.';
    const tiers = draft.specs.powerTiers || [];
    if (!tiers.length) {
      errors.powerTiers = 'Tròng kính cần ít nhất 1 dải độ (SPH × CYL).';
    } else {
      const analysis = analyzePowerTiers(tiers);
      if (analysis.hasErrors) {
        const firstRow = analysis.rowErrors.findIndex((r) => r.length > 0);
        errors.powerTiers = `Bảng dải độ chưa hợp lệ — dòng ${firstRow + 1}: ${analysis.rowErrors[firstRow][0]} Xem vùng gạch đỏ trên bản đồ phủ và bấm một gợi ý sửa nhanh.`;
      }
    }
  }
  return errors;
}
