const {one,all,field,money,text,get,save,notice,clone,bind} = Mockup;
const products = sample.products;
const exams10=[...sample.exams];
const example10=exams10.find(e=>e.prescription&&e.prescription.rxCode==='RX-2026-014')||exams10.find(e=>e.prescription);
if(example10)exams10.push({id:'DEMO-PLUS',examCode:'Toa viễn mẫu',customerId:example10.customerId,prescription:{rxCode:'Toa viễn mẫu +1.50 / +1.00',version:1,status:'CONFIRMED',pdTotalMm:62,od:{sph:1.5,cyl:-.5,axis:90},os:{sph:1,cyl:0}}});
const grid = field('pos-cards-grid');
const cards = all('[data-testid^="pos-card-"]',one('#all-products').content);
const cartBox = field('pos-grand-total').closest('.form-grid-2').previousElementSibling;
const discount = one('input',field('pos-grand-total').closest('.form-grid-2'));
const cash = field('pos-cash-input'), transfer = field('pos-transfer-input');
const compact = document.createElement('table');
compact.className = 'data-table';
grid.after(compact);
let cart = get('cart-p06',[]), category = 'ALL', limit = 9, listMode = false;
const cardFor = new Map(cards.map(c=>[c.dataset.testid.slice(9),c]));
function add(p) {
  if(p.category==='LENS_BLANK')return openPair();
  const line = cart.find(l=>l.id===p.id);
  if (line) line.qty++; else cart.push({id:p.id,qty:1,price:p.salePrice,name:p.name,waiting:p.trackStock&&p.stockQty<1,state:p.trackStock&&p.stockQty<1?'Chờ hàng':'Sẵn sàng giao'});
  drawCart();
}
const scroll=grid.closest('.pos-scroll-area'),foot=one('.scroll-load-footer');
let matching=0;
function activate(el,p){
 el.tabIndex=0;el.onclick=()=>inspect(p);
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(p)}}
}
function inspect(p){
 const box=byId('inspect10'),v=byId('variant10'),variants=p.variants||[],lens=p.category==='LENS_BLANK';
 byId('dismiss10').onclick=()=>box.close();
 byId('build10').hidden=p.category!=='FRAME';
 byId('build10').onclick=()=>{
  const value=(variants[v.selectedIndex]||p).sku;
  box.close();openPair();frame.value=value;calculatePair()
 };
 byId('itemTitle').textContent=p.name;byId('brand10').textContent=[p.brand,p.sku].filter(Boolean).join(' · ');
 const photo=byId('photo10'),views=byId('views10'),caption=byId('caption10');
 views.replaceChildren();caption.textContent='';byId('studio10').hidden=p.category!=='FRAME';
 photo.replaceChildren(one('.prod-thumb',cardFor.get(p.sku)).cloneNode(true));
 if(p.category==='FRAME'){
  const round=p.frameShape==='round',base=round?'round-475569':'rectangle-94a3b8';
  const angles=[['front','Chính diện'],['angle45','Góc 45°'],...(round?[['side','Cạnh bên'],['dims','Kích thước']]:[])];
  angles.forEach(([key,label])=>{
   const b=clone('option10').firstElementChild;b.textContent=label;
   b.onclick=()=>{const img=document.createElement('img');img.alt='Hình minh họa · '+label;img.src='../../01-catalog-media-editor/v6-lens-inventory/images/'+base+'-'+key+'.svg';photo.replaceChildren(img);
    caption.textContent='Ảnh minh họa từ Sản phẩm · '+label+' · Màu và dáng thực tế theo biến thể.';
    for(const button of views.children)button.classList.toggle('btn-primary',button===b)};
   views.append(b)
  });views.firstElementChild.click()
 }else if(p.category==='SERVICE'){
  photo.replaceChildren();caption.textContent=p.sku==='DV-CATLAP'?'Nhận gọng khách → Kiểm tra hiện trạng → Mài lắp → Kiểm tra và bàn giao. Giá dịch vụ chưa gồm tròng.':'Dịch vụ tại cửa hàng · Xác nhận nội dung với nhân viên trước khi thêm.'
 }
 byId('about10').textContent=[...(p.faceShapes||[]),...(p.featureTags||[])].join(' · ')||p.name;
 v.hidden=!variants.length;v.replaceChildren(...variants.map((x,i)=>new Option(x.colorName+' · '+x.sizeLabel,i)));
 const buy=byId('buy10');
 v.onchange=()=>{
  const x=variants[v.selectedIndex]||p;
  byId('price10').textContent=money(x.salePrice);
  byId('status10').textContent=lens?'Tra theo toa trong bộ kính. Danh mục tròng mẫu có thể khác sản phẩm đang xem.':x.stockQty||!p.trackStock?'':'Chờ nhập hàng';
  buy.textContent=lens?'Chọn tròng theo toa':'Thêm vào giỏ';
  buy.onclick=()=>{box.close();add(x===p?p:{...p,...x,name:p.name+' · '+x.colorName+' '+x.sizeLabel})}
 };v.onchange();box.showModal()
}
function showProducts(){
  const term = field('pos-search-input').value.toLowerCase();
  const price = field('pos-price-filter').value;
  const sort = field('pos-sort-select').value;
  const rows = products.filter(p=>cardFor.has(p.sku) && (category==='ALL'||category===p.category) &&
    [p.name,p.brand,p.sku,p.barcode,...(p.faceShapes||[]),...(p.featureTags||[])].join(' ').toLowerCase().includes(term) &&
    (price==='ALL'||(price==='UNDER_500'?p.salePrice<500000:price==='500_1000'?p.salePrice>=500000&&p.salePrice<=1000000:price==='1000_2000'?p.salePrice>=1000000&&p.salePrice<=2000000:p.salePrice>2000000)));
  rows.sort((a,b)=>sort==='stock_desc'?b.stockQty-a.stockQty:sort==='price_asc'?a.salePrice-b.salePrice:sort==='price_desc'?b.salePrice-a.salePrice:(sort==='name_desc'?-1:1)*a.name.localeCompare(b.name,'vi'));
  grid.replaceChildren(); compact.replaceChildren(clone('tpl-pos-compact'));
  for (const p of rows.slice(0,limit)) {
    const card = cardFor.get(p.sku).cloneNode(true);
    if(p.category==='LENS_BLANK')one('.badge',card).textContent='Tra theo toa';activate(card,p); grid.append(card);
    const row = compact.tBodies[0].insertRow();
    [p.sku,p.name,money(p.salePrice),p.stockQty].forEach(v=>row.insertCell().textContent=v);
    activate(row,p);
  }
  compact.hidden=!listMode; grid.hidden=listMode;
  for (const [mode,active] of [['grid',!listMode],['list',listMode]]) {
    const button=field('pos-view-'+mode);
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  }
  matching=rows.length;
 foot.textContent='Hiển thị '+Math.min(limit,matching)+' / '+matching+(matching>limit?' · Cuộn để xem thêm':' sản phẩm');
 if(limit===9)scroll.scrollTop=0;
 requestAnimationFrame(()=>{if(limit<matching&&scroll.scrollHeight<=scroll.clientHeight+2){limit+=9;showProducts()}});
}
function total() { return Math.round(cart.reduce((sum,l)=>sum+l.qty*l.price,0)*(1-Number(discount.value)/100)); }
function debt(){return total()-raw(cash)-raw(transfer)}
function excessMessage(){
  const balance=debt();
  return balance<0?'Thu vượt '+money(-balance)+'. Hãy giảm số tiền thu trước khi ghi nhận.':'';
}
function drawCart() {
  save('cart-p06',cart);
  if (cart.length) cartBox.replaceChildren(...cart.map((l,i)=>{if(l.pair)return pairRow(l,i);const p=bind(clone('tpl-cart-line'),{name:l.name,price:money(l.price),qty:l.qty});all('[data-delta]',p).forEach(b=>b.dataset.line=i);return p;}));
  else cartBox.textContent='Chọn sản phẩm để xem chi tiết trước khi thêm.';
  all('[data-line]',cartBox).forEach(b=>b.onclick=()=>{cart[+b.dataset.line].qty+=Number(b.dataset.delta);cart=cart.filter(l=>l.qty>0);drawCart();});
  field('pos-grand-total').textContent=money(total());
  byId('excess10').textContent=excessMessage();
  byId('excess10').hidden=debt()>=0;
  one('strong',field('pos-checkout-btn').previousElementSibling).textContent=money(Math.max(0,debt()));
  byId('depositBox').hidden=!deposit();
  byId('depositBox').textContent='Cọc 30% · '+money(deposit())+' · Còn thiếu '+money(Math.max(0,deposit()-raw(cash)-raw(transfer)));
  field('pos-checkout-btn').disabled=!cart.length;
}
one('.page-head button').onclick=()=>location.assign('../../11-budget-planner/v2-eyewear/index.html');
['pos-search-input','pos-price-filter','pos-sort-select'].forEach(id=>field(id).oninput=()=>{limit=9;showProducts();});
all('.pill').forEach((b,i)=>b.onclick=()=>{category=['ALL','FRAME','LENS_BLANK','SUNGLASSES','ACCESSORY','SERVICE'][i];all('.pill').forEach(x=>x.classList.toggle('active',x===b));limit=9;showProducts();});
field('pos-view-list').onclick=()=>{listMode=true;showProducts();};
field('pos-view-grid').onclick=()=>{listMode=false;showProducts();};
scroll.onscroll=()=>{if(limit<matching&&scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-60){limit+=9;showProducts()}};
const customer=field('pos-customer-select');
if (get('pos-customer-p06','')) customer.value=get('pos-customer-p06','');
customer.onchange=()=>{
  const before=get('pos-customer-p06','');
  if(before&&before!==customer.value&&cart.some(l=>l.pair)){customer.value=before;notice('Bỏ bộ kính gắn toa trước khi đổi khách.');return}
  if(before!==customer.value)byId('undoPair')?.remove();
  save('pos-customer-p06',customer.value);
  const select=all('select',cartBox.parentElement)[1];
  select.replaceChildren(new Option('Chọn toa khi thêm bộ kính',''));
  for(const exam of exams10.filter(e=>e.customerId===customer.value))select.add(new Option(exam.examCode,exam.id));
};
const byId=id=>document.getElementById(id),modal=byId('pairEditor'),frame=byId('pairFrame'),rx=byId('pairRx');
const styles10=products.filter(p=>p.category==='FRAME').flatMap(p=>(p.variants?.length?p.variants:[p]).map(x=>({...x,name:[p.brand,x.colorName,x.sizeLabel].filter(Boolean).join(' · '),fit:p.faceShapes,shape:p.frameShape})));
styles10.forEach(x=>frame.add(new Option(x.name+' — '+money(x.salePrice)+(x.stockQty?'':' · Chờ nhập'),x.sku)));
let editing=-1,selectedPair;
const features10=['Chống phản quang · Hằng ngày','Chống trầy · Hằng ngày','Chống bám nước · Siêu mỏng','Tùy chỉnh theo toa'];
const choices=[...lensCatalog.map(p=>p.name),'Đặt hãng theo toa'];
const orderPrices=[950000,1050000,1150000,1250000,1350000,1450000,1650000];
for(const [label,feature] of [['1.56 · Trong','Chống trầy'],['1.56 · Đổi màu','Đổi màu ngoài trời'],['1.60 · Phủ đa lớp','Hạn chế phản quang'],['1.60 · Đổi màu','Chống bám nước'],['1.67 · Trong','Mỏng · Chống trầy'],['1.67 · Đổi màu','Mỏng · Đổi màu ngoài trời']]){
 choices.push('Đặt hãng · '+label);features10.push(feature+' · Mẫu')
}
let lensPage=0;
for(const eye of ['od','os'])choices.forEach((label,n)=>byId(eye+'Lens').add(new Option(label,n)));
function compare(){
 const r=exams10.find(e=>e.id===rx.value)?.prescription;
 const q=byId('lensQuery').value.toLowerCase().trim(),box=byId('lensOptions');box.replaceChildren();
 const db=get('lens27-v1',null)||makeCells(),f=frame.selectedIndex;
 const base=(styles10[f-5]?.salePrice??[900000,900000,1400000,0,0][f])+(f===4?0:100000);
 const rows=choices.map((name,n)=>{
  let cost=0,missing=[],invalid=false;const used={};
  cart.forEach((l,k)=>{if(l.pair&&k!==editing)for(const eye of [l.od,l.os])if(eye.cell!=null)used[eye.cell]=(used[eye.cell]||0)+1});
  if(r)for(const [key,side] of [['od','R'],['os','L']]){
   if(n>=3){cost+=orderPrices[n-3];continue}
   const power=r[key],c=db.cells.find(x=>x.i===n&&x.s===power.sph&&x.y===(power.cyl||0)&&(x.side==='U'||x.side===side)&&x.policy!=='off');
   if(!c){invalid=true;continue}
   cost+=[[300000,400000],[625000,575000,445000,325000,325000],[750000,900000]][n][c.t];
   used[c.id]=(used[c.id]||0)+1;if(used[c.id]>c.qty)missing.push(side==='R'?'phải':'trái')
  }
  return {name,n,cost,missing,invalid}
 });
 const cheapest=Math.min(...rows.filter(x=>!x.invalid).map(x=>x.cost));
 const matches=rows.filter(({name,n})=>(name+' '+features10[n]).toLowerCase().includes(q));
 const size=4;
 lensPage=Math.max(0,Math.min(lensPage,Math.ceil(matches.length/size)-1));
 const start=lensPage*size;
 byId('count10').textContent=matches.length?(start+1)+'–'+Math.min(matches.length,start+size)+' / '+matches.length+' phương án':'0 phương án';
 byId('prev10').disabled=!start;byId('next10').disabled=start+size>=matches.length;
 for(const {name,n,cost,missing,invalid} of matches.slice(start,start+size)){
  const active=['od','os'].every(x=>+byId(x+'Lens').value===n),row=box.insertRow();
  row.classList.toggle('current',active);
  const status=!r?'Chọn toa':invalid?'Ngoài dải':n>=3?'Đặt hãng':missing.length?'Chờ '+missing.join(' + '):'Đủ hai mắt';
  const diff=cost-cheapest;
  for(const value of [name+'\n'+features10[n],status,!r||invalid?'—':money(cost),!r||invalid?'—':money(base+cost)+'\n'+(diff?'+'+money(diff):'Thấp nhất')])row.insertCell().textContent=value;
  const b=clone('option10').firstElementChild;b.textContent=active?'Đã chọn':'Chọn';b.disabled=invalid;b.setAttribute('aria-pressed',active);
  b.onclick=()=>{for(const x of ['od','os'])byId(x+'Lens').value=n;calculatePair()};row.insertCell().append(b)
 }
 if(!box.rows.length){const cell=box.insertRow().insertCell();cell.colSpan=5;cell.textContent='Không tìm thấy tròng phù hợp.'}
}
byId('prev10').onclick=()=>{lensPage--;compare()};
byId('next10').onclick=()=>{lensPage++;compare()};
byId('lensQuery').oninput=()=>{lensPage=0;compare()};
byId('try10').onclick=()=>byId('face10').hidden=!byId('face10').hidden;
function openPair(index=-1){
 byId('lensQuery').value='';byId('face10').hidden=true;
 editing=index;const old=cart[index];lensPage=Math.floor((old?.od?.product||0)/4);
 byId('pairHeading').textContent=old?'Sửa bộ kính':'Thêm bộ kính';
 byId('forCustomer').textContent=customer.selectedOptions[0].textContent;
 const exams=exams10.filter(e=>e.customerId===customer.value&&e.prescription&&!['DRAFT','CANCELLED'].includes(e.prescription.status));
 rx.replaceChildren(new Option(exams.length?'Chọn toa đã xác nhận':'Khách chưa có toa phù hợp',''),...exams.map(e=>new Option(e.prescription.rxCode+' · phiên bản '+e.prescription.version,e.id)));
 rx.value=old?.rx||all('select',cartBox.parentElement)[1]?.value||'';
 frame.selectedIndex=old?.frame??0;byId('condition').value=old?.condition||'';
 for(const eye of ['od','os'])byId(eye+'Lens').value=old?.[eye]?.product??0;
 calculatePair();modal.showModal();byId('selectBody').scrollTop=0
}
function calculatePair(){
 const r=exams10.find(e=>e.id===rx.value)?.prescription;
 const f=frame.selectedIndex,lab=f!==4,style=styles10[f-5];
 compare();byId('pd10').textContent=r?.pdTotalMm?'PD trên toa · '+r.pdTotalMm+' mm':'Chọn toa để xem PD';
 byId('try10').hidden=!style&&f>2;if(!style&&f>2)byId('face10').hidden=true;
 byId('fit10').textContent=style?[style.name,...(style.fit||[])].join(' · '):f===2?'Titanium · Dáng tròn mảnh · Thử với mặt góc cạnh':'Acetate · Dáng vuông · Thử với mặt tròn hoặc trái xoan';
 byId('rim10').setAttribute('stroke',style?.colorHex||['#19322e','#974f28','#778899'][f]||'none');
 all('rect',byId('rim10')).forEach(x=>x.setAttribute('rx',f===2||style?.shape==='round'?19:6));
 byId('conditionWrap').hidden=f!==3;byId('condition').required=f===3;
 const db=get('lens27-v1',null)||makeCells();
 const framePrice=style?.salePrice??[900000,900000,1400000,0,0][f];let price=framePrice+(lab?100000:0);
 const used={};
 cart.forEach((l,idx)=>{if(l.pair&&idx!==editing)for(const eye of [l.od,l.os])if(eye.cell!=null)used[eye.cell]=(used[eye.cell]||0)+1});
 const pair={pair:true,id:cart[editing]?.id||'PAIR-'+Date.now(),name:frame.options[f].text.split(' —')[0],frame:f,framePrice,lab,rx:rx.value,condition:byId('condition').value,qty:1,waiting:f===1||!!(style&&!style.stockQty)};
 for(const eye of ['od','os']){
  const product=+byId(eye+'Lens').value,power=r?.[eye];
  const spec=power?'SPH '+(power.sph>0?'+':'')+power.sph.toFixed(2)+' · CYL '+(power.cyl||0)+' · AX '+(power.axis??'—'):'Chưa chọn toa';
  byId(eye+'Power').textContent=spec;
  const c=power&&db.cells.find(x=>x.i===product&&x.s===power.sph&&x.y===(power.cyl||0)&&(x.side==='U'||x.side===eye[1].replace('d','R').replace('s','L'))&&x.policy!=='off');
  const unit=product>=3?orderPrices[product-3]:c?[[300000,400000],[625000,575000,445000,325000,325000],[750000,900000]][product][c.t]:0;
  const available=c?Math.max(0,c.qty-(used[c.id]||0)):0;
  if(c)used[c.id]=(used[c.id]||0)+1;
  if(!available)pair.waiting=true;
  const status=product>=3?'Đặt hãng':!c?'Ngoài dải · chọn tròng khác':available?'Có sẵn':'Chờ nhập';
  byId(eye+'Stock').textContent=power?features10[product]+' · '+status+(unit?' · '+money(unit):''):'';
  pair[eye]={product,cell:c?.id,unit,spec,info:choices[product]+' · '+spec+' · '+status};
  price+=unit
 }
 const held=get('pos-orders-p06',[]).filter(o=>!o.draft&&!o.cancelled&&o.items.some(l=>l.pair&&l.frame===f&&!l.cancelled&&l.state==='Chờ hàng'&&f!==3&&f!==4));
 pair.conflict=held.map(o=>o.code).join(', ');
 pair.price=price;pair.state=pair.waiting?'Chờ hàng':lab?'Chờ gia công':'Bán lẻ';
 pair.details=(r?.rxCode||'')+' · '+(pair.condition&&f===3?pair.condition:'')+'\nOD '+pair.od.info+'\nOS '+pair.os.info;
 const valid=!!(r&&pair.od.unit&&pair.os.unit);
 byId('pairPrice').textContent=valid?money(price):'—';byId('pairState').textContent=valid?pair.state:'Chọn toa và tròng phù hợp';
 byId('reviewPair').textContent=(valid?money(price)+' · ':'')+(pair.conflict?'Gọng cũng đang chờ ở '+pair.conflict+' · Vẫn có thể bán':pair.waiting&&valid?'Thiếu hàng · Vẫn có thể lên đơn':byId('pairState').textContent);
 byId('savePair').disabled=!valid;selectedPair=pair
}
byId('addPair').onclick=()=>openPair();byId('dismissPair').onclick=()=>modal.close();
byId('pairForm').onchange=calculatePair;
byId('pairForm').onsubmit=e=>{e.preventDefault();calculatePair();if(byId('savePair').disabled)return;
 if(editing<0)cart.push(selectedPair);else cart[editing]=selectedPair;
 modal.close();drawCart()
};
function pairRow(l,i){
 const row=bind(clone('pairRow'),{...l,price:money(l.price)}),[edit,remove]=all('button',row);
 edit.onclick=()=>openPair(i);
 remove.onclick=()=>{
  cart.splice(i,1);drawCart();
  const undo=document.createElement('button');
  undo.id='undoPair';undo.type='button';undo.className='btn';undo.textContent='Hoàn tác bỏ bộ';
  undo.onclick=()=>{cart.splice(i,0,l);drawCart()};
  cartBox.prepend(undo);undo.focus()
 };
 return row
}
const deposit=()=>cart.some(l=>l.pair&&(l.lab||l.od.product>=3||l.os.product>=3))?Math.ceil(total()*.3):0;

customer.onchange();
const combo=byId('custCombo'),menu=byId('custComboList');
function dismissCustomer(){
 menu.classList.add('hidden');combo.setAttribute('aria-expanded','false');combo.value=customer.selectedOptions[0]?.text||''
}
function customers10(){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
 const q=norm(combo.value);menu.replaceChildren();
 for(const o of [...customer.options].filter(x=>norm(x.text+' '+x.value).includes(q)).slice(0,6)){
  const b=clone('option10').firstElementChild;b.className='combo-opt';b.setAttribute('role','option');b.textContent=o.text;
  b.onclick=()=>{customer.value=o.value;customer.onchange();dismissCustomer()};menu.append(b)
 }
 if(!menu.children.length)menu.textContent='Không tìm thấy khách.';
 menu.classList.remove('hidden');combo.setAttribute('aria-expanded','true')
}
dismissCustomer();combo.onfocus=()=>{combo.select();combo.value='';customers10()};combo.oninput=customers10;
byId('custComboClear').onclick=()=>{combo.focus();combo.value='';customers10()};
byId('custComboWrap').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))dismissCustomer()};
byId('custComboWrap').onkeydown=e=>{
 if(e.key==='Escape'){dismissCustomer();combo.blur()}
 if(e.target===byId('custComboClear'))return;
 if(e.key==='ArrowDown'){e.preventDefault();(e.target===combo?menu.firstElementChild:e.target.nextElementSibling)?.focus()}
 if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling?.closest('.combo-opt')||combo).focus()}
 if(e.key==='Enter'&&e.target===combo){e.preventDefault();menu.firstElementChild?.click();combo.blur()}
};
const verification=clone('tpl-transfer-verify').firstElementChild;
transfer.closest('.form-grid-2').after(verification);
const raw=el=>Number(el.value.replaceAll('.',''));
function updatePayment(){verification.hidden=raw(transfer)<=0;drawCart()}
discount.oninput=updatePayment;
for(const el of [cash,transfer]){
 el.type='text';el.inputMode='numeric';el.onfocus=()=>el.select();
 el.oninput=()=>{if(el.value.includes('-')){el.value='';notice('Số tiền không được âm.')}const value=el.value.replace(/\D/g,'').slice(0,12);el.value=value?Number(value).toLocaleString('vi-VN'):'';if(el===transfer)one('input',verification).checked=false;updatePayment()}
}
const review=byId('review10');
byId('back10').onclick=()=>review.close();
field('pos-checkout-btn').onclick=()=>{
 if(!discount.checkValidity())return notice('Kiểm tra chiết khấu.');
 byId('customer10').textContent=customer.selectedOptions[0].textContent;
 byId('bill10').replaceChildren(...cart.map(l=>{const p=document.createElement('p');p.className='pairLine';p.textContent=l.qty+' × '+l.name+' · '+money(l.price*l.qty)+(l.details?'\n'+l.details:'')+(l.waiting?'\nChờ nhập hàng':'')+(l.conflict?'\nCùng gọng với '+l.conflict+' · Cần đối chiếu':'');return p}));
 byId('sum10').textContent='Giảm '+(+discount.value)+'% · Tổng '+money(total())+' · Cọc tối thiểu '+money(deposit())+'\nTiền mặt '+money(raw(cash))+' · Chuyển khoản '+money(raw(transfer))+' · Còn '+money(Math.max(0,debt()));
 byId('error10').textContent=excessMessage();
 byId('accept10').disabled=debt()<0;
 review.showModal()
};
function submit10(draft){
 const fail=s=>byId('error10').textContent=s,paid=draft?0:raw(cash)+raw(transfer);
 const owner=get('role','OWNER_ADMIN')==='OWNER_ADMIN';
 if(!owner&&+discount.value>10)return fail('Giảm trên 10% cần chủ cửa hàng duyệt.');
 if(!draft){
  if(raw(transfer)&&!one('input',verification).checked)return fail('Quay lại xác nhận đã nhận chuyển khoản.');
  if(!paid||paid>total())return fail('Chưa thu tiền thì lưu nháp. Số thu không được vượt tổng đơn.');
  if(paid<deposit()&&(!owner||!confirm('Chủ cửa hàng xác nhận ngoại lệ cọc?')))return fail('Chưa đủ cọc.');
 }
 const id='ORD-'+Date.now().toString().slice(-8);
 const alerts=cart.filter(l=>l.waiting||l.conflict).map(l=>'Đối chiếu kho · '+l.name+' · '+(l.conflict||l.details||'Thiếu hàng'));
 const order={code:id,customer:customer.selectedOptions[0].textContent,total:total(),paid,draft,discount:+discount.value,items:cart,log:[...(draft?[]:['Tạo việc Lab · '+cart.filter(l=>l.lab).length+' bộ gia công',...alerts]),draft?'Lưu nháp · Chưa thu tiền':'Xác nhận · Tiền mặt '+money(raw(cash))+' · Chuyển khoản '+money(raw(transfer))]};
 save('pos-orders-p06',[...get('pos-orders-p06',[]),order]);
 review.close();cart=[];discount.value=0;one('input',verification).checked=false;cash.value=transfer.value=0;updatePayment();notice((draft?'Đã lưu nháp ':'Đã xác nhận ')+id);
}
byId('save10').onclick=()=>submit10(true);byId('accept10').onclick=()=>submit10(false);
showProducts();updatePayment();
