(function(){
'use strict';
/* Màn 06 — tra cứu đơn và Sổ Kính. Cấu trúc ở index.html (khung + <template>); dữ liệu mẫu ở data.js.
 * app.js chỉ giữ trạng thái, nhân bản template, điền dữ liệu và gắn sự kiện. */
const TODAY='2026-12-07';
const {clone,bind}=Mockup;
const vnd=n=>n.toLocaleString('vi-VN')+'đ';
const dmy=d=>d.split('-').reverse().join('/');
const pick=(root,attr,value)=>root.querySelectorAll('['+attr+']').forEach(el=>{if(el.getAttribute(attr)!==value)el.remove();});
const drop=(root,sel)=>root.querySelectorAll(sel).forEach(el=>el.remove());

/* ========== STATE ========== */
const q=new URLSearchParams(location.search+'&'+location.hash.slice(1));
const S={gate:CUSTOMERS[q.get('c')]||q.get('c')==='out'?q.get('c'):'lan',tab:q.get('tab')==='eyebook'?'eyebook':'orders',
 group:'ALL',search:'',due:false,sort:'new',shown:6,examSrc:'ALL',examShown:3,range:'ALL',open:null};
const cust=()=>CUSTOMERS[S.gate];
const $=id=>document.getElementById(id);
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('hidden');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.add('hidden'),2200);}

/* ========== SHELL (header, menu, footer dùng chung trong ../00-layout; gắn khi part header nạp xong) ========== */
let headerReady=false;
document.addEventListener('mockup-part',({detail:{part}})=>{
  if(part!=='header')return;
  headerReady=true;
  $('logoutBtn').onclick=()=>{S.gate='out';$('gateSelect').value='out';render();};
  renderShell();
});
function renderShell(){
  if(!headerReady)return;
  const c=S.gate==='out'?null:cust();
  $('loginBtn').hidden=!!c; $('whoChip').hidden=!c;
  if(c)bind($('whoChip'),{init:c.init,name:c.name,masked:c.masked});
}

/* ========== GATE (placeholder) ========== */
function renderGate(){
  const v=clone('tpl-gate'); pick(v,'data-tab',S.tab);
  $('main').replaceChildren(v);
  $('stubGo').onclick=()=>{S.gate='lan';$('gateSelect').value='lan';render();};
}

/* ========== HOME ========== */
function renderHome(){
  const c=cust(),v=clone('tpl-home');
  pick(v,'data-tab',S.tab); pick(v,'data-zalo',c.zalo?'yes':'no'); bind(v,{name:c.name});
  $('main').replaceChildren(v);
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
  const [bc,bl]=GBADGE[o.group],owe=o.total-o.paid,b=clone('tpl-order').firstElementChild;
  b.classList.add('s-'+o.group); b.dataset.oid=o.id;
  b.querySelector('.badge').classList.add(bc);
  const info=o.group==='LAB'?'LAB':o.group==='READY'?'READY':(o.group==='WARR'&&o.warranty.ticket)?'WARR':'DONE';
  pick(b,'data-info',info);
  if(info==='LAB'){const st=STAGES[o.stage];b.querySelectorAll('.prog i').forEach((el,i)=>el.className=i<o.stage?'d':i===o.stage?'c':'');bind(b,{step:o.stage+1,stage:st[1],eta:dmy(o.eta)});}
  if(info==='READY')bind(b,{readyAt:dmy(o.readyAt),keepUntil:dmy(o.keepUntil)});
  if(info==='WARR')bind(b,{ticketId:o.warranty.ticket.id,ticketStatus:o.warranty.ticket.status});
  if(info==='DONE'){bind(b,{deliveredAt:dmy(o.deliveredAt),wUntil:o.warranty?dmy(o.warranty.until):''});if(!o.warranty)drop(b,'[data-el=wUntil]');}
  const title=o.items.map(i=>i[0]).slice(0,2).join(' + ')+(o.items.length>2?` +${o.items.length-2}`:'');
  bind(b,{id:o.id,badge:bl,title,date:dmy(o.date),total:vnd(o.total),owe:vnd(owe)});
  if(!(owe>0))drop(b,'[data-el=owe]');
  return b;
}
function renderOrders(){
  const c=cust(),all=c.orders,pane=$('pane');
  if(!all.length){pane.replaceChildren(clone('tpl-orders-empty'));
    pane.querySelector('[data-act=book]').onclick=()=>toast('Chuyển sang màn hình Đặt lịch (ngoài phạm vi)');return;}
  const cnt=g=>g==='ALL'?all.length:all.filter(o=>o.group===g).length;
  const list=filtered(),vis=list.slice(0,S.shown),v=clone('tpl-orders');
  v.querySelector('#oSearch').setAttribute('value',S.search);
  v.querySelector('#oSort').value=S.sort; v.querySelector(`#oSort option[value=${S.sort}]`).setAttribute('selected','');
  v.querySelectorAll('input[name=grp]').forEach(r=>{const on=r.value===S.group;r.checked=on;if(on)r.setAttribute('checked','');r.parentElement.classList.toggle('on',on);});
  v.querySelectorAll('[data-count]').forEach(n=>n.textContent=cnt(n.dataset.count));
  const due=v.querySelector('#oDue');due.checked=S.due;if(S.due)due.setAttribute('checked','');due.parentElement.classList.toggle('on',S.due);
  bind(v,{count:list.length});
  if(!list.length){drop(v,'.order-list,[data-pager]');}
  else{
    drop(v,'[data-testid="orders.noresult"]');
    const box=v.querySelector('.order-list');let last='';
    vis.forEach(o=>{const m='Tháng '+o.date.slice(5,7)+'/'+o.date.slice(0,4);if(m!==last){box.append(bind(clone('tpl-month'),{month:m}));last=m;}box.append(orderCard(o));});
    if(list.length>vis.length){drop(v,'[data-pager=all]');bind(v,{more:Math.min(6,list.length-vis.length),shown:vis.length,total:list.length});}
    else if(list.length>6){drop(v,'[data-pager=more]');bind(v,{total:list.length});}
    else drop(v,'[data-pager]');
  }
  pane.replaceChildren(v);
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
  const o=cust().orders.find(x=>x.id===id),[bc,bl]=GBADGE[o.group],owe=o.total-o.paid,v=clone('tpl-sheet');
  v.querySelector('.sheet-head .badge').classList.add(bc);
  const ul=v.querySelector('ul.items');
  o.items.forEach(i=>ul.append(bind(clone('tpl-sheet-item'),{name:i[0],qty:i[1],amount:vnd(i[1]*i[2])})));
  if(owe>0)v.querySelector('[data-el=oweDd]').classList.add('due');
  pick(v,'data-prog',o.group==='LAB'||o.group==='READY'?o.group:'-');
  if(o.group==='LAB')v.querySelectorAll('.step-pill').forEach((p,i)=>{p.textContent=STAGES[i][1];if(i<o.stage)p.classList.add('done');else if(i===o.stage)p.classList.add('current');});
  if(!(o.group==='READY'&&owe>0))drop(v,'[data-el=readyOwe]');
  if(!o.warranty)drop(v,'[data-el=war]');else if(!o.warranty.ticket)drop(v,'[data-ticket]');
  const t=o.warranty&&o.warranty.ticket;
  bind(v,{id:o.id,badge:bl,date:dmy(o.date),total:vnd(o.total),paid:vnd(o.paid),owe:vnd(owe),eta:o.eta?dmy(o.eta):'',keepUntil:o.keepUntil?dmy(o.keepUntil):'',
    wUntil:o.warranty?dmy(o.warranty.until):'',ticketId:t?t.id:'',ticketStatus:t?t.status:'',ticketIssue:t?t.issue:'',ticketEta:t?dmy(t.eta):''});
  $('sheet').replaceChildren(v);
  $('sheet').classList.remove('hidden');$('sheetBackdrop').classList.remove('hidden');$('sheetX').focus();
  $('sheetX').onclick=closeSheet;$('toEye').onclick=()=>{closeSheet();S.tab='eyebook';render();window.scrollTo({top:0});};
}
function closeSheet(){$('sheet').classList.add('hidden');$('sheetBackdrop').classList.add('hidden');}
$('sheetBackdrop').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});

/* ========== SỔ KÍNH (giữ bố cục cũ: biểu đồ + bộ kính | lịch sử đo) ========== */
// Biểu đồ độ cận: nét mẫu lấy từ <template id="tpl-eye-chart-marks">, toạ độ tính theo số liệu và bề rộng màn hình.
const MARKS=clone('tpl-eye-chart-marks').firstElementChild;
function mark(m,attrs,text){
  const el=MARKS.querySelector(`[data-m="${m}"]`).cloneNode(true);el.removeAttribute('data-m');
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(text!=null)el.textContent=text;
  return el;
}
function chart(exams,W){
  const s=[...exams].sort((a,b)=>a.date.localeCompare(b.date));
  if(!s.length)return clone('tpl-chart-empty');
  const H=190,pL=44,pR=22,pT=16,pB=32,fs=W<420?11.5:11;
  const A=v=>Math.abs(parseFloat(v)||0);const mx=Math.max(4,Math.ceil(Math.max(...s.flatMap(e=>[A(e.od[0]),A(e.os[0])]))+.5));
  const x=i=>s.length===1?W/2:pL+i/(s.length-1)*(W-pL-pR),y=v=>pT+(mx-v)/mx*(H-pT-pB);
  const step=Math.ceil(s.length/(W<420?5:8));
  const pts=k=>s.map((e,i)=>`${x(i)},${y(A(e[k][0]))}`).join(' ');
  const f=clone('tpl-eye-chart'),svg=f.querySelector('svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  [0,.25,.5,.75,1].forEach(t=>svg.append(mark('grid',{x1:pL,y1:y(mx*t),x2:W-pR,y2:y(mx*t)}),mark('ylab',{x:pL-6,y:y(mx*t)+4,'font-size':fs},`-${(mx*t).toFixed(1)}D`)));
  if(s.length>1)svg.append(mark('od-line',{points:pts('od')}),mark('os-line',{points:pts('os')}));
  s.forEach((e,i)=>{
    svg.append(mark('od-dot',{cx:x(i),cy:y(A(e.od[0]))}),mark('os-dot',{cx:x(i),cy:y(A(e.os[0]))}));
    if(i%step===0||i===s.length-1)svg.append(mark('xlab',{x:x(i),y:H-9,'font-size':fs},`${e.date.slice(5,7)}/${e.date.slice(2,4)}`));
  });
  return f;
}
function renderEyeBook(){
  const c=cust(),pane=$('pane');
  if(!c.exams.length&&!c.units.length){pane.replaceChildren(clone('tpl-eyebook-empty'));
    pane.querySelector('[data-act=book]').onclick=()=>toast('Chuyển sang màn hình Đặt lịch (ngoài phạm vi)');return;}
  const W=window.innerWidth<=640?340:window.innerWidth<=1024?380:460;
  let ex=c.exams.slice();
  const cut=S.range==='ALL'?'':(S.range==='2Y'?'2024-12-07':'2025-12-07');
  const chartEx=cut?ex.filter(e=>e.date>=cut):ex;
  const exL=S.examSrc==='ALL'?ex:ex.filter(e=>e.src===S.examSrc);
  const vis=exL.slice(0,S.examShown);
  const delta=e=>{const i=ex.findIndex(x=>x.date===e.date),p=ex[i+1];if(!p)return ['same','Lần đầu'];const d=Math.abs(parseFloat(e.od[0]))-Math.abs(parseFloat(p.od[0]));return d>0?['up',`OD ▲ ${d.toFixed(2)}D`]:d<0?['down',`OD ▼ ${(-d).toFixed(2)}D`]:['same','OD không đổi'];};
  const v=clone('tpl-eyebook');
  const rng=v.querySelector('#rngSel');rng.value=S.range;rng.querySelector(`option[value="${S.range}"]`).setAttribute('selected','');
  v.querySelector('[data-el=chart]').replaceChildren(chart(chartEx,W));
  const units=v.querySelector('[data-el=units]');
  c.units.forEach(u=>{const n=bind(clone('tpl-unit'),{name:u.name,badge:u.cur?'Đơn gần đây':'Đã giao',lens:u.lens,bought:dmy(u.bought),wUntil:u.wUntil?dmy(u.wUntil):'',status:u.status});
    n.querySelector('.unit-top .badge').classList.add(u.cur?'b-teal':'b-neutral');if(!u.wUntil)drop(n,'[data-el=wUntil]');units.append(n);});
  if(!c.units.length)units.append(bind(clone('tpl-muted'),{text:'Chưa có bộ kính nào.'}));
  v.querySelectorAll('input[name=esrc]').forEach(r=>{const on=r.value===S.examSrc;r.checked=on;if(on)r.setAttribute('checked','');r.parentElement.classList.toggle('on',on);});
  bind(v,{unitCount:c.units.length,examCount:exL.length});
  const list=v.querySelector('[data-el=exams]'),more=list.querySelector('#exMore');
  vis.forEach(e=>{const [dc,dt]=delta(e),n=bind(clone('tpl-exam'),{date:dmy(e.date),delta:dt,source:e.src==='IN'?'Minh Quang':e.clinic,odSph:e.od[0],odCyl:e.od[1],odAx:e.od[2]+'°',osSph:e.os[0],osCyl:e.os[1],osAx:e.os[2]+'°',pd:e.pd+'mm',note:e.note});
    n.querySelector('.delta').classList.add(dc);list.insertBefore(n,more.previousSibling);});
  if(!vis.length)list.insertBefore(bind(clone('tpl-muted'),{text:'Chưa có lần đo nào.'}),more.previousSibling);
  if(exL.length>vis.length)bind(more,{more:Math.min(3,exL.length-vis.length),left:exL.length-vis.length});else{more.previousSibling.remove();more.remove();}
  pane.replaceChildren(v);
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
