const {one,all,field,money,notice}=Mockup;
const select=field('tryon-product-select'), stage=field('tryon-stage'), overlay=field('tryon-frame-overlay');
const face=one('.tryon-face-svg'), video=one('video');
const shapes={
 OVAL:'M120 26 C168 26 196 68 192 126 C188 184 156 226 120 228 C84 226 52 184 48 126 C44 68 72 26 120 26 Z',
 ROUND:'M120 34 C174 34 202 74 200 128 C198 182 168 218 120 218 C72 218 42 182 40 128 C38 74 66 34 120 34 Z',
 SQUARE:'M68 34 L172 34 C190 34 198 52 196 124 C194 188 182 216 154 222 L86 222 C58 216 46 188 44 124 C42 52 50 34 68 34 Z',
 HEART:'M120 42 C142 24 194 34 196 92 C198 148 158 198 120 228 C82 198 42 148 44 92 C46 34 98 24 120 42 Z'
};
function stop(){
 video.srcObject?.getTracks().forEach(track=>track.stop());video.srcObject=null;video.style.display='none';face.style.display='';field('tryon-camera-toggle').textContent='Bật Camera tự soi';
}
field('tryon-camera-toggle').onclick=async()=>{
 if(video.srcObject){stop();return;}
 try {video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});video.muted=true;video.style.display='';face.style.display='none';await video.play();field('tryon-camera-toggle').textContent='Tắt Camera';}
 catch {stop();notice('Không mở được camera. Bạn có thể thử trên khuôn mặt mẫu.');}
};
window.addEventListener('pagehide',stop);
all('[data-testid^=face-preset-]').forEach(b=>b.onclick=()=>{stop();const preset=b.dataset.testid.slice(12);face.firstElementChild.setAttribute('d',shapes[preset]);stage.dataset.facePreset=preset;all('[data-testid^=face-preset-]').forEach(x=>x.classList.toggle('active',x===b));});
const sliders=['x','y','scale','rotate'].map(k=>field('slider-'+k));
function position(){const [x,y,s,r]=sliders.map(i=>i.value);overlay.style.transform='translate('+x+'px,'+y+'px) scale('+s+') rotate('+r+'deg)';}
sliders.forEach(i=>i.oninput=position);
const reset=all('main button').find(b=>/đặt lại|khôi phục|căn chỉnh lại/i.test(b.textContent));if(reset)reset.onclick=()=>{sliders.forEach((s,i)=>s.value=i===2?1:0);position();};
const query=new URLSearchParams(location.search);
if(sample.products.some(p=>p.id===query.get('productId')))select.value=query.get('productId');
function showFrame(){
 const p=sample.products.find(p=>p.id===select.value);if(!p)return;
 field('tryon-selected-product').textContent=p.name;
 const swatches=one('.swatch-row');swatches.replaceChildren();
 function color(v){all('svg [stroke]',overlay).forEach(el=>el.setAttribute('stroke',v?.colorHex||p.colorHex||'#1F2937'));field('tryon-selected-variant').textContent=(v?'Màu: '+v.colorName+' · ':'')+money(v?.salePrice??p.salePrice);}
 for(const v of p.variants||[]){const b=document.createElement('button');b.className='swatch-btn';b.textContent=v.colorName;b.onclick=()=>{color(v);all('button',swatches).forEach(x=>x.classList.toggle('active',x===b));};swatches.append(b);}
 const wanted=p.variants?.findIndex(v=>v.id===query.get('variantId'));if(swatches.children.length)swatches.children[wanted>=0?wanted:0].click();else color(null);
 field('tryon-book-btn').onclick=()=>openInquiry('Đặt lịch thử trực tiếp: '+p.name);
}
select.onchange=showFrame;showFrame();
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
