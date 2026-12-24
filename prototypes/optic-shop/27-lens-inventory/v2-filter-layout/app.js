(()=>{
const $=id=>document.getElementById(id), {clone,bind,get,save,notice}=Mockup;
const key='lens27-v1', db=get(key,null)||makeCells(), cells=db.cells, products=lensCatalog;
let i=0,t=0,side='U',view='map',mode,focusCell,area=[],pending=[],anchor=null,range=[],prepared=false;
const can=()=>['OWNER_ADMIN','LAB_TECHNICIAN'].includes(get('role','OWNER_ADMIN'));
const fmt=n=>(n>0?'+':'')+Number(n).toFixed(2), label=r=>fmt(r[0])+' … '+fmt(r[1])+' / '+fmt(r[2])+' … '+fmt(r[3]);
const eye=c=>({R:'Phải',L:'Trái',U:'Chung'})[c.side], name=c=>products[c.i].name,coord=c=>fmt(c.s)+' / '+fmt(c.y)+' · '+eye(c);
const min=c=>c.limit??(c.i===0&&c.t===1?2:products[c.i].min);
const state=c=>c.policy!=='keep'?c.policy:c.qty<=0?'out':c.qty<min(c)?'low':'ok';
const orders=new Map();
const demand=c=>c.wait+(orders.get(c.id)?.length||0);
const held=c=>Math.min(Math.max(c.qty,0),demand(c));
const free=c=>Math.max(0,c.qty-held(c));
const allocation=c=>'Tồn '+c.qty+' · Giữ mềm '+held(c)+' · Còn cấp '+free(c)+' · Thiếu cho đơn '+(demand(c)-held(c))+
 (can()&&orders.has(c.id)?' · '+[...new Set(orders.get(c.id))].join(', '):'');
const need=c=>c.policy==='off'?0:Math.max(0,(c.policy==='keep'?min(c):0)+demand(c)-c.qty);
const total=(rows,fn)=>rows.reduce((a,c)=>a+fn(c),0);
const stock=()=>cells.filter(c=>c.i===i&&c.side===side), current=()=>stock().filter(c=>c.t===t);
const item=id=>clone(id).firstElementChild;
function metrics(id,values){$(id).replaceChildren(...values.map(([label,value],n)=>bind(clone(id==='stats'?'kpi27':'metric'),{label,value,cls:'kpi-card '+['','blue','amber','slate'][n],sub:['Tròng sẵn độ · Tính theo chiếc','Tính riêng theo mã và bên','Cần bù đến mức tối thiểu','Ưu tiên kiểm tra đơn chờ'][n]})))}
function btn(text,action){const b=item('square');b.className='jump';b.textContent=text;b.onclick=action;return b}
function options(el,arr,n){el.replaceChildren(...arr.map((s,j)=>new Option(s,j)));el.value=n}
function select(pid,tr=0,e){
 i=pid;t=tr;side=products[i].sided?e||'R':'U';
 dismiss();options($('tier'),products[i].tiers.map((r,n)=>(n+1)+' · '+label(r)),t);
 $('sideWrap').hidden=side==='U';$('side').value=side;$('status').value='';switchView('map')
}
function switchView(v){chosen.clear();page=1;view=v;$('search27').value='';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));render()}
function audit(){
 const entries=[];orders.clear();
 for(const o of [...get('pos-orders-p06',[]),get('example12',null)].filter(o=>o&&!o.draft)){
  for(const line of o.items){
   if(o.cancelled||line.cancelled||['Đã giao','Đã hủy'].includes(line.state)||line.lab&&line.state==='Sẵn sàng giao')continue;
   if(line.state==='Chờ hàng')entries.push(o.code+' · Đang chờ · '+line.name+' · '+(line.details||''));
   for(const lens of [line.od,line.os]){
    if(lens?.cell==null||!cells[lens.cell])continue;
    const id=cells[lens.cell].id;
    if(!orders.has(id))orders.set(id,[]);
    for(let n=0;n<(line.qty??1);n++)orders.get(id).push(o.code)
   }
  }
  for(const msg of o.log||[])if(msg.includes('Đối chiếu kho')||msg.includes('Giải phóng'))entries.push(o.code+' · '+msg)
 }
 for(const x of cells)if(x.qty<0)entries.push(name(x)+' · '+coord(x)+' · Âm '+(-x.qty)+' chiếc');
 $('audit27').hidden=!entries.length||!can();
 $('auditTitle').textContent='Đơn chờ và nhật ký đối chiếu POS / Lab · '+entries.length+' mục';
 $('flags27').replaceChildren(...entries.map(text=>{const li=document.createElement('li');li.textContent=text;return li}))
}
window.addEventListener('storage',e=>{
 if(!['optic-mockup:pos-orders-p06','optic-mockup:example12'].includes(e.key)&&e.key!==null)return;
 render();
 if(panel.open&&!$('detail').hidden)detail(focusCell);
 if(panel.open&&!$('check27').hidden&&mode==='out')check(pending)
});
function render(){
 audit();
 const map=view==='map';$('map').hidden=!map;$('lists').hidden=map;
 $('readonly').hidden=can();$('add').disabled=!can();$('num').textContent=cells.filter(need).length;
 $('add').hidden=!map;
 const u=cells.filter(c=>c.policy==='keep');
 metrics('stats',[['Toàn kho',total(cells,c=>c.qty)+' chiếc'],['Độ có hàng · giữ tồn',u.filter(c=>c.qty>0).length+' / '+u.length],['Dưới mức · còn hàng',u.filter(c=>state(c)==='low').length],['Hết hàng · giữ tồn',u.filter(c=>c.qty<=0).length]]);
 if(!map)return list();
 const rows=current();
 $('sku').textContent=products[i].sku+' · '+eye(rows[0])+' · Dải '+(t+1)+' · '+total(rows,x=>x.qty)+' chiếc';
 const prices=[1250000,1150000,890000,650000,650000];
 $('catalog').hidden=i!==1;
 $('catalog').href='../../01-catalog-media-editor/v6-lens-inventory/index.html?productId=PRD-02&tier='+(t+1);
 $('price').textContent=i===1?'Giá bán mẫu '+prices[t].toLocaleString('vi-VN')+' ₫/đôi ·':'Chọn một ô để xem tồn, định mức hoặc lập phiếu.';
 $('levels').textContent='Mức chung '+products[i].min+' chiếc/ô · Dải '+(i===0&&t===1?'2 chiếc/ô':'kế thừa');
 matrix('heat',products[i].tiers[t],rows,c=>{
   const b=item('square'),st=state(c),filter=$('status').value;
   b.classList.add(st);b.textContent=st==='off'?'—':c.qty;
   b.title=coord(c)+' · '+c.qty+' chiếc · '+({ok:'Đủ',out:'Hết',low:'Dưới mức',ask:'Theo yêu cầu',off:'Không bán'})[st];
   b.setAttribute('aria-label',b.title);b.disabled=!!filter&&(filter==='short'?!need(c):st!==filter);
   b.dataset.cell=c.id;b.onclick=()=>detail(c);return b
 })
}
function matrix(id,[a,b,c,d],rows,make,fill){
 const table=item('matrix'),head=table.tHead.insertRow(),by=new Map(rows.map(r=>[[r.s,r.y].join(),r]));
 function th(tr,str,fn){const h=document.createElement('th');h.scope=tr===head?'col':'row';h.append(fn?btn(str,fn):str);tr.append(h)}
 th(head,'CYL ／ SPH');
 for(let s=a;s<=b;s+=.25)th(head,fmt(s),fill&&(()=>fill(r=>r.s===s)));
 for(let y=d;y>=c;y-=.25){
   const tr=table.tBodies[0].insertRow();th(tr,fmt(y),fill&&(()=>fill(r=>r.y===y)));
   for(let s=a;s<=b;s+=.25){const r=by.get([s,y].join());tr.insertCell().append(r?make(r):'—')}
 }
 $(id).replaceChildren(table)
}
function locate(c){
 select(c.i,c.t,c.side);
 const target=$('heat').querySelector('[data-cell="'+c.id+'"]');
 target.classList.add('located');
 target.scrollIntoView({block:'center',inline:'center'})
}
const numericColumns={bands:[1,2,3,4],overview:[2,3,4,5],rx:[1,2],need:[4,5,6,7],history:[4,5,6],summary:[0,3,4,5],entry:[2,3]};
function table(id,headers,rows){
 const el=item('matrix');el.className='data-table';const head=el.tHead.insertRow();
 headers.forEach(h=>{const th=document.createElement('th');th.textContent=h;head.append(th)});
 for(const row of rows){const tr=el.tBodies[0].insertRow();row.forEach(v=>tr.insertCell().append(v))}
 for(const tr of el.rows)for(const col of numericColumns[id==='results'?view:id])tr.cells[col]?.classList.add('numeric');
 $(id).replaceChildren(rows.length?el:'Không có dữ liệu phù hợp.')
}
let page=1;
const chosen=new Set(),features=[['1.56','Chống phản quang','Hằng ngày'],['1.60','Chống trầy','Hằng ngày'],['1.67','Chống bám nước','Siêu mỏng']];
function paginate(rows,headers){
 const n=Math.max(1,Math.ceil(rows.length/10));page=Math.min(n,page);
 const start=(page-1)*10;
 table('results',headers,rows.slice(start,start+10));
 const bar=$('pages'),group=document.createElement('div');group.className='page-btns';
 bar.replaceChildren('Hiển thị '+(rows.length?start+1:0)+'–'+Math.min(rows.length,start+10)+' / '+rows.length+' bản ghi',group);
 const add=(label,p)=>{const b=btn(label,()=>{page=p;list()});b.className='page-btn'+(page===p?' active':'');b.disabled=p<1||p>n;group.append(b)};
 add('‹',page-1);for(let k=Math.max(1,page-2);k<=Math.min(n,page+2);k++)add(k,k);add('›',page+1)
}
function selection(){
 $('restock').disabled=!chosen.size;
 $('restock').textContent='Lập phiếu nhập · '+chosen.size+' ô / '+total([...chosen],id=>need(cells[id]))+' chiếc'
}
function list(){
 const rx=view==='rx',re=view==='need',hist=view==='history',q=$('search27').value.trim().toLowerCase();
 $('search27').hidden=!hist;$('priority').hidden=!re;$('specFilter').hidden=hist;
 $('heading').textContent=({overview:'Dải nào cần bổ sung trước?',need:'Kế hoạch nhập tròng',rx:'Tra tồn theo toa kính',history:'Sổ giao dịch · Tròng kính'})[view];
 $('rxForm').hidden=!rx;$('restock').hidden=!re||!can();
 $('explain').textContent=({overview:'Tỷ lệ có hàng tính riêng từng ô giữ tồn theo mã, độ và bên trong bộ lọc. Bấm dải để xem ma trận, bấm số thiếu để lập phiếu. Thông số lọc là dữ liệu mẫu.',need:'Cần nhập = mức tối thiểu + số chiếc chờ − tồn. Ưu tiên đơn chờ. Chỉ ghi sổ sau khi nhận hàng.',rx:'Tra theo số còn cấp sau giữ mềm. Hai mắt cùng độ dùng chung cần 2 chiếc. Tra cứu không giữ thêm hàng.',history:'Chọn mã phiếu để xem chi tiết và in tại Kho hàng. Chỉ gồm các phiếu đã ghi trong bản nháp.'})[view];
 const filters=['coat27','use27'].map((id,k)=>{
  const chosen=[...$(id).querySelectorAll(':checked')].map(n=>n.value);
  $(id).querySelector('summary').textContent=['Lớp phủ','Công năng'][k]+(chosen.length?' · '+chosen.length:'');
  return chosen
 });
 const attrs=[[['Chống phản quang'],['Hằng ngày']],[['Chống trầy','Chống phản quang'],['Hằng ngày','Chống UV']],[['Chống bám nước','Chống trầy'],['Siêu mỏng','Chống UV']]];
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 const overview=view==='overview';
 $('brand27').hidden=$('side27').hidden=!overview;
 const sideFits=s=>!overview||!$('side27').value||$('side27').value===s;
 const match=j=>(!overview||norm(products[j].name).includes(norm($('brand27').value.trim())))&&(!$('index27').value||features[j][0]===$('index27').value)&&filters.every((arr,k)=>arr.every(v=>attrs[j][k].includes(v))),rows=[];
 $('coverage').hidden=view!=='overview';
 if(view==='overview'){
  const filtered=$('brand27').value.trim()||$('side27').value||$('index27').value||filters.some(a=>a.length);
  $('coverage').querySelector('summary').textContent='Độ phủ danh mục · '+(filtered?'Theo bộ lọc':'Toàn cửa hàng');
  const powers=new Map();
  for(const c of cells)if(match(c.i)&&sideFits(c.side)&&c.policy!=='off'){
   const key=c.s+','+c.y;const entry=powers.get(key)||{s:c.s,qty:0};
   entry.qty+=Math.max(0,c.qty);powers.set(key,entry)
  }
  const all=[...powers.values()],have=all.filter(p=>p.qty>0).length;
  $('coverText').textContent=all.length?have+' / '+all.length+' tổ hợp có sẵn ('+Math.round(100*have/all.length)+'%) · Thiếu '+(all.length-have)+' tổ hợp trong danh mục.':'Không có tổ hợp phù hợp.';
  const bands=[['≤ −6.00',s=>s<=-6],['−5.75 … −3.00',s=>s>-6&&s<=-3],['−2.75 … 0.00',s=>s>-3&&s<=0],['> 0.00',s=>s>0]];
  table('bands',['SPH (D)','Tổ hợp','Có sẵn','Thiếu','Độ phủ'],bands.map(([name,test])=>{
   const a=all.filter(p=>test(p.s)),n=a.filter(p=>p.qty>0).length;
   return [name,a.length,n,a.length-n,a.length?Math.round(100*n/a.length)+'%':'—']
  }))
 }
 let headers;
 if(view==='overview'){
  headers=['Sản phẩm · Bên','SPH / CYL','Có hàng','Hết / Thấp','Chờ','Cần nhập'];
  const groups=[];
  products.forEach((p,j)=>p.tiers.forEach((r,k)=>{for(const e of p.sided?['R','L']:['U']){
   if(!match(j)||!sideFits(e))continue;
   const a=cells.filter(x=>x.i===j&&x.t===k&&x.side===e),u=a.filter(x=>x.policy==='keep');
   const coverage=document.createElement('div'),meter=document.createElement('meter'),stocked=u.filter(x=>x.qty>0).length;
   meter.max=u.length||1;meter.value=stocked;coverage.append(u.length?stocked+' / '+u.length:'Theo yêu cầu',meter);
   const qty=total(a,need),wait=total(a,demand);
   const jump=btn(qty+' chiếc',()=>{focusGroup={j,k,e};$('priority').value='';switchView('need')});
   groups.push({qty,wait,row:[p.name+' · '+eye(a[0]),btn(label(r),()=>select(j,k,e)),coverage,u.filter(x=>x.qty<=0).length+' / '+u.filter(x=>state(x)==='low').length,wait,qty?jump:'Đủ']})
  }}))
  groups.sort((a,b)=>b.wait-a.wait||b.qty-a.qty).forEach(g=>rows.push(g.row));
  const selected=cells.filter(c=>match(c.i)&&sideFits(c.side)&&c.policy==='keep');
  $('heading').textContent='Có sẵn '+selected.filter(c=>c.qty>0).length+' / '+selected.length+' ô giữ tồn · Cần nhập '+total(groups,g=>g.qty)+' chiếc';
 }else if(rx){
  if(rxDirty||!$('rxForm').checkValidity()){
   $('results').replaceChildren('Nhập đủ bốn thông số hợp lệ rồi bấm “Tra hai mắt” để cập nhật kết quả.');
   $('pages').replaceChildren();
   return
  }
  headers=['Sản phẩm','OD · Phải','OS · Trái','Đáp ứng'];
  products.forEach((p,j)=>{
   if(!match(j))return;
   function find(prefix){return cells.find(c=>c.i===j&&c.s===+$(prefix+'s').value&&c.y===+$(prefix+'c').value&&(!p.sided||c.side===prefix.toUpperCase())&&c.policy!=='off')}
   const r=find('r'),l=find('l'),right=r?free(r):0,left=l?free(l):0;
   const open=c=>c?btn(allocation(c),()=>locate(c)):'Ngoài danh mục';
   rows.push([p.name+' · '+features[j][1],open(r),open(l),right&&left&&(r!==l||right>=2)?'Đủ hai mắt':r===l&&right===1?'Thiếu 1 chiếc':!right&&!left?'Thiếu cả hai':!right?'Thiếu phải':'Thiếu trái'])
  })
 }else if(re){
  headers=['Chọn','Sản phẩm · Dải','SPH / CYL · Bên','Tình trạng','Tồn','Mức','Chờ','Nhập'];
  for(const id of chosen)if(!need(cells[id]))chosen.delete(id);
  const filter=$('priority').value;
  const filtered=cells.filter(c=>need(c)&&match(c.i)&&(!focusGroup||(c.i===focusGroup.j&&c.t===focusGroup.k&&c.side===focusGroup.e))&&(!filter||(filter==='wait'?demand(c):state(c)===filter))).sort((a,b)=>demand(b)-demand(a)||need(b)-need(a));
  $('heading').textContent=filtered.length+' ô · '+total(filtered,demand)+' chiếc đang chờ · Đề xuất nhập '+total(filtered,need)+' chiếc';
  if(focusGroup)$('heading').append(' ',btn('Bỏ lọc dải',()=>{focusGroup=null;page=1;list()}));
  for(const c of filtered){
   const ck=item('choose');ck.checked=chosen.has(c.id);ck.disabled=!can();ck.setAttribute('aria-label','Chọn '+name(c)+' '+coord(c));
   ck.onchange=()=>{chosen[ck.checked?'add':'delete'](c.id);selection()};
   const hit=document.createElement('label');hit.className='choose-cell';hit.append(ck);
   rows.push([hit,name(c)+' · '+(c.t+1),btn(coord(c),()=>detail(c)),demand(c)?allocation(c):c.qty>0?'Dưới mức':'Hết hàng',c.qty,c.policy==='keep'?min(c):0,demand(c),need(c)])
  }
  selection()
 }else{
  headers=['Phiếu','Loại','Sản phẩm','SPH / CYL · Bên','Trước','+/−','Sau','Lý do'];
  db.log.filter(l=>l.text.toLowerCase().includes(q)).forEach(l=>{
   const [code,...rest]=l.parts;
   rows.push([btn(code,()=>showSlip27(code)),({RETURN_IN:'Nhận hàng hoàn',OUTBOUND:'Xuất',STOCKTAKE:'Kiểm kê',ADJUSTMENT:'Điều chỉnh'})[l.type]||'Nhập',...rest])
  })
 }
 paginate(rows,headers)
}
// Keep the ledger, its filters, page and scroll mounted while reusing 03's print view.
function showSlip27(code){
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
 dialog.id='slip27';frame.title='Chi tiết và in phiếu '+code;
 frame.src='../../03-inventory-transactions/v5-tablet-slip/index.html?slip='+encodeURIComponent(code);
 dialog.append(frame);document.body.append(dialog);
 let observer;
 dialog.onclose=()=>{observer?.disconnect();dialog.remove()};
 frame.onload=()=>{
  const doc=frame.contentDocument,root=doc?.getElementById('modalRoot');
  if(!root?.querySelector('#viewBackdrop')){dialog.close();notice('Không tìm thấy phiếu '+code);return}
  const ledger=doc.getElementById('vwLedger');
  ledger.textContent='Về sổ tròng kính';ledger.onclick=()=>dialog.close();
  observer=new MutationObserver(()=>{if(!root.querySelector('#viewBackdrop'))dialog.close()});
  observer.observe(root,{childList:true});
  doc.getElementById('vwClose').focus()
 };
 dialog.showModal()
}
let focusGroup=null,rxDirty=false;
$('brand27').oninput=()=>{page=1;list()};
$('plus27').onclick=()=>{
 if(view!=='rx')switchView('rx');
 for(const [id,n] of Object.entries({rs:1.5,rc:-.5,ls:1,lc:0}))$(id).value=n;
 $('rxForm').requestSubmit();
 $('heading').scrollIntoView({block:'center'});
};
for(const id of ['side27','priority','index27','coat27','use27'])$(id).onchange=()=>{page=1;chosen.clear();list()};
const panel=$('panel'),error=(msg,el)=>{
 $('error27').textContent=msg;
 for(const x of panel.querySelectorAll('[aria-invalid]'))x.removeAttribute('aria-invalid');
 $('whyError').textContent=el===$('why')?msg:'';
 if(el){el.setAttribute('aria-invalid','true');el.focus();el.scrollIntoView({block:'nearest'})}
};
$('why').oninput=()=>error('');
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('.multi[open]'))if(!d.contains(e.target))d.open=false});
function show(id,title,context){
 for(const x of ['detail','edit27','check27'])$(x).hidden=x!==id;
 panel.classList.toggle('small27',id==='detail');$('dtitle').textContent=title;$('context27').textContent=context;error('');
 panel.classList.add('drawer');
 $('eyebrow').textContent=({'edit27':'Kho tròng kính · Phiếu mới','detail':'Chi tiết độ · SPH / CYL','check27':'Kho tròng kính · Xác nhận'})[id];
 if(!panel.open)panel.showModal();
 if(id==='check27')$('confirmBody').scrollTop=0;
 panel.scrollTop=0;$('dtitle').focus()
}
function detail(c){
 $('advice27').textContent=c.policy==='off'?'Đã ngừng kinh doanh.':allocation(c)+(need(c)?' · Cần nhập '+need(c)+' chiếc.':'');
 focusCell=c;show('detail',name(c),coord(c));
 metrics('cellStats',[['Tồn',c.qty],['Tối thiểu',c.policy==='keep'?min(c):'—'],['Chờ (chiếc)',demand(c)],['Cần nhập',need(c)]]);
 $('policy').value=c.policy;$('limit').value=c.limit??'';
 $('last').textContent=db.log.find(l=>l.id===c.id)?.text||'Chưa có giao dịch mới tại ô này.';
 for(const x of ['limit','policy','applyLevel','oneAdd'])$(x).disabled=!can()||(x.startsWith('one')&&c.policy==='off');
 $('policy').onchange=$('limit').oninput=()=>{
  const keep=$('policy').value==='keep',base=min({...c,limit:null});
  $('limit').disabled=!can()||!keep;
  $('policyHelp').textContent=keep?'Để trống dùng mức của dải hoặc sản phẩm ('+base+' chiếc). Nhập mức tối thiểu riêng cho đúng độ này. Với tồn hiện tại và '+demand(c)+' chiếc chờ, cần nhập '+Math.max(0,Number($('limit').value||base)+demand(c)-c.qty)+' chiếc.':$('policy').value==='ask'?'Chỉ nhập bù khi có đơn chờ. Không yêu cầu dự trữ tối thiểu.':'Loại độ này khỏi danh mục. Chỉ áp dụng khi hết tồn và không còn đơn chờ.'
 };$('policy').onchange()
}
$('applyLevel').onclick=()=>{
 const c=focusCell,n=$('limit');
 if(JSON.stringify(get(key,db))!==JSON.stringify(db))return error('Tải lại để nhận thay đổi từ cửa sổ khác.');
 if(!can()||($('policy').value==='keep'&&!n.validity.valid))return error('Định mức phải là số nguyên không âm.');
 if($('policy').value==='off'&&(c.qty||demand(c)))return error('Ô còn hàng hoặc đơn chờ. Không thể ngừng kinh doanh.');
 c.policy=$('policy').value;c.limit=c.policy!=='keep'||n.value===''?null:+n.value;save(key,db);render();detail(c);$('last').textContent='Đã lưu định mức.'
};
const types={IN:'add',OUT:'out',ADJ:'count'};
const names={add:'Nhập kho',out:'Xuất kho',count:'Điều chỉnh'};
const modes=[...document.querySelectorAll('[data-mode]')];
modes.forEach(b=>b.onclick=()=>{
 const next=types[b.dataset.mode];if(next===mode)return;
 const change=()=>{
  const old=$('scope').value,values=[...$('range').querySelectorAll('input')].map(x=>x.value);
  start(next,focusCell);$('scope').value=old;scope();
  $('range').querySelectorAll('input').forEach((x,k)=>x.defaultValue=x.value=values[k]);grid()
 };
 if(filled()||$('why').value||$('note').value||$('reference').value)confirmAction('Đổi loại phiếu?','Nhập lại thông tin phiếu. Tồn kho chưa thay đổi.','Đổi loại',change);else change()
});
function start(kind,cell){
 if(!can())return;mode=kind;prepared=false;draftControls(false);panel.dataset.kind=kind;
 modes.forEach(b=>{const active=types[b.dataset.mode]===kind;b.classList.toggle('active',active);b.setAttribute('aria-selected',active);b.setAttribute('role','tab')});
 $('tip27').textContent={add:'Nhập kho · Cộng số chiếc đã nhận vào tồn.',out:'Xuất kho · Trừ số chiếc xuất khỏi tồn. Phiếu thủ công không được vượt tồn.',count:'Điều chỉnh · Nhập số chiếc thực đếm sau kiểm kê, kể cả 0. Hệ thống tự tính chênh lệch.'}[mode];
 $('why').required=mode==='count';
 $('reason').replaceChildren(...(kind==='out'?['Trả nhà cung cấp','Xuất mẫu','Hỏng / hao hụt']:['Nhập hàng từ nhà cung cấp','Nhập tồn đầu kỳ','Nhận hàng hoàn']).map(x=>new Option(x,x)));
 $('source').hidden=kind==='count';$('reference').value=$('note').value='';$('reason').selectedIndex=0;
 if(cell)select(cell.i,cell.t,cell.side);
 focusCell=cell;$('scope').value=cell?'one':'tier';$('why').value='';$('whyWrap').hidden=mode!=='count';
 const context=products[i].name+' · '+eye(current()[0])+' · Dải '+(t+1)+' · '+label(products[i].tiers[t]);
 show('edit27',mode==='count'?'Điều chỉnh theo kiểm kê':mode==='out'?'Xuất tròng kính':'Nhập tròng kính',context);
 $('quantity').min=mode==='count'?0:1;$('excel').hidden=mode!=='add';scope()
}
function scope(){
 const r=products[i].tiers[t],one=$('scope').value==='one';
 $('range').replaceChildren();closeZone();
 const seed=focusCell||current()[0];
 if($('scope').value!=='tier'){
   const labels=one?['SPH','CYL']:['SPH từ','SPH đến','CYL từ','CYL đến'];
   labels.forEach((label,k)=>{
    const f=bind(clone('coord'),{label}),n=f.querySelector('input');n.required=true;
    n.value=one?[seed.s,seed.y][k]:r[k];n.defaultValue=n.value;
    n.onchange=()=>guardRange(()=>{n.defaultValue=n.value;grid()},()=>n.value=n.defaultValue);$('range').append(f)
   })
 }
 grid()
}
function grid(){
 closeZone();error('');$('effect').textContent='';
 $('entry').classList.remove('single');$('fillLabel').parentElement.hidden=true;$('guide27').hidden=true;$('excel').hidden=true;area=[];anchor=null;$('entry').replaceChildren();$('sum27').textContent='';
 const fields=[...$('range').querySelectorAll('input')],ns=fields.map(n=>+n.value);
 range=ns.length===2?[ns[0],ns[0],ns[1],ns[1]]:ns.length?ns:products[i].tiers[t];
 const [a,b,c,d]=range;
 if(fields.some(n=>!n.validity.valid)||a>b||c>d||a< -20||b>20||c< -8||d>0)return error('Kiểm tra thứ tự và bước 0,25 D. SPH từ −20 tới 20, CYL từ −8 tới 0.');
 area=stock().filter(x=>x.s>=a&&x.s<=b&&x.y>=c&&x.y<=d&&x.policy!=='off');
 if(!area.length)return error('Không có ô kinh doanh ở khoảng độ này.');
 const single=area.length===1;
 $('fillLabel').parentElement.hidden=$('guide27').hidden=single;
 $('excel').hidden=single||mode!=='add';
 if(single){
  const x=area[0],n=item('qinput'),label=document.createElement('label');
  n.className='input mono';n.dataset.id=x.id;n.min=mode==='count'?0:1;n.oninput=sum;
  label.append(coord(x)+' · '+(mode==='count'?'Số thực đếm':'Số chiếc '+(mode==='out'?'xuất':'nhập')),n);
  $('entry').classList.add('single');$('entry').append(label);sum();n.focus();return
 }
 $('guide27').textContent='Kéo quét để điền hoặc nhập lại một vùng. Chọn tiêu đề để điền cả hàng hoặc cột. Ô trống giữ nguyên tồn.';
 matrix('entry',range,area,x=>{
   const n=item('qinput');n.dataset.id=x.id;n.setAttribute('aria-label',coord(x));n.min=mode==='count'?0:1;n.placeholder=mode==='add'?'':String(x.qty);
   n.oninput=sum;
   n.onpointerdown=e=>{
    if(e.button!==0)return;
    closeZone();anchor=x;n.setPointerCapture(e.pointerId);
    let end=x;
    const inside=r=>(r.s-end.s)*(r.s-anchor.s)<=0&&(r.y-end.y)*(r.y-anchor.y)<=0;
    const paint=()=>inputs().forEach(el=>el.classList.toggle('selected',inside(cells[el.dataset.id])));
    paint();
    n.onpointermove=ev=>{
      const el=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.qinput');
      if(el&&anchor){end=cells[el.dataset.id];paint()}
    };
    n.onpointercancel=()=>{n.onpointermove=null;closeZone()};
    n.onpointerup=ev=>{
      n.onpointermove=null;if(!anchor||end===x){closeZone();return}
      selected=inputs().filter(el=>inside(cells[el.dataset.id]));
      const box=$('popFill');box.hidden=false;
      $('zoneSize').textContent=names[mode]+' · '+selected.length+' ô đã chọn';
      $('zoneQty').min=$('quantity').min;$('zoneQty').value=$('quantity').value;
      box.style.left=Math.max(6,Math.min(ev.clientX,document.documentElement.clientWidth-box.offsetWidth-8))+'px';
      box.style.top=Math.max(6,Math.min(ev.clientY+6,innerHeight-box.offsetHeight-8))+'px';
      $('zoneQty').select()
    }
   };
   n.onkeydown=e=>{
    const jump={ArrowRight:[.25,0],ArrowLeft:[-.25,0],ArrowUp:[0,.25],ArrowDown:[0,-.25]};
    if(e.key==='Enter'){e.preventDefault();const all=inputs();all[all.indexOf(n)+1]?.focus()}
    if(jump[e.key]){e.preventDefault();const [u,v]=jump[e.key];inputs().find(el=>cells[el.dataset.id].s===x.s+u&&cells[el.dataset.id].y===x.y+v)?.focus()}
   };return n
 },fill);sum()
}
const inputs=()=>[...$('entry').querySelectorAll('input')];
let selected=[];
function closeZone(){selected=[];anchor=null;$('popFill').hidden=true;inputs().forEach(n=>n.classList.remove('selected'))}
$('stopZone').onclick=closeZone;
$('applyZone').onclick=()=>{
 const q=$('zoneQty');if(!q.value||!q.checkValidity())return error('Kiểm tra số chiếc trong vùng.',q);
 selected.forEach(n=>n.value=q.value);closeZone();sum()
};
$('resetZone').onclick=()=>{selected.forEach(n=>n.value='');closeZone();sum()};
function fill(match){
 const q=$('quantity');if(!q.value||!q.validity.valid)return error('Kiểm tra số chiếc mỗi ô.');
 inputs().forEach(n=>{if(match(cells[n.dataset.id]))n.value=q.value});sum()
}
function sum(){
 const ns=inputs().filter(n=>n.value!==''&&(!prepared||+n.value>0));error('');
 const before=total(ns,n=>cells[n.dataset.id].qty),amount=total(ns,n=>+n.value);
 const after=mode==='count'?amount:before+(mode==='out'?-amount:amount);
 $('effect').textContent=ns.length?names[mode]+' · '+ns.length+' ô có số liệu · Tồn trước '+before+' → Sau phiếu '+after+' chiếc ('+(after>before?'+':'')+(after-before)+')':prepared?'Chưa có ô nhận hàng.':area.length===1?'Đang có '+area[0].qty+' chiếc. Nhập số lượng để xem tồn sau phiếu.':'Chưa có ô nào được điền.';
 $('sum27').textContent=ns.length+' ô · '+total(ns,n=>+n.value)+' chiếc '+(mode==='count'?'thực đếm':mode==='out'?'xuất':'nhập')
}
const operator=()=>({OWNER_ADMIN:'Nguyễn Văn Quản',LAB_TECHNICIAN:'Lê Thị Hạnh (Lab)'})[get('role','OWNER_ADMIN')];
function check(rows){
 const minus=total(rows,r=>Math.max(0,-r.delta)),plus=total(rows,r=>Math.max(0,r.delta));
 const conflicts=mode==='out'?rows.filter(({c,delta})=>free(c)<-delta):[];
 const ack=mode==='count'&&minus>0||conflicts.length>0;
 $('ack').checked=false;$('ack').parentElement.hidden=!ack;$('save27').disabled=ack;
 $('ackLabel').textContent=conflicts.length?'Tôi đã đối chiếu đơn chờ và đồng ý xuất vào phần giữ mềm.':'Tôi đã kiểm đếm thực tế và đồng ý giảm tồn '+minus+' chiếc';
 const type=mode==='count'?'điều chỉnh':mode==='out'?'xuất kho':'nhập kho';
 pending=rows;show('check27','Xem lại phiếu '+type,prepared?'Chỉ ghi sổ khi đã nhận hàng.':'Tròng kính · Đơn vị tính theo chiếc');
 $('eyebrow').textContent='Xác nhận trước khi ghi sổ';
 $('sumCards').replaceChildren(bind(clone('cards27'),{kind:names[mode]+' · '+(mode==='count'?$('why').value:prepared?'Nhập bổ sung':$('reason').value),ref:mode==='count'||prepared?'—':$('reference').value||'—',in:plus?'+'+plus:'',out:minus?'−'+minus:'',lastK:'Số dòng',count:String(rows.length),val:'',valCls:'',note:prepared||mode==='count'?'—':$('note').value||'—'}));
 table('summary',['#','Hàng hoá','SPH / CYL · Bên','Tồn trước','+/−','Tồn sau'],rows.map(({c,delta},k)=>[k+1,name(c),coord(c),mode==='out'?allocation(c)+(free(c)<-delta?' · Xuất vào phần giữ mềm '+(-delta-free(c)):''):c.qty,delta>0?'+'+delta:delta,c.qty+delta]));
 $('summary').querySelectorAll('tbody tr').forEach((tr,k)=>tr.cells[4].classList.add('delta',rows[k].delta>0?'pos':'neg'));
 const roleName=operator();
 $('confirmSum').textContent=rows.length+' dòng'+(roleName?' · '+roleName:'')
}
$('review27').onclick=()=>{
 closeZone();const ns=inputs();if(!ns.length)return error('Chọn độ hợp lệ.');
 if(ns.some(n=>!n.validity.valid))return error(prepared?'Nhập số nguyên từ 0 cho từng ô.':'Nhập số nguyên dương. Kiểm kê cho phép 0.');
 if(mode==='count'&&!$('why').value.trim())return error('Cần ghi lý do kiểm kê.',$('why'));
 const rows=ns.filter(n=>n.value!=='').map(n=>{const c=cells[n.dataset.id];return {c,delta:(mode==='out'?-1:1)*n.value-(mode==='count'?c.qty:0)}}).filter(r=>r.delta);
 if(mode==='out'&&rows.some(r=>r.c.qty+r.delta<0))return error('Xuất vượt tồn tại '+coord(rows.find(r=>r.c.qty+r.delta<0).c));
 if(!rows.length)return error(prepared?'Chưa có ô nhận hàng để ghi sổ.':'Chưa nhập số lượng hoặc tồn không thay đổi.');check(rows)
};
function draftControls(active){
 for(const el of [modes[0].closest('.field'),$('source'),$('scope').parentElement.parentElement,$('fillLabel').parentElement,$('guide27'),$('whyWrap')])el.hidden=active;
}
function editReceipt(){
 show('edit27','Nhập bổ sung','Kiểm tra số thực nhận theo từng ô trước khi ghi sổ.');
 $('tip27').textContent='Sửa số chiếc thực nhận. Nhập 0 nếu chưa nhận ô đó.';
 $('edit27').querySelector('.formBody').scrollTop=0;
}
$('restock').onclick=()=>{
 const rows=[...chosen].map(id=>({c:cells[id],delta:need(cells[id])}));
 if(!rows.length)return notice('Chọn ít nhất một dòng cần nhập.');
 mode='add';prepared=true;panel.dataset.kind=mode;
 draftControls(true);closeZone();$('entry').classList.remove('single');
 area=rows.map(r=>r.c);
 table('entry',['Sản phẩm','SPH / CYL · Bên','Đề xuất','Thực nhận'],rows.map(({c,delta})=>{
  const n=item('qinput');n.dataset.id=c.id;n.required=true;n.value=delta;n.oninput=sum;
  n.setAttribute('aria-label','Thực nhận '+name(c)+' '+coord(c));
  return [name(c),coord(c),delta,n]
 }));
 editReceipt();sum()
};
$('back27').onclick=()=>{if(prepared)editReceipt();else show('edit27',mode==='count'?'Điều chỉnh theo kiểm kê':mode==='out'?'Xuất tròng kính':'Nhập tròng kính',products[i].name+' · '+eye(current()[0]))};
$('save27').onclick=()=>{
 if((!$('ack').parentElement.hidden&&!$('ack').checked)||!pending.length||!panel.open||!can())return;
 if(JSON.stringify(get(key,db))!==JSON.stringify(db))return error('Tồn đã đổi ở cửa sổ khác. Tải lại trước khi ghi.');
 const now=new Date(),at=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,19).replace('T',' ');
 const type=mode==='count'?'STOCKTAKE':mode==='out'?'OUTBOUND':!prepared&&$('reason').value==='Nhận hàng hoàn'?'RETURN_IN':'INBOUND';
 const code='PK-'+String(db.log.length+1).padStart(4,'0');
 for(const {c,delta} of pending){
  const parts=[code,name(c),coord(c),c.qty,delta,c.qty+delta,reasonText()];
  c.qty+=delta;db.log.unshift({id:c.id,at,ref:prepared||mode==='count'?'':$('reference').value.trim(),type,by:operator(),parts,text:parts.join(' · ')})
 }
 chosen.clear();pending=[];save(key,db);panel.close();render();notice('Đã ghi phiếu '+code)
};
$('add').onclick=()=>start('add');$('oneAdd').onclick=()=>start('add',focusCell);
function reasonText(){
 return mode==='count'?$('why').value:prepared?'Nhập bổ sung':[$('reason').value,$('reference').value.trim(),$('note').value.trim()].filter(Boolean).join(' · ')
}
$('ack').onchange=()=>$('save27').disabled=!$('ack').checked;
const ask=$('ask27');
function confirmAction(title,message,action,yes,no=()=>{}){
 $('askTitle').textContent=title;$('message27').textContent=message;$('discard').textContent=action;
 ask.onclose=()=>ask.returnValue==='ok'?yes():no();
 ask.returnValue='';ask.showModal()
}
$('stay').onclick=()=>ask.close();$('discard').onclick=()=>ask.close('ok');
const filled=()=>inputs().some(n=>n.value!=='');
function cancel(){
 if(!$('detail').hidden||(!filled()&&!$('why').value&&!$('reference').value&&!$('note').value&&$('check27').hidden))return panel.close();
 confirmAction('Hủy phiếu đang lập?','Các dòng chưa ghi sổ sẽ bị bỏ. Tồn kho vẫn giữ nguyên.','Hủy phiếu',()=>panel.close())
}
panel.oncancel=e=>{e.preventDefault();if(!$('popFill').hidden)closeZone();else cancel()};
$('close27').onclick=$('cancelSlip').onclick=cancel;
function guardRange(yes,no){
 if(filled())confirmAction('Đổi phạm vi nhập?','Số lượng vừa điền trên bảng sẽ bị xóa.','Đổi phạm vi',yes,no);
 else yes()
}
$('scope').onchange=()=>{
 const old=['tier','one','range'][document.querySelectorAll('#range input').length/2];
 guardRange(scope,()=>$('scope').value=old)
};
$('fillAll').onclick=()=>fill(()=>true);
$('clear27').onclick=()=>{if(filled())confirmAction('Nhập lại cả bảng?','Chỉ bỏ số đã điền trên phiếu nháp. Tồn kho giữ nguyên.','Nhập lại',grid)};$('excel').onclick=()=>error('Dán từ Excel đang mô phỏng. Chưa đọc dữ liệu.');
const product=$('product'),matches=$('matches');
function searchProducts(){
 const q=product.value.trim().toLowerCase();
 matches.replaceChildren();
 products.forEach((p,j)=>{
  if((p.name+' '+p.sku).toLowerCase().includes(q)){
   matches.append(btn(p.name+' · '+p.sku,()=>{select(j);product.blur()}))
  }
 });
 if(!matches.children.length)matches.textContent='Không tìm thấy tròng phù hợp.';
 $('picker').hidden=false;$('picked').setAttribute('aria-expanded','true')
}
function dismiss(){$('picker').hidden=true;$('picked').setAttribute('aria-expanded','false');$('picked').textContent=products[i].name}
$('picked').onclick=()=>{if(!$('picker').hidden)return dismiss();product.value='';searchProducts();product.focus()};
product.oninput=searchProducts;
product.closest('.chooser').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))dismiss()};
matches.onmousedown=e=>e.preventDefault();
product.closest('.chooser').onkeydown=e=>{
 if(e.key==='Escape'){dismiss();product.blur()}
 else if(e.key==='ArrowDown'){e.preventDefault();(e.target===product?matches.firstElementChild:e.target.nextElementSibling)?.focus()}
 else if(e.key==='Enter'&&e.target===product){matches.firstElementChild?.click();product.blur()}
};
$('tier').onchange=e=>select(i,+e.target.value,side);
$('side').onchange=e=>select(i,t,e.target.value);$('status').onchange=render;
$('search27').oninput=()=>{page=1;list()};
$('rxForm').oninput=()=>{rxDirty=true;page=1;list()};
$('rxForm').onsubmit=e=>{e.preventDefault();rxDirty=false;page=1;list()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
document.addEventListener('mockup-role',e=>{e.preventDefault();panel.close();render()});
$('resetDemoBtn').onclick=()=>confirmAction('Đặt lại kho tròng mẫu?','Toàn bộ thay đổi và giao dịch tròng trên trình duyệt này sẽ bị xóa.','Đặt lại',()=>{save(key,makeCells());location.reload()});
$('pubBtn').onclick=()=>location.assign('../../20-public-storefront/v1-shared-layout/index.html');
const params=new URLSearchParams(location.search),pid=Math.max(0,products.findIndex(p=>p.sku===params.get('sku')));
select(pid,products[pid].tiers[+params.get('tier')-1]?+params.get('tier')-1:0)
if(!params.has('tier')||params.get('view')==='overview'){if(params.has('sku'))$('index27').value=features[pid][0];switchView('overview')}
})();
