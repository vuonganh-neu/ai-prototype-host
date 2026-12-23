import { CATEGORIES, FRAME_SHAPES, RIM_TYPES, COATINGS, LAB_SURCHARGES, defaultSpecsForCategory } from '../../data.js';
import { state, products } from '../state.js';
import {
  fmtVnd,
  fmtNum,
  first,
  dropAll,
  keepIf,
  setVal,
  applyErrors,
  fillOptions,
  fillChips,
  labelRow,
  newOrEdit,
  parseNumInput,
  showToast,
  markDirty,
  clearErrors,
  openConfirmDialog
 } from '../ui.js';
import {
  hasVariants,
  hasVariantsOf,
  TYPE_FAMILIES,
  familyOf,
  FACE_SHAPES,
  FRAME_FEATURES,
  SUN_FEATURES,
  FIELD_MATRIX,
  calcRecommendedPd
 } from '../catalog-rules.js';
import {
  fmtDiopter,
  sortPowerTiers,
  analyzePowerTiers,
  nextTierSuggestions,
  overlapFixOptions,
  TIER_COLORS,
  renderTierMap
 } from './lens-tiers.js';
import { createStockDialog } from './stock.js';

const { clone, bind } = Mockup;

export function createSpecsTab(renderDrawerBody) {
  const { openStockDialog, closeStockDialog } = createStockDialog(renderDrawerBody);

  // ==================== TAB 1: SPECS, VARIANTS & LENS MATRIX ====================
  function renderTabSpecs() {
    const d = state.editingDraft;
    const s = d.specs;
    const f = document.createDocumentFragment();
    f.append(renderTypeBar(d), renderBasicInfo(d));

    if (d.category === 'FRAME' || d.category === 'SUNGLASSES') {
      const sec = clone('tpl-frame-specs');
      const pd = calcRecommendedPd(s);
      if (pd) bind(sec, { pd: `Khoảng PD phù hợp: ${pd.minPd}–${pd.maxPd} mm (FPD ${pd.fpd} mm)` }); else dropAll(sec, '[data-pd]');
      fillOptions(sec.querySelector('#specShape'), Object.entries(FRAME_SHAPES));
      fillOptions(sec.querySelector('#specRimType'), Object.entries(RIM_TYPES));
      setVal(sec, 'specShape', s.shape); setVal(sec, 'specRimType', s.rimType); setVal(sec, 'specMaterial', s.material || '');
      setVal(sec, 'specA', s.aMm); setVal(sec, 'specDbl', s.dblMm); setVal(sec, 'specTemple', s.templeMm); setVal(sec, 'specB', s.bMm);
      setVal(sec, 'specEd', s.edMm); setVal(sec, 'specWeight', s.weightG); setVal(sec, 'specMaxSph', s.maxSphLimit); setVal(sec, 'specNosePad', s.nosePad || '');
      if (s.rimType === 'RIMLESS') bind(sec, { maxSph: s.maxSphLimit }); else dropAll(sec, '[data-rimless]');
      applyErrors(sec);
      f.append(sec, renderFrameTags(d));
      if (hasVariantsOf(d)) f.append(renderVariants(d));
    } else if (d.category === 'LENS_BLANK') {
      const sec = clone('tpl-lens-specs');
      setVal(sec, 'lensDesign', s.lensDesign); setVal(sec, 'lensIndex', s.refractiveIndex); setVal(sec, 'lensMaterial', s.material || '');
      fillChips(sec.querySelector('[data-chips="coating"]'), COATINGS, 'coating', s.coatings);
      fillChips(sec.querySelector('[data-chips="surcharge"]'), LAB_SURCHARGES, 'surcharge', s.surcharges, (sc) => `${sc.label} (+${fmtVnd(sc.fee)})`);
      sec.querySelector('[data-slot="tiers"]').replaceWith(renderLensTierSection(d));
      f.append(sec);
    } else if (d.category === 'CONTACT_LENS') {
      const sec = clone('tpl-cl-specs');
      setVal(sec, 'clType', s.clType); setVal(sec, 'clBc', s.bcMm); setVal(sec, 'clDia', s.diaMm); setVal(sec, 'clPower', s.powerRange || '');
      setVal(sec, 'clWater', s.waterContentPct); setVal(sec, 'clDkt', s.dkT); setVal(sec, 'clSchedule', s.wearSchedule); setVal(sec, 'clLotNote', s.lotTrackingNote || '');
      applyErrors(sec);
      f.append(sec);
    } else if (d.category === 'READING_GLASSES') {
      const sec = clone('tpl-rd-specs');
      setVal(sec, 'rdPower', s.readPower); setVal(sec, 'rdPd', s.standardPdMm); setVal(sec, 'rdWeight', s.weightG);
      applyErrors(sec);
      f.append(sec);
    } else {
      const sec = clone('tpl-gen-specs');
      setVal(sec, 'genSpec', s.unitSpec || ''); setVal(sec, 'genOrigin', s.origin || '');
      f.append(sec);
    }
    return f;
  }

  function renderVariants(d) {
    const sec = clone('tpl-variants');
    bind(sec, { stockHead: state.isNewProduct ? 'Tồn đầu kỳ' : 'Tồn hiện tại' });
    applyErrors(sec);
    sec.querySelector('tbody').replaceChildren(...(d.variants || []).map((v, idx) => {
      const tr = first('tpl-variant-row');
      newOrEdit(tr);
      tr.querySelectorAll('[data-var-field]').forEach((inp) => {
        const k = inp.dataset.varField;
        inp.dataset.varIdx = idx;
        inp.value = k === 'price' ? fmtNum(v.price) : (v[k] ?? '');
      });
      bind(tr, { stock: fmtNum(v.stockQty) });
      const sb = tr.querySelector('[data-stock-var]'); if (sb) sb.dataset.stockVar = idx;
      tr.querySelector('[data-del-var]').dataset.delVar = idx;
      labelRow(tr, idx + 1);

      return tr;
    }));
    return sec;
  }

  // ---------- v3: thanh loại sản phẩm + trường áp dụng ----------
  function renderTypeBar(d) {
    const fam = familyOf(d);
    const locked = !state.isNewProduct; // v4: sản phẩm đã tạo → khóa loại + danh mục
    const m = FIELD_MATRIX[fam];
    const bar = first('tpl-type-bar');
    bar.classList.toggle('locked', locked);
    dropAll(bar, locked ? '[data-unlocked-only]' : '[data-locked-only]');
    bar.querySelectorAll('[data-fam]').forEach((b) => {
      const k = b.dataset.fam;
      b.removeAttribute('data-fam');
      if (locked && k !== fam) { b.remove(); return; }
      b.classList.toggle('active', fam === k); b.classList.toggle('locked', locked);
      b.setAttribute('aria-checked', String(fam === k));
      if (locked) { b.setAttribute('aria-disabled', 'true'); b.tabIndex = -1; } else b.dataset.type = k;
    });
    const chips = (list, cls) => list.map((t) => { const c = first('tpl-applies-chip'); c.classList.add(cls); c.textContent = t; return c; });
    bar.querySelector('[data-slot="on"]').replaceWith(...chips(m.on, 'on'));
    bar.querySelector('[data-slot="off"]').replaceWith(...chips(m.off, 'off'));
    return bar;
  }

  function renderBasicInfo(d) {
    const fam = familyOf(d);
    const cats = TYPE_FAMILIES[fam].cats;
    const priceBlock = (fam !== 'LENS' && fam !== 'FRAME_VAR');
    const singleFrame = (fam === 'FRAME' && (d.category === 'FRAME' || d.category === 'SUNGLASSES'));
    const sec = clone('tpl-basic-info');
    newOrEdit(sec);
    if (state.isNewProduct) dropAll(sec, '[data-locked-only]');
    if (cats.length > 1 && state.isNewProduct) {
      sec.querySelector('[data-cat-static]').remove();
      fillOptions(sec.querySelector('#prodCat'), cats.map((k) => [k, CATEGORIES[k]]));
      setVal(sec, 'prodCat', d.category);
    } else {
      sec.querySelector('[data-cat-select]').remove();
      sec.querySelector('.static-val').setAttribute('aria-label', `Danh mục: ${CATEGORIES[d.category]} (không thể đổi sau khi tạo)`);
    }
    if (fam === 'LENS') dropAll(sec, '[data-inventory-hint]');
    keepIf(sec, '[data-price-only]', priceBlock);
    keepIf(sec, '[data-single-frame]', singleFrame);
    bind(sec, {
      category: CATEGORIES[d.category],
      costLabel: fam === 'LENS' ? 'Giá vốn TB / chiếc (VNĐ)' : fam === 'FRAME_VAR' ? 'Giá vốn chung (VNĐ)' : 'Giá vốn (VNĐ)',
      minLabel: fam === 'LENS' ? 'Định mức chung (chiếc/ô)' : fam === 'FRAME_VAR' ? 'Tồn tối thiểu / biến thể' : 'Định mức tồn tối thiểu',
      stockLabel: state.isNewProduct ? 'Tồn đầu kỳ' : 'Tồn hiện tại',
      stockQty: fmtNum(d.stockQty),
      sizeLabel: `${d.specs.aMm || '–'}-${d.specs.dblMm || '–'}-${d.specs.templeMm || '–'}`
    });
    setVal(sec, 'prodName', d.name); setVal(sec, 'prodSku', d.sku); setVal(sec, 'prodBrand', d.brand);
    if (priceBlock) setVal(sec, 'prodPrice', fmtNum(d.salePrice));
    setVal(sec, 'prodCost', fmtNum(d.costPrice ?? 0)); setVal(sec, 'prodMin', d.minStock ?? 2);
    if (fam === 'LENS' && d.specs.stockMode === 'RX_ORDER') sec.querySelector('#prodMin').closest('.field').remove();
    if (priceBlock && state.isNewProduct) setVal(sec, 'prodStock', d.stockQty);
    if (singleFrame) setVal(sec, 'prodColor', d.singleColor || '');
    applyErrors(sec);
    return sec;
  }

  function renderFrameTags(d) {
    const s = d.specs;
    const feats = d.category === 'SUNGLASSES' ? FRAME_FEATURES.concat(SUN_FEATURES) : FRAME_FEATURES;
    const sec = clone('tpl-frame-tags');
    fillChips(sec.querySelector('[data-chips="face"]'), FACE_SHAPES, 'face', s.faceShapes);
    fillChips(sec.querySelector('[data-chips="feature"]'), feats, 'feature', s.features);
    return sec;
  }

  // ---------- v3: khối dải độ (guide + bản đồ + bảng + tồn) ----------
  let tierGuideOpen = false;
  const savedTier=(d,t)=>!state.isNewProduct&&!!products.find(p=>p.id===d.id)?.specs?.powerTiers?.some(x=>x.id===t.id);

  function renderLensTierSection(d) {
    const s = d.specs;
    const tiers = s.powerTiers || [];
    const rx = s.stockMode === 'RX_ORDER';
    const sec = clone('tpl-tier-section');
    sec.querySelector('#tierGuide').open = tierGuideOpen;
    if (tiers.length) sec.querySelector('#useExampleTiersBtn').remove();
    setVal(sec, 'lensStockMode', s.stockMode);
    if(tiers.some(t=>savedTier(d,t))){
      for(const el of sec.querySelectorAll('#lensStockMode,#lensSide')){el.disabled=true;el.title='Cần đối chiếu tồn và đơn chờ trước khi thay đổi cấu hình kho.'}
    }
    setVal(sec, 'lensLeadTime', s.leadTimeDays || 3);
    applyErrors(sec);
    sec.querySelector('#tierViz').append(renderTierViz(d));
    keepIf(sec, '[data-matrix]', !rx);
    if (!rx) {
      setVal(sec, 'lensSide', s.lensSide || 'UNIVERSAL');
      const qty = (d.lensCells || []).reduce((sum, cell) => sum + cell.qty, 0);
      sec.querySelector('#lensCount').textContent = 'Tồn thực tế · ' + fmtNum(qty) + ' chiếc';
      sec.querySelector('#lensStockHint').textContent = state.isNewProduct
        ? 'Lưu sản phẩm trước khi nhập tồn đầu kỳ theo từng độ.'
        : 'Khai báo dải và giá bán theo đôi tại đây. Bấm số chiếc ở từng dải để xem tồn và nhập tròng theo SPH × CYL tại Kho tròng kính.';
      sec.querySelector('#openLensInventory').disabled = state.isNewProduct;
    }
    sec.querySelector('#tierTableWrap').append(renderTierTable(d));
    sec.querySelector('#tierTotals').append(renderTierTotals(d));
    keepIf(sec, '[data-rx-only]', rx);
    return sec;
  }

  function renderTierViz(d) {
    const tiers = d.specs.powerTiers || [];
    const analysis = analyzePowerTiers(tiers);
    const range = (a, b) => `${fmtDiopter(a)} → ${fmtDiopter(b)}`;
    const issues = [];
    analysis.overlaps.forEach((o, k) => {
      const r = o.region;
      const opts = overlapFixOptions(tiers, o.a, o.b);
      const it = bind(first('tpl-viz-overlap'), { msg: `Dòng ${o.a + 1} và dòng ${o.b + 1} đang trùm lên nhau ở SPH ${range(r.sphFrom, r.sphTo)} × CYL ${range(r.cylFrom, r.cylTo)} (vùng gạch đỏ).`, delLabel: `Xóa dòng ${o.b + 1}` });
      it.querySelector('[data-slot="fixes"]').replaceWith(...opts.map((op, oi) => { const b = first('tpl-small-btn'); b.dataset.fixOverlap = `${k}:${oi}`; b.textContent = op.label; return b; }));
      if (opts.length) it.querySelector('[data-no-fix]').remove();
      it.querySelector('[data-fix-del]').dataset.fixDel = o.b;
      issues.push(it);
    });
    analysis.gaps.forEach((g, k) => {
      const it = bind(first('tpl-viz-gap'), { msg: `Chưa có dải cho SPH ${range(g.sphFrom, g.sphTo)} (CYL ${range(g.cylFrom, g.cylTo)}), nằm giữa dòng ${g.prev + 1} và dòng ${g.next + 1}. Chưa có giá cho độ này.` });
      it.querySelector('[data-fix-gap]').dataset.fixGap = k;
      issues.push(it);
    });
    const sug = nextTierSuggestions(tiers);
    const nOver = analysis.overlaps.length, nGap = analysis.gaps.length;
    const viz = bind(first('tpl-tier-viz'), { nOver: `${nOver} chỗ chồng lấn`, nGap: `${nGap} khoảng hở` });
    keepIf(viz, '[data-over]', nOver);
    keepIf(viz, '[data-gap]', nGap);
    keepIf(viz, '[data-ok]', !nOver && !nGap && tiers.length);
    viz.querySelector('[data-slot="map"]').replaceWith(renderTierMap(tiers, analysis));
    viz.querySelector('[data-slot="issues"]').replaceWith(...issues);
    const sw = viz.querySelector('[data-suggests]');
    if (sug.length) sw.append(...sug.map((x, i) => { const b = first('tpl-small-btn'); b.dataset.suggest = i; b.textContent = `+ ${x.label}`; return b; }));
    else sw.remove();
    return viz;
  }

  function renderTierTable(d) {
    const s = d.specs;
    const tiers = s.powerTiers || [];
    const analysis = analyzePowerTiers(tiers);
    const rx = s.stockMode === 'RX_ORDER';
    const table = bind(first('tpl-tier-table'), { stockHead: rx ? 'Trạng thái' : 'Mức tối thiểu / ô · Tồn dải' });
    const rows = [];
    tiers.forEach((t, idx) => {
      const errs = analysis.rowErrors[idx] || [];
      const warns = analysis.rowWarnings[idx] || [];
      const rowCls = errs.length ? 'tier-row-err' : (warns.length ? 'tier-row-warn' : '');
      const tr = bind(first('tpl-tier-row'), { no: idx + 1 });
      if (rowCls) tr.className = rowCls;
      tr.id = `tier-row-${idx}`;
      const dot = tr.querySelector('.idx-dot');
      dot.style.background = TIER_COLORS[idx % TIER_COLORS.length]; dot.setAttribute('aria-label', `Dòng ${idx + 1}`);
      keepIf(tr, '[data-matrix]', !rx);
      keepIf(tr, '[data-rx-only]', rx);
      if (!rx) {
        const count = (d.lensCells || []).filter(c => c.sph >= t.sphFrom && c.sph <= t.sphTo && c.cyl >= t.cylFrom && c.cyl <= t.cylTo)
          .reduce((sum, cell) => sum + cell.qty, 0);
        const button = tr.querySelector('[data-open-tier]');
        button.dataset.openTier = idx;
        button.textContent = errs.length ? 'Kiểm tra dải' : fmtNum(count) + ' chiếc →';
        button.disabled = state.isNewProduct || !!errs.length;
        tr.querySelector('[data-tier-field="minimum"]').placeholder = String(d.minStock ?? 2);
      }
      tr.querySelectorAll('[data-tier-field]').forEach((inp) => {
        const k = inp.dataset.tierField;
        inp.dataset.tierIdx = idx;
        inp.value = k === 'price' ? fmtNum(t.price) : (t[k] ?? '');
      });
      tr.querySelector('[data-del-tier]').dataset.delTier = idx;
      labelRow(tr, idx + 1);
      if(savedTier(d,t)){
        const b=tr.querySelector('[data-del-tier]');
        b.replaceWith(document.createTextNode('Đã lưu'));
        for(const el of tr.querySelectorAll('[data-tier-field]'))if(!['price','minimum'].includes(el.dataset.tierField))el.readOnly=true
      }
      rows.push(tr);
      if (errs.length || warns.length) {
        const mr = first('tpl-tier-msg-row');
        if (rowCls) mr.classList.add(rowCls);
        const msg = (m, cls) => { const n = first('tpl-tier-msg'); n.classList.add(cls); n.textContent = m; return n; };
        mr.lastElementChild.append(...errs.map((m) => msg(m, 'tier-msg-err')), ...warns.map((m) => msg(m, 'tier-msg-warn')));
        rows.push(mr);
      }
    });
    table.querySelector('tbody').replaceChildren(...(rows.length ? rows : [clone('tpl-tier-empty')]));
    return table;
  }

  function renderTierTotals(d) {
    const tiers = d.specs.powerTiers || [];
    if (d.specs.stockMode === 'RX_ORDER' || !tiers.length) return document.createDocumentFragment();
    return bind(clone('tpl-tier-totals'), { count: tiers.length, min: d.minStock ?? 2 });
  }

  function bindTabSpecsEvents() {
    const d = state.editingDraft;
    const bindVal = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.oninput = () => { fn(el.value); markDirty(); };
    };
    bindVal('prodName', (v) => { d.name = v; document.getElementById('drawerTitle').textContent = v || 'Sản phẩm mới'; });
    bindVal('prodSku', (v) => { d.sku = v; });
    bindVal('prodBrand', (v) => { d.brand = v; });
    bindVal('prodStock', (v) => { d.stockQty = Number(v); });

    const prodPriceEl = document.getElementById('prodPrice');
    if (prodPriceEl) {
      prodPriceEl.onfocus = () => { prodPriceEl.value = Number.isFinite(Number(d.salePrice)) ? String(Math.round(Number(d.salePrice))) : ''; };
      prodPriceEl.oninput = () => { d.salePrice = parseNumInput(prodPriceEl.value); markDirty(); };
      prodPriceEl.onblur = () => { if (Number.isFinite(d.salePrice)) prodPriceEl.value = fmtNum(d.salePrice); };
    }

    const catEl = document.getElementById('prodCat');
    if (catEl) {
      catEl.onchange = () => {
        const nextCat = catEl.value;
        const prevCat = d.category;
    if(prevCat==='LENS_BLANK'&&d.specs.powerTiers?.some(t=>savedTier(d,t))){catEl.value=prevCat;return showToast('Đã có dải giá lưu. Giữ nguyên loại sản phẩm.');}
        if (nextCat === prevCat) return;
        openConfirmDialog({
          title: 'Đổi danh mục sản phẩm?',
          message: `Đổi từ "${CATEGORIES[prevCat]}" sang "${CATEGORIES[nextCat]}" sẽ đặt lại các thông số kỹ thuật của danh mục cũ. Bạn có chắc chắn muốn đổi?`,
          confirmLabel: 'Đổi danh mục',
          cancelLabel: 'Giữ nguyên',
          danger: true,
          onConfirm: () => applyTypeChange(nextCat, d.useVariants),
          onCancel: () => { catEl.value = prevCat; }
        });
      };
    }

    // Frame / Sunglasses
    const bindSpec = (id, key, num = false, rerender = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
      el[evt] = () => {
        d.specs[key] = num ? Number(el.value) : el.value;
        markDirty();
        if (rerender) renderDrawerBody();
      };
    };
    bindSpec('specShape', 'shape');
    bindSpec('specRimType', 'rimType', false, true);
    bindSpec('specMaterial', 'material');
    bindSpec('specA', 'aMm', true, true);
    bindSpec('specDbl', 'dblMm', true, true);
    bindSpec('specTemple', 'templeMm', true);
    bindSpec('specB', 'bMm', true);
    bindSpec('specEd', 'edMm', true);
    bindSpec('specWeight', 'weightG', true);
    bindSpec('specMaxSph', 'maxSphLimit', true, true);
    bindSpec('specNosePad', 'nosePad');

    const addVarBtn = document.getElementById('addVariantBtn');
    if (addVarBtn) {
      addVarBtn.onclick = () => {
        d.variants.push({
          id: 'VAR-' + Date.now(),
          colorName: 'Màu mới',
          colorHex: '#0F766E',
          sizeLabel: `${d.specs.aMm || 49}-${d.specs.dblMm || 20}-${d.specs.templeMm || 145}`,
          sku: `${d.sku || 'FRM'}-V${d.variants.length + 1}`,
          stockQty: 3,
          price: d.variants[0]?.price || 1500000,
          media: { front: '', angle45: '', side: '', dims: '' }
        });
        markDirty();
        renderDrawerBody();
      };
    }

    document.querySelectorAll('[data-var-idx]').forEach((inp) => {
      const idx = Number(inp.dataset.varIdx);
      const f = inp.dataset.varField;
      if (f === 'price') {
        inp.onfocus = () => {
          const val = d.variants[idx].price;
          inp.value = Number.isFinite(Number(val)) ? String(Math.round(Number(val))) : '';
        };
        inp.oninput = () => {
          d.variants[idx].price = parseNumInput(inp.value);
          markDirty();
        };
        inp.onblur = () => {
          const val = d.variants[idx].price;
          if (Number.isFinite(val)) inp.value = fmtNum(val);
        };
      } else {
        inp.oninput = () => {
          const v = d.variants[idx];
          v[f] = f === 'stockQty' ? Number(inp.value) : inp.value;
          markDirty();
        };
      }
    });
    document.querySelectorAll('[data-del-var]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.delVar);
        const removed = d.variants.splice(idx, 1)[0];
        markDirty();
        renderDrawerBody();
        showToast(`Đã xóa biến thể "${removed.colorName}".`, () => {
          d.variants.splice(idx, 0, removed);
          renderDrawerBody();
        });
      };
    });

    // Lens
    bindSpec('lensDesign', 'lensDesign');
    bindSpec('lensIndex', 'refractiveIndex');
    bindSpec('lensMaterial', 'material');
    bindSpec('lensSide', 'lensSide');
    bindSpec('lensStockMode', 'stockMode', false, true);
    bindSpec('lensLeadTime', 'leadTimeDays', true);

    document.querySelectorAll('[data-coating]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.coating;
        const set = new Set(d.specs.coatings || []);
        if (cb.checked) set.add(id); else set.delete(id);
        d.specs.coatings = [...set];
        cb.closest('.chip-toggle').classList.toggle('active', cb.checked);
        markDirty();
      };
    });
    document.querySelectorAll('[data-surcharge]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.surcharge;
        const set = new Set(d.specs.surcharges || []);
        if (cb.checked) set.add(id); else set.delete(id);
        d.specs.surcharges = [...set];
        cb.closest('.chip-toggle').classList.toggle('active', cb.checked);
        markDirty();
      };
    });

    const sortTiersBtn = document.getElementById('sortTiersBtn');
    if (sortTiersBtn) {
      sortTiersBtn.onclick = () => {
        sortPowerTiers(d.specs.powerTiers || []);
        markDirty();
        renderDrawerBody();
        showToast('Đã sắp xếp bảng dải độ theo thứ tự SPH.');
      };
    }

    const addTierBtn = document.getElementById('addTierBtn');
    if (addTierBtn) {
      addTierBtn.onclick = () => {
        const sug = nextTierSuggestions(d.specs.powerTiers || [])[0];
        addTierRow(sug ? sug.tier : { sphFrom: -2, sphTo: 0, cylFrom: -2, cylTo: 0 }, 'Đã thêm dải gợi ý — kiểm tra lại giá và khoảng độ.');
      };
    }
    document.querySelectorAll('[data-tier-idx]').forEach((inp) => {
      const idx = Number(inp.dataset.tierIdx);
      const f = inp.dataset.tierField;
      if (f === 'price') {
        inp.onfocus = () => {
          const val = d.specs.powerTiers[idx].price;
          inp.value = Number.isFinite(Number(val)) ? String(Math.round(Number(val))) : '';
        };
        inp.oninput = () => {
          d.specs.powerTiers[idx].price = parseNumInput(inp.value);
          markDirty();
        };
        inp.onblur = () => {
          const val = d.specs.powerTiers[idx].price;
          if (Number.isFinite(val)) inp.value = fmtNum(val);
        };
      } else {
        inp.oninput = () => {
          const t = d.specs.powerTiers[idx];
          t[f] = inp.value === '' ? (f === 'minimum' ? null : Number.NaN) : Number(inp.value);
          markDirty();
          refreshTierLive();
        };
        inp.onchange = () => {

          setTimeout(rerenderKeepFocus, 0);
        };
      }
    });
    document.querySelectorAll('[data-del-tier]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.delTier);if(savedTier(d,d.specs.powerTiers[idx]))return;
        const removed = d.specs.powerTiers.splice(idx, 1)[0];
        markDirty();
        renderDrawerBody();
        const label = `${fmtDiopter(removed.sphFrom)} → ${fmtDiopter(removed.sphTo)} D`;
        showToast(`Đã xóa dải độ "${label}".`, () => {
          d.specs.powerTiers.splice(idx, 0, removed);
          renderDrawerBody();
        });
      };
    });

    // Contact lens & Reading glasses & Generic
    bindSpec('clType', 'clType');
    bindSpec('clBc', 'bcMm', true);
    bindSpec('clDia', 'diaMm', true);
    bindSpec('clPower', 'powerRange');
    bindSpec('clWater', 'waterContentPct', true);
    bindSpec('clDkt', 'dkT', true);
    bindSpec('clSchedule', 'wearSchedule');
    bindSpec('clLotNote', 'lotTrackingNote');
    bindSpec('rdPower', 'readPower');
    bindSpec('rdPd', 'standardPdMm', true);
    bindSpec('rdWeight', 'weightG', true);
    bindSpec('genSpec', 'unitSpec');
    bindSpec('genOrigin', 'origin');

    // ===== v3 =====
    bindVal('prodMin', (v) => { d.minStock = Number(v);
      document.querySelectorAll('[data-tier-field="minimum"]').forEach(el => { el.placeholder = String(d.minStock); });
      refreshTierLive(); });
    bindVal('prodColor', (v) => { d.singleColor = v; });
    const costEl = document.getElementById('prodCost');
    if (costEl) {
      costEl.onfocus = () => { costEl.value = Number.isFinite(Number(d.costPrice)) ? String(Math.round(Number(d.costPrice))) : ''; };
      costEl.oninput = () => { d.costPrice = parseNumInput(costEl.value); markDirty(); };
      costEl.onblur = () => { if (Number.isFinite(d.costPrice)) costEl.value = fmtNum(d.costPrice); };
    }
    document.querySelectorAll('[data-type]').forEach((b) => { b.onclick = () => requestTypeChange(b.dataset.type); });
    const bindChips = (attr, key) => {
      document.querySelectorAll(`[data-${attr}]`).forEach((cb) => {
        cb.onchange = () => {
          const id = cb.dataset[attr];
          const set = new Set(d.specs[key] || []);
          if (cb.checked) set.add(id); else set.delete(id);
          d.specs[key] = [...set];
          cb.closest('.chip-toggle').classList.toggle('active', cb.checked);
          markDirty();
        };
      });
    };
    bindChips('face', 'faceShapes');
    bindChips('feature', 'features');

    const guide = document.getElementById('tierGuide');
    if (guide) guide.ontoggle = () => { tierGuideOpen = guide.open; };
    const exBtn = document.getElementById('useExampleTiersBtn');
    if (exBtn) {
      exBtn.onclick = () => {
        d.specs.powerTiers = [
          { id: 'T' + Date.now() + 'a', sphFrom: -2.0, sphTo: 0.0, cylFrom: -2.0, cylTo: 0.0, price: 650000 },
          { id: 'T' + Date.now() + 'b', sphFrom: -4.0, sphTo: -2.25, cylFrom: -2.0, cylTo: 0.0, price: 890000 },
          { id: 'T' + Date.now() + 'c', sphFrom: -6.0, sphTo: -4.25, cylFrom: -2.0, cylTo: 0.0, price: 1150000 }
        ];
        markDirty();
        renderDrawerBody();
        showToast('Đã điền 3 dải mẫu nối tiếp. Sửa số và giá cho đúng hàng của bạn.');
      };
    }
    bindTierVizEvents();
    const openStock = document.getElementById('openLensInventory');
    if (openStock) {
      const destination = document.getElementById('lensDestination');
      const preview = (tier) => {
        const ranges = [[-8,-6.25,-4,-2.25],[-8,-6.25,-2,0],[-6,-4.25,-2,0],[-4,0,-2,0],[.25,2,-2,0]];
        const index = tier ? ranges.findIndex(r => r.join() === [tier.sphFrom,tier.sphTo,tier.cylFrom,tier.cylTo].join()) : 0;
        if (d.sku === 'LNS-ESS-160-ROCK' && index >= 0) {
          const url = new URL('../../27-lens-inventory/v1-stock-matrix/index.html', location.href);
          url.searchParams.set('sku', d.sku);
          if (tier) url.searchParams.set('tier', index + 1);
          else url.searchParams.set('view', 'overview');
          window.open(url.href, '_blank', 'noopener');
          return;
        }
        destination.textContent = 'Kho mẫu chưa có dữ liệu cho mã hoặc dải này. Thử tròng Essilor với dải có sẵn.';
        destination.hidden = false;
      };
      openStock.onclick = () => preview();
      document.querySelectorAll('[data-open-tier]').forEach(b => {
        b.onclick = () => preview(d.specs.powerTiers[Number(b.dataset.openTier)]);
      });
    }
    document.querySelectorAll('[data-stock-var]').forEach((b) => { b.onclick = () => openStockDialog('var', Number(b.dataset.stockVar)); });
    document.querySelectorAll('[data-stock-main]').forEach((b) => { b.onclick = () => openStockDialog('main', 0); });
  }

  // ==================== v3 HELPERS ====================
  function addTierRow(tier, msg) {
    const d = state.editingDraft;
    const row = { id: 'T' + Date.now(), price: 0, ...tier };
    d.specs.powerTiers.push(row);
    sortPowerTiers(d.specs.powerTiers);
    markDirty();
    renderDrawerBody();
    const idx = d.specs.powerTiers.findIndex((t) => t.id === row.id);
    focusTierRow(idx);
    if (msg) showToast(msg);
  }

  function focusTierRow(i) {
    const tr = document.getElementById('tier-row-' + i);
    if (!tr) return;
    tr.scrollIntoView({ block: 'center', behavior: 'smooth' });
    tr.classList.add('tier-row-flash');
    setTimeout(() => tr.classList.remove('tier-row-flash'), 1400);
    const first = tr.querySelector('input');
    if (first) first.focus({ preventScroll: true });
  }

  function rerenderKeepFocus() {
    const ae = document.activeElement;
    let sel = null;
    if (ae && ae.getAttribute && document.getElementById('drawerBody').contains(ae)) {
      const al = ae.getAttribute('aria-label');
      if (ae.id) sel = '#' + ae.id;
      else if (al) sel = `[aria-label="${al}"]`;
    }
    renderDrawerBody();
    if (sel) {
      const n = document.querySelector(sel);
      if (n) n.focus({ preventScroll: true });
    }
  }

  function refreshTierLive() {
    const d = state.editingDraft;
    if (!d || d.category !== 'LENS_BLANK') return;
    const viz = document.getElementById('tierViz');
    if (viz) { viz.replaceChildren(renderTierViz(d)); bindTierVizEvents(); }
    const tot = document.getElementById('tierTotals');
    if (tot) tot.replaceChildren(renderTierTotals(d));
  }

  function bindTierVizEvents() {
    const d = state.editingDraft;
    const viz = document.getElementById('tierViz');
    if (!viz) return;
    const tiers = d.specs.powerTiers;
    viz.querySelectorAll('[data-fix-overlap]').forEach((b) => {
      if(tiers.some(t=>savedTier(d,t))){b.remove();return}
      b.onclick = () => {
        const [k, oi] = b.dataset.fixOverlap.split(':').map(Number);
        const an = analyzePowerTiers(tiers);
        const o = an.overlaps[k];
        if (!o) return;
        const opts = overlapFixOptions(tiers, o.a, o.b);
        if (!opts[oi]) return;
        const label = opts[oi].label;
        opts[oi].apply();
        markDirty();
        renderDrawerBody();
        showToast(`Đã sửa: ${label}.`);
      };
    });
    viz.querySelectorAll('[data-fix-del]').forEach((b) => {
      if(savedTier(d,tiers[+b.dataset.fixDel])){b.remove();return}
      b.textContent='Bỏ dải nháp '+(+b.dataset.fixDel+1);
      b.onclick = () => {
        const idx = Number(b.dataset.fixDel);
        const removed = tiers.splice(idx, 1)[0];
        markDirty();
        renderDrawerBody();
        showToast(`Đã xóa dòng ${idx + 1}.`, () => { tiers.splice(idx, 0, removed); renderDrawerBody(); });
      };
    });
    viz.querySelectorAll('[data-fix-gap]').forEach((b) => {
      b.onclick = () => {
        const an = analyzePowerTiers(tiers);
        const g = an.gaps[Number(b.dataset.fixGap)];
        if (!g) return;
        const pp = Number(tiers[g.prev].price) || 0, np = Number(tiers[g.next].price) || 0;
        addTierRow({ sphFrom: g.sphFrom, sphTo: g.sphTo, cylFrom: g.cylFrom, cylTo: g.cylTo, price: Math.round((pp + np) / 2 / 10000) * 10000 }, 'Đã thêm dải lấp khoảng hở — giá lấy trung bình hai dải liền kề, hãy kiểm tra lại.');
      };
    });
    viz.querySelectorAll('[data-suggest]').forEach((b) => {
      b.onclick = () => {
        const sug = nextTierSuggestions(tiers)[Number(b.dataset.suggest)];
        if (sug) addTierRow(sug.tier, 'Đã thêm dải gợi ý — kiểm tra lại giá và khoảng độ.');
      };
    });
    viz.querySelectorAll('[data-focus-row]').forEach((g) => {
      const go = () => focusTierRow(Number(g.dataset.focusRow));
      g.onclick = go;
      g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
  }

  function applyTypeChange(nextCat, useVariants) {
    const d = state.editingDraft;
    const prevCat = d.category;
    if(prevCat==='LENS_BLANK'&&d.specs.powerTiers?.some(t=>savedTier(d,t)))return showToast('Đã có dải giá lưu. Giữ nguyên loại sản phẩm.');
    const wasVar = hasVariantsOf(d);
    d.category = nextCat;
    d.useVariants = useVariants !== false;
    const nowVar = hasVariantsOf(d);
    const sameFrameFamily = hasVariants(prevCat) && hasVariants(nextCat);
    if (!sameFrameFamily || prevCat !== nextCat) {
      if (!(sameFrameFamily && prevCat === nextCat)) d.specs = defaultSpecsForCategory(nextCat);
      if(nextCat==="LENS_BLANK")d.specs.powerTiers=[];
    }
    if (nowVar && (!d.variants || !d.variants.length)) {
      d.variants = [{
        id: 'VAR-' + Date.now(), colorName: d.singleColor || 'Đen Nhám', colorHex: '#1E293B',
        sizeLabel: `${d.specs.aMm || 49}-${d.specs.dblMm || 20}-${d.specs.templeMm || 145}`, sku: (d.sku || 'FRM') + '-BLK',
        stockQty: Number(d.stockQty) || 0, price: d.salePrice || 1200000,
        media: { front: '', angle45: '', side: '', dims: '' }
      }];
    }
    if (wasVar && !nowVar && d.variants && d.variants.length) {
      const v0 = d.variants[0];
      d.salePrice = v0.price;
      d.stockQty = d.variants.reduce((a, v) => a + (Number(v.stockQty) || 0), 0);
      d.singleColor = v0.colorName;
    }
    state.activeMediaVariantId = (nowVar && d.variants[0]) ? d.variants[0].id : null;
    clearErrors();
    markDirty();
    renderDrawerBody();
  }

  function requestTypeChange(famKey) {
    if (!state.isNewProduct) return; // v4: sản phẩm đã tạo không đổi loại
    const d = state.editingDraft;
    const cur = familyOf(d);
    if (famKey === cur) return;
    const target = { LENS: ['LENS_BLANK', false], FRAME: [(d.category === 'SUNGLASSES' || d.category === 'READING_GLASSES') ? d.category : 'FRAME', false], FRAME_VAR: [d.category === 'SUNGLASSES' ? 'SUNGLASSES' : 'FRAME', true], OTHER: ['ACCESSORY', false] }[famKey];
    const frameSwitch = (cur === 'FRAME' && famKey === 'FRAME_VAR') || (cur === 'FRAME_VAR' && famKey === 'FRAME');
    if (frameSwitch && d.category === target[0]) {
      if (famKey === 'FRAME' && d.variants && d.variants.length > 1) {
        openConfirmDialog({
          title: 'Chuyển sang gọng 1 mẫu?',
          message: `Gọng này đang có ${d.variants.length} biến thể. Khi chuyển sang “Gọng kính” (1 mẫu), hệ thống chỉ giữ giá và màu của biến thể đầu tiên, tồn kho được cộng gộp. Bạn có chắc chắn?`,
          confirmLabel: 'Chuyển sang 1 mẫu', cancelLabel: 'Giữ biến thể', danger: true,
          onConfirm: () => applyTypeChange(target[0], false)
        });
      } else {
        applyTypeChange(target[0], target[1]);
      }
      return;
    }
    openConfirmDialog({
      title: `Đổi sang loại “${TYPE_FAMILIES[famKey].label}”?`,
      message: `Các trường của loại hiện tại (${TYPE_FAMILIES[cur].label}) sẽ bị ẩn và thông số kỹ thuật được đặt lại về mặc định của loại mới. Bạn có chắc chắn?`,
      confirmLabel: 'Đổi loại', cancelLabel: 'Giữ nguyên', danger: true,
      onConfirm: () => applyTypeChange(target[0], target[1])
    });
  }

  return {
    mount(body) {
      body.replaceChildren(renderTabSpecs());
      bindTabSpecsEvents();
    },
    closeStockDialog
  };
}
