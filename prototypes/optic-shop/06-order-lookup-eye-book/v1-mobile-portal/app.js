(function(){
'use strict';
const TODAY='2026-12-07';
const STAGES=[['CONFIRMED','Chờ chuẩn bị'],['PREP','Chuẩn bị phôi'],['PRE_INSPECT','Kiểm phôi'],['CUT_MOUNT','Cắt mài & lắp'],['QC','Kiểm tra QC'],['READY','Sẵn sàng giao']];
const GROUPS={ALL:'Tất cả',LAB:'Đang gia công',READY:'Sẵn sàng nhận',DONE:'Đã giao',WARR:'Bảo hành'};
const GBADGE={LAB:['b-warn','Đang gia công'],READY:['b-ok','Sẵn sàng nhận'],DONE:['b-neutral','Đã giao'],WARR:['b-info','Đang bảo hành']};
const vnd=n=>n.toLocaleString('vi-VN')+'đ';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dmy=d=>d.split('-').reverse().join('/');
const ICON={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 box:'<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
 eye:'<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 lock:'<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'};

/* ========== DỮ LIỆU MẪU ========== */
// Frames/lenses dùng lặp lại cho danh sách dài
const F=['Gọng Titan Aero 2301','Gọng Acetate Oval 118','Gọng Nhẹ Siêu Mảnh S9','Gọng Vuông Đen Classic','Gọng Nửa Viền Metro','Gọng Trẻ Em Flex K3'];
const L=['Tròng 1.60 chống ánh sáng xanh','Tròng 1.67 siêu mỏng HMC','Tròng đổi màu 1.56','Tròng 1.60 Aspheric HMC','Tròng kiểm soát cận thị học sinh'];
const mk=(id,date,group,o)=>Object.assign({id:'ORD-'+id,date,group},o);
const ORDERS_LAN=[
 mk('20261203-031','2026-12-03','LAB',{items:[[F[0],1,1850000],[L[1],2,1980000]],total:5810000,paid:2900000,stage:3,eta:'2026-12-09',store:'Minh Quang'}),
 mk('20261129-018','2026-11-29','LAB',{items:[[F[3],1,980000],[L[0],2,1280000]],total:3540000,paid:3540000,stage:1,eta:'2026-12-11'}),
 mk('20261125-044','2026-11-25','READY',{items:[[F[1],1,1250000],[L[3],2,1450000]],total:4150000,paid:1000000,readyAt:'2026-12-05',keepUntil:'2026-12-20'}),
 mk('20261120-009','2026-11-20','READY',{items:[['Kính râm Polarized P44',1,1690000]],total:1690000,paid:1690000,readyAt:'2026-12-06',keepUntil:'2026-12-21'}),
 mk('20261018-027','2026-10-18','WARR',{items:[[F[2],1,1450000],[L[2],2,1100000]],total:3650000,paid:3650000,deliveredAt:'2026-10-24',warranty:{until:'2027-10-24',ticket:{id:'BH-0412',status:'Đang sửa',issue:'Lỏng ốc bản lề phải',opened:'2026-12-01',eta:'2026-12-08'}}}),
 mk('20260922-015','2026-09-22','DONE',{items:[[F[4],1,890000],[L[3],2,1450000]],total:3790000,paid:3790000,deliveredAt:'2026-09-28',warranty:{until:'2027-09-28'}}),
 mk('20260814-036','2026-08-14','WARR',{items:[['Dịch vụ thay tròng',2,600000]],total:1200000,paid:1200000,deliveredAt:'2026-08-16',warranty:{until:'2027-02-16',ticket:{id:'BH-0377',status:'Đã hoàn tất',issue:'Tròng bị xước nhẹ',opened:'2026-11-10',eta:'2026-11-12'}}}),
 mk('20260602-008','2026-06-02','DONE',{items:[[F[1],1,1250000],[L[0],2,1280000]],total:3810000,paid:3810000,deliveredAt:'2026-06-08',warranty:{until:'2027-06-08'}}),
 mk('20260310-021','2026-03-10','DONE',{items:[['Dung dịch & khăn lau kính',2,85000],['Hộp kính cao cấp',1,120000]],total:290000,paid:290000,deliveredAt:'2026-03-10'}),
 mk('20251205-012','2025-12-05','DONE',{items:[[F[0],1,1850000],[L[1],2,1980000]],total:5810000,paid:5810000,deliveredAt:'2025-12-11',warranty:{until:'2026-12-11'}}),
 mk('20250714-033','2025-07-14','DONE',{items:[[F[3],1,980000],[L[3],2,1450000]],total:3880000,paid:3880000,deliveredAt:'2025-07-19',warranty:{until:'2026-07-19'}}),
 mk('20250120-005','2025-01-20','DONE',{items:[[F[4],1,890000],[L[0],2,1280000]],total:3450000,paid:3450000,deliveredAt:'2025-01-25'}),
 mk('20240611-019','2024-06-11','DONE',{items:[[F[2],1,1450000],[L[2],2,1100000]],total:3650000,paid:3650000,deliveredAt:'2024-06-16'}),
 mk('20231102-002','2023-11-02','DONE',{items:[[F[1],1,1250000],[L[0],2,1280000]],total:3810000,paid:3810000,deliveredAt:'2023-11-07'})
];
const ORDERS_KHOA=[
 mk('20261201-040','2026-12-01','LAB',{items:[[F[5],1,790000],[L[4],2,2150000]],total:5090000,paid:2500000,stage:2,eta:'2026-12-08'}),
 mk('20260610-014','2026-06-10','DONE',{items:[[F[5],1,790000],[L[4],2,2150000]],total:5090000,paid:5090000,deliveredAt:'2026-06-16',warranty:{until:'2027-06-16'}})
];
const rx=(date,o,src,pd,note,clinic)=>({date,od:o.slice(0,3),os:o.slice(3),src,pd,note,clinic});
const EXAMS_LAN=[
 rx('2026-11-25',['-3.50','-0.75','175','-3.25','-0.50','5'],'IN',61,'Tăng nhẹ 0.25D mắt phải. Khuyên giảm thời gian nhìn gần liên tục.'),
 rx('2026-05-30',['-3.25','-0.75','175','-3.25','-0.50','5'],'IN',61,'Ổn định. Tái khám sau 6 tháng.'),
 rx('2025-11-28',['-3.25','-0.75','175','-3.00','-0.50','5'],'IN',61,'Đổi tròng chống ánh sáng xanh.'),
 rx('2025-07-10',['-3.00','-0.50','170','-3.00','-0.50','10'],'EXT',61,'Toa mang từ bệnh viện, cửa hàng cắt kính theo toa.','BV Mắt Trung ương'),
 rx('2025-01-18',['-3.00','-0.50','170','-2.75','-0.50','10'],'IN',60,'Ổn định.'),
 rx('2024-06-08',['-2.75','-0.50','170','-2.75','-0.25','10'],'IN',60,'Tăng 0.25D hai mắt.'),
 rx('2023-10-30',['-2.50','-0.25','165','-2.50','-0.25','10'],'IN',60,'Khám lần đầu tại Minh Quang.'),
 rx('2022-04-12',['-2.25','0.00','0','-2.25','0.00','0'],'EXT',60,'Toa phòng khám mắt (khách mang tới).','PK Mắt Sài Gòn'),
 rx('2021-03-02',['-2.00','0.00','0','-2.00','0.00','0'],'EXT',59,'Toa phòng khám mắt (khách mang tới).','PK Mắt Sài Gòn')
];
const EXAMS_KHOA=[
 rx('2026-11-30',['-1.75','-0.50','180','-1.50','-0.25','175'],'IN',56,'Tăng 0.50D trong 5 tháng. Đề nghị tròng kiểm soát cận thị, tái khám 3 tháng.'),
 rx('2026-06-08',['-1.25','-0.25','180','-1.25','-0.25','175'],'IN',56,'Bắt đầu đeo tròng kiểm soát cận thị.'),
 rx('2025-12-20',['-0.75','0.00','0','-0.75','0.00','0'],'IN',55,'Khám lần đầu, cận nhẹ.')
];
const UNITS_LAN=[
 {name:F[0],lens:L[1],bought:'2026-12-03',status:'Đang gia công · dự kiến 09/12',wUntil:null,cur:true},
 {name:F[1],lens:L[3],bought:'2026-11-25',status:'Sẵn sàng nhận tại cửa hàng',wUntil:null,cur:true},
 {name:F[2],lens:L[2],bought:'2026-10-24',status:'Đang bảo hành · BH-0412',wUntil:'2027-10-24'},
 {name:F[4],lens:L[3],bought:'2026-09-28',status:'Đang sử dụng',wUntil:'2027-09-28'},
 {name:F[1],lens:L[0],bought:'2026-06-08',status:'Đang sử dụng',wUntil:'2027-06-08'}
];
const UNITS_KHOA=[
 {name:F[5],lens:L[4],bought:'2026-12-01',status:'Đang gia công · dự kiến 08/12',wUntil:null,cur:true},
 {name:F[5],lens:L[4],bought:'2026-06-16',status:'Đang sử dụng',wUntil:'2027-06-16'}
];
const CUSTOMERS={
 lan:{init:'L',name:'Nguyễn Thị Lan',phone:'0912 345 678',masked:'0912 *** 678',zalo:true,orders:ORDERS_LAN,exams:EXAMS_LAN,units:UNITS_LAN},
 khoa:{init:'K',name:'Trần Minh Khoa',phone:'0987 654 321',masked:'0987 *** 321',zalo:false,orders:ORDERS_KHOA,exams:EXAMS_KHOA,units:UNITS_KHOA},
 nam:{init:'N',name:'Lê Hoàng Nam',phone:'0903 111 222',masked:'0903 *** 222',zalo:false,orders:[],exams:[],units:[]}
};

/* ========== STATE ========== */
const q=new URLSearchParams(location.search+'&'+location.hash.slice(1));
const S={gate:CUSTOMERS[q.get('c')]||q.get('c')==='out'?q.get('c'):'lan',tab:q.get('tab')==='eyebook'?'eyebook':'orders',
 group:'ALL',search:'',due:false,sort:'new',shown:6,examSrc:'ALL',examShown:3,range:'ALL',open:null};
const cust=()=>CUSTOMERS[S.gate];
const $=id=>document.getElementById(id);
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('hidden');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.add('hidden'),2200);}

/* ========== SHELL ========== */
function renderShell(){
  const NAV=[['Sản phẩm'],['Tư vấn Ngân sách'],['Thử kính ảo'],['Đặt lịch & Hỏi mua'],['Tra cứu đơn / Lab','orders'],['Sổ Kính cá nhân'+(S.gate==='out'?'':' (Đã đăng nhập)'),'eyebook'],['Giới thiệu & Chính sách']];
  $('siteNav').innerHTML=NAV.map((n,i)=>`<button class="pub-nav-pill ${n[1]&&n[1]===S.tab?'active':''}" data-nav="${i}">${n[0]}</button>`).join('');
  document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{const t=NAV[+b.dataset.nav][1];if(t&&S.gate!=='out'){S.tab=t;render();window.scrollTo({top:0,behavior:'smooth'});}else toast('Mục này nằm ngoài phạm vi màn hình đang thiết kế');});
  const setH=()=>document.documentElement.style.setProperty('--hdr-h',(matchMedia('(max-width:640px)').matches?0:document.querySelector('.pub-header').offsetHeight)+'px');setH();addEventListener('resize',setH);
  $('topBooking').onclick=()=>toast('Mục này nằm ngoài phạm vi màn hình đang thiết kế');
  document.querySelectorAll('[data-foot]').forEach(b=>b.onclick=()=>toast('Mục này nằm ngoài phạm vi màn hình đang thiết kế'));
  const act=document.querySelector('.pub-nav-pill.active');if(act&&act.scrollIntoView)requestAnimationFrame(()=>act.scrollIntoView({inline:'center',block:'nearest'}));
  const c=S.gate==='out'?null:cust();
  $('whoBox').innerHTML=c?`<span class="who-chip"><span class="avatar">${c.init}</span><span style="min-width:0"><span class="nm">${esc(c.name)}</span><span class="ph">${c.masked}</span></span><button class="who-out" id="logoutBtn">Đăng xuất</button></span>`:'';
  if(c)$('logoutBtn').onclick=()=>{S.gate='out';$('gateSelect').value='out';render();};
}

/* ========== GATE (placeholder) ========== */
function renderGate(){
  $('main').innerHTML=`<div class="pub-container"><div class="card gate"><div class="card-body" style="text-align:center">
   <div style="color:var(--accent-primary)">${ICON.lock}</div>
   <h1 class="pub-h1" style="font-size:26px">Đăng nhập để xem Sổ kính</h1>
   <p class="muted" style="margin:6px 0 14px">Nhập số điện thoại, nhận mã OTP để xem đơn hàng và lịch sử đo mắt của bạn.</p>
   <div class="ph-note" data-testid="gate.placeholder"><strong>PLACEHOLDER — ghép sau.</strong> Màn hình thật (SĐT → OTP → xác thực) do <code>05-customer-login-otp</code> thiết kế. Ở đây chỉ giả lập “đã xác thực”.</div>
   <div class="field" style="text-align:left;margin-bottom:12px"><label for="phStub">Số điện thoại</label><input id="phStub" class="input mono" value="0912 345 678" readonly /></div>
   <button class="btn btn-primary btn-block" id="stubGo" data-testid="gate.stub.go">Giả lập: đã xác thực (Nguyễn Thị Lan)</button>
  </div></div></div></div>`;
  $('stubGo').onclick=()=>{S.gate='lan';$('gateSelect').value='lan';render();};
}

/* ========== HOME ========== */
function renderHome(){
  const c=cust();
  const act=c.orders.filter(o=>o.group==='LAB'||o.group==='READY').length;
  $('main').innerHTML=`<div class="pub-container portal">
   <div class="greet"><div><span class="badge b-teal">Cổng khách hàng</span><h1 class="pub-h1">Xin chào, ${esc(c.name)}</h1></div>
   <span class="badge ${c.zalo?'b-ok':'b-warn'}">${c.zalo?'✓ Đã liên kết Zalo OA':'Chưa liên kết Zalo OA'}</span></div>
   <div class="seg" role="tablist"><button role="tab" class="${S.tab==='orders'?'on':''}" data-tab="orders" data-testid="tab.orders">Đơn hàng <span class="cnt">${c.orders.length}</span></button>
   <button role="tab" class="${S.tab==='eyebook'?'on':''}" data-tab="eyebook" data-testid="tab.eyebook">Sổ kính <span class="cnt">${c.exams.length}</span></button></div>
   <div id="pane"></div></div>`;
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;renderHome();window.scrollTo({top:0});});
  S.tab==='orders'?renderOrders():renderEyeBook();
}

/* ========== ĐƠN HÀNG ========== */
function filtered(){
  const c=cust();let a=c.orders.slice();
  if(S.group!=='ALL')a=a.filter(o=>o.group===S.group);
  if(S.due)a=a.filter(o=>o.paid<o.total);
  const s=S.search.trim().toLowerCase();
  if(s)a=a.filter(o=>o.id.toLowerCase().includes(s)||o.items.some(i=>i[0].toLowerCase().includes(s)));
  a.sort((x,y)=>S.sort==='new'?y.date.localeCompare(x.date):x.date.localeCompare(y.date));
  return a;
}
function orderCard(o){
  const [bc,bl]=GBADGE[o.group];const title=o.items.map(i=>i[0]).slice(0,2).join(' + ');
  const owe=o.total-o.paid;
  let info='';
  if(o.group==='LAB'){const st=STAGES[o.stage];info=`<div class="prog">${STAGES.map((_,i)=>`<i class="${i<o.stage?'d':i===o.stage?'c':''}"></i>`).join('')}</div><div class="muted">Bước ${o.stage+1}/6: <strong>${st[1]}</strong> · dự kiến ${dmy(o.eta)}</div>`;}
  else if(o.group==='READY')info=`<div class="muted">Đã xong ${dmy(o.readyAt)} · giữ máy đến ${dmy(o.keepUntil)}</div>`;
  else if(o.group==='WARR'&&o.warranty.ticket)info=`<div class="muted">Phiếu ${o.warranty.ticket.id}: <strong>${o.warranty.ticket.status}</strong></div>`;
  else info=`<div class="muted">Giao ${dmy(o.deliveredAt)}${o.warranty?` · BH đến ${dmy(o.warranty.until)}`:''}</div>`;
  return `<button class="order s-${o.group}" data-oid="${o.id}" data-testid="order.card"><div class="order-top"><span class="order-id">${o.id}</span><span class="badge ${bc}">${bl}</span></div>
   <div class="order-name">${esc(title)}${o.items.length>2?` +${o.items.length-2}`:''}</div>${info}
   <div class="order-meta"><span>${dmy(o.date)}</span><span><span class="mono">${vnd(o.total)}</span>${owe>0?` · <span class="due">còn ${vnd(owe)}</span>`:''}</span></div></button>`;
}
function renderOrders(){
  const c=cust(),all=c.orders;
  if(!all.length){$('pane').innerHTML=`<div class="empty" data-testid="orders.empty">${ICON.box}<h3>Bạn chưa có đơn hàng nào</h3><p>Đơn mua kính tại Minh Quang sẽ xuất hiện ở đây kèm tiến độ gia công và thời hạn bảo hành.</p><button class="btn btn-primary" data-act="book">Đặt lịch đo mắt</button></div>`;
    $('pane').querySelector('[data-act=book]').onclick=()=>toast('Chuyển sang màn hình Đặt lịch (ngoài phạm vi)');return;}
  const cnt=g=>g==='ALL'?all.length:all.filter(o=>o.group===g).length;
  const list=filtered(),vis=list.slice(0,S.shown);
  let html=`<div class="toolbar"><div class="field"><label for="oSearch">Tìm theo mã đơn hoặc tên kính</label><div class="input-wrap">${ICON.search}<input id="oSearch" class="input" type="search" placeholder="VD: ORD-20261203 hoặc Titan" value="${esc(S.search)}" autocomplete="off" /></div></div>
   <div class="field"><label for="oSort">Sắp xếp</label><select id="oSort" class="select"><option value="new" ${S.sort==='new'?'selected':''}>Mới nhất trước</option><option value="old" ${S.sort==='old'?'selected':''}>Cũ nhất trước</option></select></div></div>
   <div class="chip-row" role="group" aria-label="Lọc theo trạng thái">${Object.keys(GROUPS).map(g=>`<label class="chip ${S.group===g?'on':''}"><input type="radio" name="grp" value="${g}" ${S.group===g?'checked':''} /> ${GROUPS[g]} <span class="n">${cnt(g)}</span></label>`).join('')}</div>
   <div class="toolbar-row2"><label class="chip ${S.due?'on':''}"><input type="checkbox" id="oDue" ${S.due?'checked':''} /> Chỉ đơn còn phải thanh toán</label><span class="muted" data-testid="orders.count">${list.length} đơn</span></div>`;
  if(!list.length){html+=`<div class="empty" data-testid="orders.noresult">${ICON.search.replace('width="16" height="16"','width="40" height="40"')}<h3>Không tìm thấy đơn phù hợp</h3><p>Thử bỏ bớt bộ lọc hoặc kiểm tra lại mã đơn.</p><button class="btn" id="oReset">Xoá bộ lọc</button></div>`;}
  else{let last='';html+='<div class="order-list">';vis.forEach(o=>{const m='Tháng '+o.date.slice(5,7)+'/'+o.date.slice(0,4);if(m!==last){html+=`<div class="month">${m}</div>`;last=m;}html+=orderCard(o);});html+='</div>';
   if(list.length>vis.length)html+=`<div class="pager"><button class="btn" id="oMore" data-testid="orders.more">Xem thêm ${Math.min(6,list.length-vis.length)} đơn</button><span class="muted">Đang hiện ${vis.length}/${list.length} đơn</span></div>`;
   else if(list.length>6)html+=`<div class="pager"><span class="muted">Đã hiện hết ${list.length} đơn</span></div>`;}
  $('pane').innerHTML=html;
  const redo=()=>{S.shown=6;renderOrders();};
  document.querySelectorAll('input[name=grp]').forEach(r=>r.onchange=()=>{S.group=r.value;redo();});
  $('oDue').onchange=e=>{S.due=e.target.checked;redo();};
  $('oSort').onchange=e=>{S.sort=e.target.value;redo();};
  $('oSearch').oninput=e=>{S.search=e.target.value;const p=e.target.selectionStart;S.shown=6;renderOrders();const n=$('oSearch');n.focus();n.setSelectionRange(p,p);};
  if($('oMore'))$('oMore').onclick=()=>{S.shown+=6;renderOrders();};
  if($('oReset'))$('oReset').onclick=()=>{S.group='ALL';S.due=false;S.search='';redo();};
  document.querySelectorAll('[data-oid]').forEach(b=>b.onclick=()=>openOrder(b.dataset.oid));
}
function openOrder(id){
  const o=cust().orders.find(x=>x.id===id);const [bc,bl]=GBADGE[o.group];const owe=o.total-o.paid;
  let prog='';
  if(o.group==='LAB')prog=`<div class="sec-t">Tiến độ gia công</div><div class="stepper">${STAGES.map((s,i)=>`<div class="step-pill ${i<o.stage?'done':i===o.stage?'current':''}">${s[1]}</div>`).join('')}</div><div class="muted">Dự kiến xong ${dmy(o.eta)}. Cửa hàng sẽ báo qua Zalo/SMS khi kính sẵn sàng.</div>`;
  if(o.group==='READY')prog=`<div class="note">Kính đã hoàn tất, mời bạn đến nhận tại cửa hàng trước <strong>${dmy(o.keepUntil)}</strong>.${owe>0?` Vui lòng thanh toán nốt <strong>${vnd(owe)}</strong> khi nhận.`:''}</div>`;
  let war='';
  if(o.warranty){war=`<div class="sec-t">Bảo hành</div><dl class="kv" style="border-top:0;padding-top:0"><dt>Hạn bảo hành</dt><dd>đến ${dmy(o.warranty.until)}</dd>${o.warranty.ticket?`<dt>Phiếu bảo hành</dt><dd class="mono">${o.warranty.ticket.id}</dd><dt>Tình trạng</dt><dd>${o.warranty.ticket.status}</dd><dt>Nội dung</dt><dd>${esc(o.warranty.ticket.issue)}</dd><dt>Dự kiến trả</dt><dd>${dmy(o.warranty.ticket.eta)}</dd>`:''}</dl>`;}
  $('sheet').innerHTML=`<div class="sheet-grab"></div><div class="sheet-head"><div><div class="mono" style="font-weight:600" id="sheetTitle">${o.id}</div><span class="badge ${bc}" style="margin-top:4px">${bl}</span></div><button class="sheet-x" id="sheetX" aria-label="Đóng">✕</button></div>
   <ul class="items">${o.items.map(i=>`<li><span>${esc(i[0])} <span class="muted">× ${i[1]}</span></span><span class="mono">${vnd(i[1]*i[2])}</span></li>`).join('')}</ul>
   <dl class="kv"><dt>Ngày đặt</dt><dd>${dmy(o.date)}</dd><dt>Tổng tiền</dt><dd class="mono">${vnd(o.total)}</dd><dt>Đã thanh toán</dt><dd class="mono">${vnd(o.paid)}</dd><dt>Còn lại</dt><dd class="mono ${owe>0?'due':''}">${vnd(owe)}</dd></dl>${prog}${war}
   <button class="btn btn-block" style="margin-top:14px" id="toEye">Xem toa kính trong Sổ kính</button>`;
  $('sheet').classList.remove('hidden');$('sheetBackdrop').classList.remove('hidden');$('sheetX').focus();
  $('sheetX').onclick=closeSheet;$('toEye').onclick=()=>{closeSheet();S.tab='eyebook';renderHome();window.scrollTo({top:0});};
}
function closeSheet(){$('sheet').classList.add('hidden');$('sheetBackdrop').classList.add('hidden');}
$('sheetBackdrop').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});

/* ========== SỔ KÍNH (giữ bố cục cũ: biểu đồ + bộ kính | lịch sử đo) ========== */
function chart(exams,W){
  const s=[...exams].sort((a,b)=>a.date.localeCompare(b.date));
  if(!s.length)return '<div class="muted" style="padding:18px;text-align:center">Chưa có dữ liệu đo mắt để vẽ biểu đồ.</div>';
  const H=190,pL=44,pR=22,pT=16,pB=32,fs=W<420?11.5:11;
  const A=v=>Math.abs(parseFloat(v)||0);const mx=Math.max(4,Math.ceil(Math.max(...s.flatMap(e=>[A(e.od[0]),A(e.os[0])]))+.5));
  const x=i=>s.length===1?W/2:pL+i/(s.length-1)*(W-pL-pR),y=v=>pT+(mx-v)/mx*(H-pT-pB);
  const step=Math.ceil(s.length/(W<420?5:8));
  const pts=k=>s.map((e,i)=>`${x(i)},${y(A(e[k][0]))}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Biểu đồ độ cận theo thời gian">
   ${[0,.25,.5,.75,1].map(t=>`<line x1="${pL}" y1="${y(mx*t)}" x2="${W-pR}" y2="${y(mx*t)}" stroke="#E5EBEB" stroke-dasharray="3 3"/><text x="${pL-6}" y="${y(mx*t)+4}" text-anchor="end" font-size="${fs}" font-family="JetBrains Mono" fill="#6B7C79">-${(mx*t).toFixed(1)}D</text>`).join('')}
   ${s.length>1?`<polyline fill="none" stroke="#0F766E" stroke-width="2.5" points="${pts('od')}"/><polyline fill="none" stroke="#2563EB" stroke-width="2.5" stroke-dasharray="5 3" points="${pts('os')}"/>`:''}
   ${s.map((e,i)=>`<circle cx="${x(i)}" cy="${y(A(e.od[0]))}" r="4.4" fill="#0F766E" stroke="#fff" stroke-width="1.5"/><circle cx="${x(i)}" cy="${y(A(e.os[0]))}" r="4.4" fill="#2563EB" stroke="#fff" stroke-width="1.5"/>${(i%step===0||i===s.length-1)?`<text x="${x(i)}" y="${H-9}" text-anchor="middle" font-size="${fs}" font-family="JetBrains Mono" fill="#4B5B58">${e.date.slice(5,7)}/${e.date.slice(2,4)}</text>`:''}`).join('')}
  </svg><div class="legend"><span><i style="background:#0F766E"></i>Mắt phải (OD)</span><span><i style="background:#2563EB"></i>Mắt trái (OS)</span></div>`;
}
function renderEyeBook(){
  const c=cust();
  if(!c.exams.length&&!c.units.length){$('pane').innerHTML=`<div class="empty" data-testid="eyebook.empty">${ICON.eye}<h3>Sổ kính của bạn còn trống</h3><p>Sau lần đo mắt đầu tiên tại Minh Quang, toa kính và biểu đồ độ cận sẽ được lưu ở đây.</p><button class="btn btn-primary" data-act="book">Đặt lịch đo mắt</button></div>`;
    $('pane').querySelector('[data-act=book]').onclick=()=>toast('Chuyển sang màn hình Đặt lịch (ngoài phạm vi)');return;}
  const W=window.innerWidth<=640?340:window.innerWidth<=1024?380:460;
  let ex=c.exams.slice();
  const cut=S.range==='ALL'?'':(S.range==='2Y'?'2024-12-07':'2025-12-07');
  const chartEx=cut?ex.filter(e=>e.date>=cut):ex;
  const exL=S.examSrc==='ALL'?ex:ex.filter(e=>e.src===S.examSrc);
  const vis=exL.slice(0,S.examShown);
  const delta=e=>{const i=ex.findIndex(x=>x.date===e.date),p=ex[i+1];if(!p)return '<span class="delta same">Lần đầu</span>';const d=Math.abs(parseFloat(e.od[0]))-Math.abs(parseFloat(p.od[0]));return d>0?`<span class="delta up">OD ▲ ${d.toFixed(2)}D</span>`:d<0?`<span class="delta down">OD ▼ ${(-d).toFixed(2)}D</span>`:'<span class="delta same">OD không đổi</span>';};
  const units=c.units.map(u=>`<div class="unit"><div class="unit-top"><strong style="line-height:1.35">${esc(u.name)}</strong><span class="badge ${u.cur?'b-teal':'b-neutral'}">${u.cur?'Đơn gần đây':'Đã giao'}</span></div>
   <div class="muted">Tròng: ${esc(u.lens)}</div><div class="muted">Mua ${dmy(u.bought)}${u.wUntil?` · BH đến ${dmy(u.wUntil)}`:''}</div><div style="font-size:12.5px;margin-top:4px;font-weight:600;color:var(--text-secondary)">${u.status}</div></div>`).join('');
  $('pane').innerHTML=`<div class="eb-grid split-2">
   <div class="stack">
    <div class="card"><div class="card-head"><h2 class="card-title">Biểu đồ tiến triển độ cận</h2>
      <div class="field" style="flex-direction:row;align-items:center;gap:8px"><label for="rngSel" class="muted">Khoảng</label><select id="rngSel" class="select select-sm" style="width:auto"><option value="ALL" ${S.range==='ALL'?'selected':''}>Tất cả</option><option value="2Y" ${S.range==='2Y'?'selected':''}>2 năm</option><option value="1Y" ${S.range==='1Y'?'selected':''}>1 năm</option></select></div></div>
     <div class="card-body">${chart(chartEx,W)}</div></div>
    <div class="card"><div class="card-head"><h2 class="card-title">Bộ kính của tôi (${c.units.length})</h2></div><div class="card-body stack" style="gap:10px">${units||'<div class="muted">Chưa có bộ kính nào.</div>'}</div></div>
   </div>
   <div class="card"><div class="card-head"><h2 class="card-title">Lịch sử đo mắt (${exL.length})</h2>
     <div class="chip-row wrap" style="padding:0"><label class="chip ${S.examSrc==='ALL'?'on':''}"><input type="radio" name="esrc" value="ALL" ${S.examSrc==='ALL'?'checked':''}/> Tất cả</label><label class="chip ${S.examSrc==='IN'?'on':''}"><input type="radio" name="esrc" value="IN" ${S.examSrc==='IN'?'checked':''}/> Tại Minh Quang</label><label class="chip ${S.examSrc==='EXT'?'on':''}"><input type="radio" name="esrc" value="EXT" ${S.examSrc==='EXT'?'checked':''}/> Toa ngoài</label></div></div>
    <div class="card-body stack" style="gap:12px">${vis.map(e=>`<div class="exam" data-testid="exam.card"><div class="exam-top"><strong class="mono">${dmy(e.date)}</strong>${delta(e)}<span class="badge b-neutral">${e.src==='IN'?'Minh Quang':esc(e.clinic)}</span></div>
     <table class="rx-table"><thead><tr><th>Mắt</th><th>SPH</th><th>CYL</th><th>AXIS</th><th>PD</th></tr></thead><tbody><tr><td><strong>OD</strong></td><td>${e.od[0]}</td><td>${e.od[1]}</td><td>${e.od[2]}°</td><td rowspan="2">${e.pd}mm</td></tr><tr><td><strong>OS</strong></td><td>${e.os[0]}</td><td>${e.os[1]}</td><td>${e.os[2]}°</td></tr></tbody></table>
     <div class="muted" style="margin-top:8px">${esc(e.note)}</div></div>`).join('')||'<div class="muted">Chưa có lần đo nào.</div>'}
     ${exL.length>vis.length?`<button class="btn btn-block" id="exMore" data-testid="exam.more">Xem thêm ${Math.min(3,exL.length-vis.length)} lần đo (còn ${exL.length-vis.length})</button>`:''}</div></div>
  </div>
  <div class="disclaimer" data-testid="eyebook.br15">Kết quả đo khúc xạ phục vụ lắp kính, không thay thế chẩn đoán bệnh lý nhãn khoa. Chỉ hiển thị các toa đã được kỹ thuật viên ký.</div>`;
  document.querySelectorAll('input[name=esrc]').forEach(r=>r.onchange=()=>{S.examSrc=r.value;S.examShown=3;renderEyeBook();});
  $('rngSel').onchange=e=>{S.range=e.target.value;renderEyeBook();};
  if($('exMore'))$('exMore').onclick=()=>{S.examShown+=3;renderEyeBook();};
}

function render(){renderShell();S.gate==='out'?renderGate():renderHome();}
$('gateSelect').value=S.gate;
$('gateSelect').onchange=e=>{S.gate=e.target.value;Object.assign(S,{group:'ALL',search:'',due:false,shown:6,examSrc:'ALL',examShown:3,range:'ALL'});render();};
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(S.gate!=='out'&&S.tab==='eyebook')renderEyeBook();},150);});
render();
})();
