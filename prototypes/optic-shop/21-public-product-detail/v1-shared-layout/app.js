const {one,all,field,money}=Mockup;
const id=new URLSearchParams(location.search).get('id')||'PRD-01';
const alternate=document.getElementById(id);
if(alternate?.tagName==='TEMPLATE')one('main').replaceWith(alternate.content.cloneNode(true));
const p=sample.products.find(product=>product.id===id);
if(p&&field('pdp-inquire-btn')){
 let variant=p.variants?.[0]?.id, tier;
 function photos(){
   const media=(p.media||[]).filter(m=>!m.variantId||m.variantId===variant);
   const row=one('.pdp-thumb-row');
   if(!row||!media.length)return;
   row.replaceChildren();const stage=one('.pdp-main-stage');
   for(const m of media){
     const b=document.createElement('button');b.className='pdp-thumb-btn';
     b.textContent=({FRONT:'Chính diện',ANGLE_45:'Góc 45°',SIDE:'Cạnh bên',DIMENSIONS:'Kích thước',GALLERY:'Thư viện'})[m.angleType]||m.angleType;
     b.onclick=()=>{const img=document.createElement('img');img.src=m.imageUrl;img.alt=p.name+' · '+b.textContent;stage.replaceChildren(img);all('button',row).forEach(x=>x.classList.toggle('active',x===b));};row.append(b);
   }
   row.firstElementChild.click();
 }
 all('[data-testid^=variant-swatch-]').forEach(b=>b.onclick=()=>{
   variant=b.dataset.testid.slice(15);const v=p.variants.find(v=>v.id===variant);
   if(v)field('pdp-active-price').textContent=money(v.salePrice);
   all('.swatch-btn').forEach(x=>x.classList.toggle('active',x===b));photos();
   if(field('pdp-tryon-link'))field('pdp-tryon-link').href='../../23-virtual-try-on/v1-shared-layout/index.html?productId='+id+'&variantId='+variant;
 });
 all('[data-testid^=lens-tier-select-]').forEach(b=>b.onclick=()=>{
   tier=p.lensPowerTiers.find(t=>t.id===b.dataset.testid.slice(17));if(tier){field('pdp-active-price').textContent=money(tier.priceVnd);all('[data-testid^=lens-tier-select-]').forEach(x=>x.classList.toggle('active',x===b));}
 });
 field('pdp-inquire-btn').onclick=()=>openInquiry('Giữ mẫu / Tư vấn mua: '+p.name+(variant?' · '+(p.variants.find(v=>v.id===variant)?.colorName||''):''));
 photos();
}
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
