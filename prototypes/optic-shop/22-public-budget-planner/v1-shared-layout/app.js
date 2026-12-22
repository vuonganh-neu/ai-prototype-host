const {one,all,field,text,money,get,save,notice}=Mockup;
const {clone,bind}=Mockup;
const list=field('budget-combo-list');
const example=one('article',list).cloneNode(true);
const criteria=all('.criteria-chip');
criteria.forEach(b=>b.onclick=()=>b.classList.toggle('selected'));
function suggest() {
  const value=id=>field('budget-'+id).value;
  const req={minBudgetVnd:Number(value('min-input')),maxBudgetVnd:Number(value('max-input')),faceShape:value('face-select'),priorityTags:criteria.filter(b=>b.classList.contains('selected')).map(b=>b.dataset.testid.slice(11)),myopiaSph:value('sph-input')===''?undefined:Number(value('sph-input')),astigmatismCyl:value('cyl-input')===''?undefined:Number(value('cyl-input'))};
  list.replaceChildren();
  let matches;
  try { matches=computeBudgetComboSuggestions(sample.products,req,{publicOnly:true}); }
  catch (e) { list.textContent=e.message;return; }
  if (!matches.length) list.textContent='Không tìm thấy combo phù hợp với ngân sách và độ khúc xạ đã chọn.';
  for(const combo of matches){
    const card=example.cloneNode(true);
    const {frame,lens}=combo, info=card.children[2], thumb=one('.prod-thumb',card);
    card.classList.toggle('recommended',combo.recommended);
    one('.badge',card).textContent=combo.tierLabel;
    card.children[0].lastElementChild.textContent='Điểm khớp '+combo.matchScore+'/100';
    const photo=frame.media?.[0]?.imageUrl;
    if(photo){const img=document.createElement('img');img.src=photo;img.alt=frame.name;thumb.replaceChildren(img);}
    else thumb.querySelectorAll('[stroke]').forEach(el=>el.setAttribute('stroke',frame.colorHex||'#293a45'));
    info.replaceChildren(bind(clone('tpl-combo-info'),{frame:frame.name,lens:lens.name}));
    card.children[3].textContent=money(combo.totalVnd);
    one('ul',card).replaceChildren(...combo.reasons.map(r=>{const li=clone('tpl-reason').firstElementChild;li.textContent=r;return li;}));
    one('a',card).href='../../23-virtual-try-on/v1-shared-layout/index.html?productId='+frame.id;
    one('button',card).onclick=()=>openInquiry(frame.name+' + '+lens.name);
    list.append(card);
  }
}
field('budget-suggest-btn').onclick=suggest;
function openInquiry(subject) {
  const {layer,close}=Mockup.panel('inquiry-panel');
  const find=id=>layer.querySelector('[data-testid="inquiry-'+id+'"]');
  const name=find('name-input'), phone=find('phone-input'), type=find('type-select'), memo=find('subject-input');
  memo.value=subject; name.required=true; phone.required=true; phone.pattern='0[0-9]{9}';
  const day=document.createElement('input'); day.type='date'; day.className='input';
  const label=document.createElement('label'); label.append('Ngày hẹn ',day); memo.parentNode.before(label);
  function update(){label.hidden=type.value!=='APPOINTMENT';day.required=!label.hidden;}
  type.onchange=update;update(); find('submit-btn').disabled=false;
  function send(e) {
    e.preventDefault();
    if (![name,phone,day].every(el=>el.reportValidity())) return;
    const code='APT-'+Date.now().toString().slice(-8);
    Mockup.save('bookings',[...Mockup.get('bookings',[]),{code,name:name.value,phone:phone.value,subject:memo.value,type:type.value,date:day.value,status:'PENDING'}]);
    close();Mockup.notice('Đã ghi nhận yêu cầu '+code);
  }
  const form=layer.querySelector('form');
  if (form) form.onsubmit=send;
  find('submit-btn').onclick=send;
}
suggest();

function computeBudgetComboSuggestions(products, req, options = {}) {
    if (req.minBudgetVnd < 0 || req.maxBudgetVnd < req.minBudgetVnd) {
        throw new Error('Khoảng ngân sách không hợp lệ (cần 0 ≤ tối thiểu ≤ tối đa).');
    }
    const hasSph = req.myopiaSph !== undefined && req.myopiaSph !== null && Number.isFinite(req.myopiaSph);
    const sphVal = hasSph ? req.myopiaSph : 0;
    const cylMinus = req.astigmatismCyl !== undefined && req.astigmatismCyl !== null && Number.isFinite(req.astigmatismCyl)
        ? -Math.abs(req.astigmatismCyl)
        : 0;
    const sphAbs = Math.abs(sphVal);
    const seAbs = Math.abs(sphVal + cylMinus / 2);
    const midBudget = (req.minBudgetVnd + req.maxBudgetVnd) / 2;
    const frames = products.filter((p) => {
        if (!p.active || p.category !== 'FRAME')
            return false;
        if (options.publicOnly && !p.publishedOnWeb)
            return false;
        // ADR-004 §2.5: RIMLESS / maxSphLimit optical safety guard
        if (hasSph && p.maxSphLimit != null && (sphAbs > p.maxSphLimit || seAbs > p.maxSphLimit)) {
            return false;
        }
        return true;
    });
    const lenses = products.filter((p) => {
        if (!p.active || p.category !== 'LENS_BLANK')
            return false;
        if (options.publicOnly && !p.publishedOnWeb)
            return false;
        return true;
    });
    const candidates = [];
    for (const frame of frames) {
        let framePrice = frame.salePrice;
        let frameVariantId;
        if (frame.variants && frame.variants.length > 0) {
            const inStockVariants = frame.variants
                .filter((v) => v.active && v.stockQty > 0)
                .sort((a, b) => a.salePrice - b.salePrice);
            if (inStockVariants.length === 0)
                continue;
            frameVariantId = inStockVariants[0].id;
            framePrice = inStockVariants[0].salePrice;
        }
        else if (frame.trackStock && frame.stockQty <= 0) {
            continue;
        }
        for (const lens of lenses) {
            let lensPrice = lens.salePrice;
            let lensTierId;
            if (lens.lensPowerTiers && lens.lensPowerTiers.length > 0) {
                const matchingTiers = lens.lensPowerTiers
                    .filter((t) => {
                    if (t.stockPairs <= 0)
                        return false;
                    if (!hasSph)
                        return true;
                    return (sphVal >= t.sphFrom - 1e-6 &&
                        sphVal <= t.sphTo + 1e-6 &&
                        cylMinus >= t.cylFrom - 1e-6 &&
                        cylMinus <= t.cylTo + 1e-6);
                })
                    .sort((a, b) => a.priceVnd - b.priceVnd);
                if (matchingTiers.length === 0)
                    continue;
                lensTierId = matchingTiers[0].id;
                lensPrice = matchingTiers[0].priceVnd;
            }
            else if (lens.trackStock && lens.stockQty <= 0) {
                continue;
            }
            const totalVnd = framePrice + lensPrice;
            if (totalVnd < req.minBudgetVnd || totalVnd > req.maxBudgetVnd)
                continue;
            let matchScore = 52;
            const reasons = [];
            if (req.faceShape && frame.faceShapes.includes(req.faceShape)) {
                matchScore += 18;
                reasons.push(`Dáng gọng hợp ${req.faceShape}`);
            }
            if (req.priorityTags.includes('titanium') && frame.featureTags.includes('titanium')) {
                matchScore += 16;
                reasons.push('Gọng Titanium siêu nhẹ');
            }
            if (req.priorityTags.includes('acetate') && frame.featureTags.includes('acetate')) {
                matchScore += 14;
                reasons.push('Gọng Acetate thời trang');
            }
            if (req.priorityTags.includes('blue_cut') && lens.featureTags.includes('blue_cut')) {
                matchScore += 14;
                reasons.push('Lọc ánh sáng xanh bảo vệ mắt');
            }
            if (req.priorityTags.includes('photochromic') && lens.featureTags.includes('photochromic')) {
                matchScore += 20;
                reasons.push('Tròng đổi màu ra nắng');
            }
            if (req.priorityTags.includes('ultra_thin') && lens.featureTags.includes('ultra_thin')) {
                matchScore += 18;
                reasons.push('Chiết suất siêu mỏng');
            }
            if (req.priorityTags.includes('myopia_control') && lens.featureTags.includes('myopia_control')) {
                matchScore += 22;
                reasons.push('Kiểm soát tiến triển cận thị');
            }
            if (sphAbs >= 3.5 && (lens.featureTags.includes('ultra_thin') || lens.featureTags.includes('index_167'))) {
                matchScore += 12;
                reasons.push(`Chiết suất mỏng tối ưu cho độ ${sphVal.toFixed(2)}D`);
            }
            const budgetSpan = Math.max(1, req.maxBudgetVnd - req.minBudgetVnd);
            const centerBonus = Math.round(6 * (1 - Math.min(1, Math.abs(totalVnd - midBudget) / (budgetSpan / 2 + 1))));
            matchScore = Math.min(100, matchScore + Math.max(0, centerBonus));
            candidates.push({
                frame: frame,
                frameVariantId,
                lens: lens,
                lensTierId,
                totalVnd,
                matchScore,
                reasons: reasons.length > 0 ? reasons : ['Cân bằng chất lượng quang học & ngân sách']
            });
        }
    }
    if (candidates.length === 0)
        return [];
    candidates.sort((a, b) => b.matchScore - a.matchScore || a.totalVnd - b.totalVnd);
    const selected = candidates.slice(0, 6);
    return selected.map((c, idx) => ({
        tierLabel: idx === 0
            ? 'Đề xuất tối ưu (Phù hợp nhất)'
            : idx === selected.length - 1 && c.totalVnd < selected[0].totalVnd
                ? 'Phương án Tiết kiệm'
                : `Phương án #${idx + 1}`,
        recommended: idx === 0,
        ...c
    }));
}
