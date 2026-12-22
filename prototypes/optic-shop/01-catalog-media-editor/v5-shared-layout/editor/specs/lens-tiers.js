import { first } from '../ui.js';

const { clone, bind } = Mockup;

export function fmtDiopter(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  const fixed = Math.abs(n).toFixed(2);
  if (n > 0) return `+${fixed}`;
  if (n < 0) return `−${fixed}`;
  return '0.00';
}

function isQuarterStep(v) {
  return Number.isFinite(v) && Math.abs(Math.round(v * 4) - v * 4) < 1e-6;
}

export function sortPowerTiers(tiers) {
  tiers.sort((a, b) => {
    const sa = Number(a.sphFrom);
    const sb = Number(b.sphFrom);
    if (sa !== sb) return sa - sb;
    const ca = Number(a.cylFrom);
    const cb = Number(b.cylFrom);
    return ca - cb;
  });
}

export function analyzePowerTiers(tiers) {
  const list = tiers || [];
  const rowErrors = list.map(() => []);
  const rowWarnings = list.map(() => []);
  const overlaps = [];
  const gaps = [];
  const validIdx = [];

  list.forEach((t, idx) => {
    const sf = Number(t.sphFrom);
    const st = Number(t.sphTo);
    const cf = Number(t.cylFrom);
    const ct = Number(t.cylTo);
    let ok = true;
    if (!Number.isFinite(sf) || !Number.isFinite(st)) {
      rowErrors[idx].push('Dải SPH phải là số hợp lệ.');
      ok = false;
    } else {
      if (!isQuarterStep(sf) || !isQuarterStep(st)) {
        rowErrors[idx].push('SPH phải theo bước 0.25 D.');
        ok = false;
      }
      if (sf < -20 || st > 20 || sf > 20 || st < -20) {
        rowErrors[idx].push('SPH phải nằm trong khoảng −20.00 đến +20.00 D.');
        ok = false;
      }
      if (sf > st) {
        rowErrors[idx].push('SPH bị đảo chiều (Từ phải ≤ Đến).');
        ok = false;
      }
    }
    if (!Number.isFinite(cf) || !Number.isFinite(ct)) {
      rowErrors[idx].push('Dải CYL phải là số hợp lệ.');
      ok = false;
    } else {
      if (!isQuarterStep(cf) || !isQuarterStep(ct)) {
        rowErrors[idx].push('CYL phải theo bước 0.25 D.');
        ok = false;
      }
      if (cf < -8 || ct > 0 || cf > 0 || ct < -8) {
        rowErrors[idx].push('CYL phải nằm trong khoảng −8.00 đến 0.00 D.');
        ok = false;
      }
      if (cf > ct) {
        rowErrors[idx].push('CYL bị đảo chiều (Từ phải ≤ Đến).');
        ok = false;
      }
    }
    if (!(Number(t.price) > 0)) {
      rowErrors[idx].push('Giá bán/đôi phải > 0.');
    }
    if (!Number.isFinite(Number(t.stockPairs)) || Number(t.stockPairs) < 0) {
      rowErrors[idx].push('Tồn kho không được âm.');
    }
    if (ok) validIdx.push(idx);
  });

  // Check 2D rectangle overlap (inclusive with 0.25D grid)
  for (let i = 0; i < validIdx.length; i++) {
    for (let j = i + 1; j < validIdx.length; j++) {
      const ia = validIdx[i];
      const ib = validIdx[j];
      const a = list[ia];
      const b = list[ib];
      const sphOverlap = Math.max(Number(a.sphFrom), Number(b.sphFrom)) <= Math.min(Number(a.sphTo), Number(b.sphTo)) + 1e-6;
      const cylOverlap = Math.max(Number(a.cylFrom), Number(b.cylFrom)) <= Math.min(Number(a.cylTo), Number(b.cylTo)) + 1e-6;
      if (sphOverlap && cylOverlap) {
        const region = {
          sphFrom: Math.max(Number(a.sphFrom), Number(b.sphFrom)),
          sphTo: Math.min(Number(a.sphTo), Number(b.sphTo)),
          cylFrom: Math.max(Number(a.cylFrom), Number(b.cylFrom)),
          cylTo: Math.min(Number(a.cylTo), Number(b.cylTo))
        };
        overlaps.push({ a: ia, b: ib, region });
        const txt = (other) => `Trùng với dòng ${other + 1} ở SPH ${fmtDiopter(region.sphFrom)} → ${fmtDiopter(region.sphTo)} × CYL ${fmtDiopter(region.cylFrom)} → ${fmtDiopter(region.cylTo)}.`;
        rowErrors[ia].push(txt(ib));
        rowErrors[ib].push(txt(ia));
      }
    }
  }

  // Check SPH gaps within same CYL band
  const byCyl = new Map();
  validIdx.forEach((idx) => {
    const t = list[idx];
    const key = `${Number(t.cylFrom).toFixed(2)}|${Number(t.cylTo).toFixed(2)}`;
    if (!byCyl.has(key)) byCyl.set(key, []);
    byCyl.get(key).push(idx);
  });
  byCyl.forEach((indices) => {
    indices.sort((a, b) => Number(list[a].sphFrom) - Number(list[b].sphFrom));
    for (let k = 1; k < indices.length; k++) {
      const prevIdx = indices[k - 1];
      const currIdx = indices[k];
      const prevTo = Number(list[prevIdx].sphTo);
      const currFrom = Number(list[currIdx].sphFrom);
      if (currFrom - prevTo > 0.25 + 1e-6) {
        rowWarnings[currIdx].push(`Chưa có dải cho SPH ${fmtDiopter(prevTo + 0.25)} → ${fmtDiopter(currFrom - 0.25)} (giữa dòng ${prevIdx + 1} và dòng ${currIdx + 1}).`);
        gaps.push({ prev: prevIdx, next: currIdx, sphFrom: prevTo + 0.25, sphTo: currFrom - 0.25, cylFrom: Number(list[currIdx].cylFrom), cylTo: Number(list[currIdx].cylTo) });
      }
    }
  });

  const hasErrors = rowErrors.some((arr) => arr.length > 0);
  return { rowErrors, rowWarnings, hasErrors, overlaps, gaps };
}

// ---------- v3: tiện ích dải độ (gợi ý kế tiếp, sửa nhanh, bản đồ phủ) ----------
const r2 = (n) => Math.round(n * 4) / 4;
function tierValid(t) {
  return ['sphFrom', 'sphTo', 'cylFrom', 'cylTo'].every((k) => Number.isFinite(Number(t[k]))) && Number(t.sphFrom) <= Number(t.sphTo) && Number(t.cylFrom) <= Number(t.cylTo);
}
function rectsOverlap(a, b) {
  return Math.max(a.sphFrom, b.sphFrom) <= Math.min(a.sphTo, b.sphTo) + 1e-6 && Math.max(a.cylFrom, b.cylFrom) <= Math.min(a.cylTo, b.cylTo) + 1e-6;
}
const num4 = (t) => ({ sphFrom: Number(t.sphFrom), sphTo: Number(t.sphTo), cylFrom: Number(t.cylFrom), cylTo: Number(t.cylTo) });

export function nextTierSuggestions(tiers) {
  const valid = tiers.filter(tierValid);
  if (!valid.length) {
    return [{ label: 'Dải đầu tiên: SPH −2.00 → 0.00 × CYL −2.00 → 0.00', tier: { sphFrom: -2, sphTo: 0, cylFrom: -2, cylTo: 0 } }];
  }
  // Đi tiếp từ mép ngoài cùng của vùng đang phủ (cùng dải CYL với dòng vừa nhập)
  const last = valid[valid.length - 1];
  const sameCyl = valid.filter((t) => Number(t.cylFrom) === Number(last.cylFrom) && Number(t.cylTo) === Number(last.cylTo));
  const baseFull = Number(last.sphFrom) > 0
    ? sameCyl.reduce((m, t) => (Number(t.sphTo) > Number(m.sphTo) ? t : m), sameCyl[0])
    : sameCyl.reduce((m, t) => (Number(t.sphFrom) < Number(m.sphFrom) ? t : m), sameCyl[0]);
  const base = num4(baseFull);
  const clash = (c) => valid.some((t) => rectsOverlap(c, num4(t)));
  const out = [];
  // 1) SPH kế tiếp, giữ nguyên CYL
  let cand = null;
  for (let step = 0; step < 12 && !cand; step++) {
    let c;
    if (base.sphFrom <= 0) {
      const to = r2(base.sphFrom - 0.25 - step * 2.25);
      c = { sphFrom: r2(to - 2), sphTo: to, cylFrom: base.cylFrom, cylTo: base.cylTo };
      if (c.sphFrom < -20) c.sphFrom = -20;
      if (c.sphTo < -20) break;
    } else {
      const from = r2(base.sphTo + 0.25 + step * 2.25);
      c = { sphFrom: from, sphTo: Math.min(20, r2(from + 2)), cylFrom: base.cylFrom, cylTo: base.cylTo };
      if (c.sphFrom > 20) break;
    }
    if (!clash(c)) cand = c;
  }
  if (cand) out.push({ label: `Dải SPH kế tiếp: SPH ${fmtDiopter(cand.sphFrom)} → ${fmtDiopter(cand.sphTo)} × CYL ${fmtDiopter(cand.cylFrom)} → ${fmtDiopter(cand.cylTo)}`, tier: { ...cand, stockPairs: 0, price: baseFull.price } });
  // 2) CYL (loạn) kế tiếp, giữ nguyên SPH
  if (base.cylFrom > -8) {
    const to = r2(base.cylFrom - 0.25);
    const c = { sphFrom: base.sphFrom, sphTo: base.sphTo, cylFrom: Math.max(-8, r2(to - 1.75)), cylTo: to };
    if (!clash(c)) out.push({ label: `Dải loạn kế tiếp: SPH ${fmtDiopter(c.sphFrom)} → ${fmtDiopter(c.sphTo)} × CYL ${fmtDiopter(c.cylFrom)} → ${fmtDiopter(c.cylTo)}`, tier: { ...c, stockPairs: 0, price: baseFull.price } });
  }
  return out;
}

// Các cách sửa nhanh cho một cặp dải chồng lấn
export function overlapFixOptions(tiers, ia, ib) {
  const A = tiers[ia];
  const B = tiers[ib];
  const [fi, si] = Number(A.sphFrom) <= Number(B.sphFrom) ? [ia, ib] : [ib, ia];
  const [fc, sc] = Number(A.cylFrom) <= Number(B.cylFrom) ? [ia, ib] : [ib, ia];
  const opts = [];
  const tryOpt = (label, idx, key, val) => {
    const clone = tiers.map((t) => ({ ...t }));
    clone[idx][key] = val;
    if (!tierValid(clone[idx])) return;
    if (rectsOverlap(num4(clone[ia]), num4(clone[ib]))) return;
    opts.push({ label, apply: () => { tiers[idx][key] = val; } });
  };
  tryOpt(`Dời dòng ${si + 1} bắt đầu từ SPH ${fmtDiopter(r2(Number(tiers[fi].sphTo) + 0.25))}`, si, 'sphFrom', r2(Number(tiers[fi].sphTo) + 0.25));
  tryOpt(`Thu dòng ${fi + 1} kết thúc ở SPH ${fmtDiopter(r2(Number(tiers[si].sphFrom) - 0.25))}`, fi, 'sphTo', r2(Number(tiers[si].sphFrom) - 0.25));
  tryOpt(`Dời dòng ${sc + 1} bắt đầu từ CYL ${fmtDiopter(r2(Number(tiers[fc].cylTo) + 0.25))}`, sc, 'cylFrom', r2(Number(tiers[fc].cylTo) + 0.25));
  tryOpt(`Thu dòng ${fc + 1} kết thúc ở CYL ${fmtDiopter(r2(Number(tiers[sc].cylFrom) - 0.25))}`, fc, 'cylTo', r2(Number(tiers[sc].cylFrom) - 0.25));
  return opts.slice(0, 3);
}

export const TIER_COLORS = ['#0F766E', '#0369A1', '#6D28D9', '#B45309', '#0F5132', '#9D174D', '#1D4ED8', '#7C2D12'];

export function renderTierMap(tiers, analysis) {
  const idxs = tiers.map((t, i) => (tierValid(t) ? i : -1)).filter((i) => i >= 0);
  if (!idxs.length) {
    return clone('tpl-tier-map-empty');
  }
  const nums = idxs.map((i) => num4(tiers[i]));
  let minX = Math.min(...nums.map((n) => n.sphFrom), 0) - 1;
  let maxX = Math.max(...nums.map((n) => n.sphTo), 0) + 1.25;
  minX = Math.max(-20, Math.floor(minX));
  maxX = Math.min(20.25, Math.ceil(maxX));
  const cylMin = Math.min(...nums.map((n) => n.cylFrom), -2);
  const W = 640, H = 230, L = 46, T = 14, R = 12, B = 34;
  const pw = W - L - R, ph = H - T - B;
  const xr = maxX - minX;
  const yr = -cylMin + 0.25;
  const X = (v) => L + ((v - minX) / xr) * pw;
  const Y = (v) => T + (v / yr) * ph;
  const xTickStep = xr > 14 ? 4 : xr > 8 ? 2 : 1;
  const svg = bind(first('tpl-tier-map'), {
    view: `0 0 ${W} ${H}`, left: L, top: T, w: pw, h: ph,
    label: `Bản đồ phủ dải độ: ${idxs.length} dải, ${analysis.overlaps.length} chỗ chồng lấn, ${analysis.gaps.length} khoảng hở. Xem bảng bên dưới để biết chi tiết.`
  });
  const marks = first('tpl-tier-marks');
  const add = (selector, data) => svg.append(bind(marks.querySelector(selector).cloneNode(true), data));
  for (let v = Math.ceil(minX / xTickStep) * xTickStep; v <= maxX; v += xTickStep) {
    add('line', { x1: X(v), y1: T, x2: X(v), y2: T + ph });
    add('.tm-tick', { x: X(v), y: H - 18, anchor: 'middle', label: v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0' });
  }
  for (let v = 0; v >= cylMin; v--) {
    add('line', { x1: L, y1: Y(-v), x2: L + pw, y2: Y(-v) });
    add('.tm-tick', { x: L - 6, y: Y(-v) + 4, anchor: 'end', label: v === 0 ? '0' : '−' + Math.abs(v) });
  }
  add('[data-axis=x]', { x: L + pw / 2, y: H - 3 });
  add('[data-axis=y]', { y: T + ph / 2, rotation: `rotate(-90 12 ${T + ph / 2})` });
  // gaps
  analysis.gaps.forEach((g) => {
    const x = X(g.sphFrom), w = X(g.sphTo + 0.25) - x, y = Y(-g.cylTo), h = Y(-g.cylFrom + 0.25) - y;
    add('[fill="url(#hatchGap)"]', { x, y, w: Math.max(w, 2), h, title: `Khoảng hở: SPH ${fmtDiopter(g.sphFrom)} → ${fmtDiopter(g.sphTo)}` });
  });
  // tiers
  idxs.forEach((i, index) => {
    const n = nums[index];
    const c = TIER_COLORS[i % TIER_COLORS.length];
    const x = X(n.sphFrom), w = X(n.sphTo + 0.25) - x, y = Y(-n.cylTo), h = Y(-n.cylFrom + 0.25) - y;
    add('.tm-tier', {
      i, x, y, w, h, c, cx: x + w / 2, cy: y + h / 2 + 4,
      number: w > 22 && h > 14 ? i + 1 : '',
      label: `Dòng ${i + 1}: SPH ${fmtDiopter(n.sphFrom)} đến ${fmtDiopter(n.sphTo)}, CYL ${fmtDiopter(n.cylFrom)} đến ${fmtDiopter(n.cylTo)}. Bấm để tới dòng này trong bảng.`
    });
  });
  // overlaps (on top)
  analysis.overlaps.forEach((o) => {
    const r = o.region;
    const x = X(r.sphFrom), w = X(r.sphTo + 0.25) - x, y = Y(-r.cylTo), h = Y(-r.cylFrom + 0.25) - y;
    add('[fill="url(#hatchRed)"]', { x, y, w, h, title: `Chồng lấn giữa dòng ${o.a + 1} và dòng ${o.b + 1}` });
  });
  return svg;
}
