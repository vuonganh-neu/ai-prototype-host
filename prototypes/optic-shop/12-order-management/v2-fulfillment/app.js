const {one,all,text,money,panel,get,save,listFilters,notice}=Mockup;
const labels={CONFIRMED:'Đã xác nhận',BACKORDER:'Chờ nhập hàng',COMPLETED:'Hoàn tất'};
const orders=get('orders-p06',sample.orders);
function orderTrigger(row,open){
  const cell=row.cells[0],button=document.createElement('button');
  button.type='button';button.className='order-code';
  button.append(...cell.childNodes);cell.append(button);
  row.onclick=()=>{button.focus();open()};
}
function showOrder(row,order,index){
  const {layer,close}=panel('order-'+index);
  const values=all('.kv-v',layer);
  function refresh(){
    const paid=order.payments.reduce((sum,p)=>sum+(p.paymentType==='REFUND'?-1:1)*p.amountVnd,0);
    row.cells[4].textContent=money(paid);row.cells[5].textContent=money(order.totalVnd-paid);
    row.cells[6].textContent=row.dataset.group=labels[order.status]||order.status;
    values[1].textContent=row.dataset.group;values[3].textContent=money(paid)+' / '+money(order.totalVnd-paid);
    save('orders-p06',orders);return order.totalVnd-paid;
  }
  const due=refresh();
  const pay=one('[data-testid=payment-submit-btn]',layer);
  if(pay){
    const scope=pay.parentElement, sels=all('select',scope),amount=one('input[type=number]',scope);
    amount.value=Math.max(0,due);
    const history=one('.payment-history',layer);
    const optionLabel=(select,value)=>Array.from(select.options).find(opt=>opt.value===value)?.text || value;
    for(const p of order.payments){
      const line=document.createElement('div'),info=document.createElement('div');
      const type=document.createElement('strong'),sum=document.createElement('strong'),detail=document.createElement('div');
      type.textContent=p.paymentType==='REFUND'?'Hoàn tiền':optionLabel(sels[0],p.paymentType);
      detail.className='muted-xs';
      detail.textContent=[p.paidAt||'Chưa ghi thời điểm',p.verifiedBy&&'Xác nhận: '+p.verifiedBy,p.reason&&'Lý do: '+p.reason].filter(Boolean).join(' · ');
      info.append(type,' · '+optionLabel(sels[1],p.method),detail);
      sum.className='mono';sum.textContent=money(p.amountVnd);
      line.append(info,sum);history.append(line);
    }
    const reason=one('[data-testid=payment-reason-input]',scope);
    const update=()=>{
      reason.required=sels[0].value==='REFUND';
      reason.parentElement.hidden=!reason.required;
    };
    sels[0].onchange=update;update();
    pay.onclick=()=>{
      if (+amount.value<=0 || (reason.required&&!reason.value.trim())) return notice('Kiểm tra số tiền và lý do giao dịch.');
      if(reason.required&&(get('role','OWNER_ADMIN')!=='OWNER_ADMIN'||+amount.value>order.totalVnd-refresh()))return notice('Cần quyền chủ và không vượt số đã thu.');
      order.payments.push({paymentType:sels[0].value,method:sels[1].value,amountVnd:Number(amount.value),
        paidAt:new Date().toLocaleString('vi-VN'),...(reason.required?{reason:reason.value.trim()}:{})});
      refresh();close();notice('Đã ghi nhận giao dịch.');
    };
  }
  for (const [id,status] of [['complete-order-btn','COMPLETED'],['allocate-stock-btn','CONFIRMED']]){
    const b=one('[data-testid="'+id+'"]',layer);
    if(b)b.onclick=()=>{if(status==='COMPLETED'&&refresh()>0)return notice('Đơn còn công nợ.');order.status=status;refresh();close();};
  }
}
all('main tbody tr').forEach((row,i)=>{
  const o=orders[i],paid=o.payments.reduce((s,p)=>s+(p.paymentType==='REFUND'?-1:1)*p.amountVnd,0);
  row.dataset.group=labels[o.status]||o.status;row.cells[4].textContent=money(paid);row.cells[5].textContent=money(o.totalVnd-paid);row.cells[6].textContent=row.dataset.group;
  orderTrigger(row,()=>showOrder(row,o,i));
});
const id12=id=>document.getElementById(id),popup=id12('workOrder');
const demo={code:'ORD-P06-012',customer:'Nguyễn Minh Anh',paid:900000,total:3000000,discount:0,items:[
 {pair:true,lab:true,qty:1,frame:0,name:'Acetate · Đen 52',details:'RX-014 · OD −2.50 / −0.75 · OS −3.00 / −1.00',price:1600000,state:'Sẵn sàng giao'},
 {pair:true,lab:true,qty:1,frame:1,name:'Acetate · Nâu 52',price:1300000,details:'RX-088 · OD −2.00 / 0 · OS −2.25 / 0',state:'Chờ hàng'},
 {name:'Phụ kiện',price:100000,qty:1,state:'Sẵn sàng giao'}]};
function step12(key){
 for(const b of all('[data-step]',id12('steps12'))){
  const active=b.dataset.step===key;b.classList.toggle('active',active);id12(b.dataset.step).hidden=!active
 }
 one('.drawer-body',popup).scrollTop=0;id12('alert12').textContent=''
}
for(const b of all('[data-step]',id12('steps12')))b.onclick=()=>step12(b.dataset.step);
id12('payJump').onclick=()=>step12('money');
window.addEventListener('afterprint',()=>document.body.classList.remove('printing12'));
const dueFree=o=>o.total===o.paid;
const group=o=>o.cancelled?'Đã hủy':o.draft?'Nháp':o.items.every(l=>l.cancelled||l.state==='Đã giao')&&dueFree(o)?'Hoàn tất':o.items.some(l=>!l.cancelled&&l.state==='Chờ hàng')?'Chờ nhập hàng':'Đã xác nhận';
const queue=get('pos-orders-p06',[]).reverse();queue.push(get('example12',demo));
for(const o of queue){
 const row=one('main tbody').insertRow(0);
 const initialPaid=o.paid;
 const due=()=>o.cancelled?0:o.total-o.paid;
 const minimum=amount=>o.items.some(l=>!l.cancelled&&(l.lab||l.od?.product>=3||l.os?.product>=3))?Math.ceil(amount*.3):0;
 function paint(){
  row.dataset.group=group(o);
  [o.code,'Hôm nay',o.customer,money(o.total),money(o.paid),money(due()),group(o)].forEach((v,i)=>{const td=row.cells[i]||row.insertCell();if(i||!td.firstChild)td.textContent=v;if(i>=3&&i<=5)td.className='num mono'});
  Mockup.filterRows();if(popup.open)count12()
 }
 function record(message){
   (o.log??=['Tạo đơn · Đã thu '+money(initialPaid)]).unshift(new Date().toLocaleString('vi-VN')+' · '+message);
   if(o.code===demo.code)save('example12',o);
   else save('pos-orders-p06',get('pos-orders-p06',[]).map(x=>x.code===o.code?o:x));
   paint();open()
 }
 function open(){
  const warn=m=>id12('alert12').textContent=m;
  warn('');id12('code12').textContent=o.code+' · '+group(o);id12('who12').textContent=o.customer;
  id12('balance12').textContent='Tổng '+money(o.total)+' · Đã thu '+money(o.paid)+' · '+(due()<0?'Dư ':'Còn ')+money(Math.abs(due()))+' · Cọc tối thiểu '+money(minimum(o.total));
  id12('swap12').hidden=true;
  if(!popup.open)step12(o.draft?'money':'units');
  const locked=o.cancelled||o.draft;
  id12('payTitle').textContent=o.draft?'Nhận cọc để xác nhận đơn':'Thanh toán';
  id12('payment12').hidden=!!o.cancelled;
  id12('flow12').textContent=o.cancelled?'Đã hủy · Không cấp hàng hoặc gửi Lab.':o.draft?'Chưa giữ kho · Chưa tạo việc cho Lab. Kiểm tra lại hàng khi nhận cọc.':'Giữ hàng để nhắc tư vấn, vẫn cho phép bán. Mỗi bộ cần gia công đã có việc Lab. Thiếu vật tư cần ghi nhận để kho đối chiếu.';
  id12('print12').disabled=!!locked;
  id12('invoice12').textContent=locked?'':'Hóa đơn điện tử · Chưa phát hành';
  const paper=id12('paper12');
  one('#paperCode',paper).textContent=o.code;
  one('#paperDate',paper).textContent=new Date().toLocaleDateString('vi-VN');
  one('#paperHead',paper).textContent=o.customer;
  one('#paperState',paper).textContent=due()>0?'Chưa thu đủ':due()<0?'Có tiền dư cần đối chiếu':'Đã thu đủ';
  const rows=one('#paperRows',paper),summary=one('#paperSum',paper);
  rows.replaceChildren();summary.replaceChildren();
  let gross=0;
  o.items.filter(l=>!l.cancelled).forEach((l,k)=>{
   const row=rows.insertRow();gross+=l.qty*l.price;
   [k+1,l.name,l.qty,money(l.price),money(l.qty*l.price)].forEach((v,i)=>{
    const cell=row.insertCell();cell.textContent=v;if(i>=2)cell.className='num';
    if(i===1&&l.details){const note=document.createElement('small');note.textContent=l.details;cell.append(note)}
   })
  });
  for(const [label,amount] of [['Cộng tiền hàng',gross],['Giảm giá ('+(o.discount||0)+'%)',gross-o.total],['Tổng thanh toán',o.total],['Đã thu',o.paid],[due()<0?'Tiền dư cần đối chiếu':'Còn phải thu',Math.abs(due())]]){
   const row=summary.insertRow(),title=row.insertCell(),value=row.insertCell();title.colSpan=4;title.textContent=label;value.textContent=money(amount);title.className=value.className='num'
  }
  const preview=id12('previewBill');preview.replaceChildren();
  if(locked)preview.textContent='Chỉ in đơn đã xác nhận.';
  else for(const child of paper.children){const node=child.cloneNode(true);node.removeAttribute('id');all('[id]',node).forEach(el=>el.removeAttribute('id'));preview.append(node)}
  id12('print12').onclick=()=>{if(locked)return;document.body.classList.add('printing12');window.print()};
  id12('void12').hidden=!!o.cancelled||(!o.draft&&o.items.some(l=>!l.cancelled&&(l.state==='Đã giao'||l.lab&&l.state==='Sẵn sàng giao')));
  id12('void12').onclick=()=>{
   if(!o.draft&&o.items.some(l=>l.state==='Đã giao'||l.lab&&l.state==='Sẵn sàng giao'))return warn('Có hàng đã giao hoặc lắp. Hãy lập yêu cầu đổi trả từng dòng.');
   if(o.paid)return warn('Cần xử lý khoản đã thu trước khi hủy.');
   if(confirm('Hủy đơn và giải phóng các dòng đang giữ trong mô phỏng?')){o.cancelled=true;record('Hủy đơn · Dừng cấp hàng')}
  };
  id12('lines12').replaceChildren(...o.items.map((l,index)=>{
    const state=o.cancelled||l.cancelled?'Đã hủy':o.draft?'Chưa xác nhận':l.state==='Bán lẻ'?'Sẵn sàng giao':l.state||'Sẵn sàng giao',waiting=state==='Chờ hàng',ready=state==='Sẵn sàng giao',done=state==='Đã giao';
    const f=Mockup.bind(Mockup.clone('unit12'),{name:(l.pair?'Bộ '+(index+1)+' · ':'')+l.name,amount:money(l.cancelled?0:l.price*l.qty),description:(l.details||'Số lượng '+l.qty)+(l.request?' · Có yêu cầu chờ duyệt':''),state:state+(locked||l.cancelled?'':l.lab&&(ready||done)?' · Đã lắp':waiting?(l.lab?' · Đã tạo việc Lab · Thiếu vật tư':' · Chưa cấp đủ'):l.lab?' · Lab':' · Hàng rời')});
    const swap=one('[data-swap]',f),next=one('[data-next]',f);swap.hidden=!!locked||!!l.cancelled;swap.textContent='Đổi / trả';next.hidden=!!locked||done||!!l.cancelled;
    const drop=one('[data-drop]',f);drop.hidden=!waiting||!l.pair;
    drop.onclick=()=>{
     if(!confirm('Hủy riêng bộ đang chờ? Giải phóng vật tư giữ mềm, giữ nguyên số tiền đã thu để đối chiếu.'))return;
     l.cancelled=true;l.state='Đã hủy';l.request=null;
     o.total=Math.round(o.items.filter(x=>!x.cancelled).reduce((a,x)=>a+x.price*x.qty,0)*(1-(o.discount||0)/100));
     record('Hủy bộ · '+l.name+' · Giải phóng giữ hàng và dừng việc Lab · '+(due()<0?'Dư ':'Còn thu ')+money(Math.abs(due())));
     step12('money')
    };
    next.textContent=waiting?(l.lab?'Lab nhận việc':'Cấp hàng'):ready?'Bàn giao':'Mô phỏng đạt QC';
    next.onclick=()=>{
     if(ready&&due()>0)return warn('Mẫu yêu cầu thu đủ trước khi giao. Chưa chốt chính sách giao từng phần.');
     if(waiting){
       const note=prompt('Có vật tư chưa cập nhật. Ghi lý do để chủ và kho đối chiếu, hoặc Hủy để tiếp tục chờ.','');
       if(!note?.trim())return;
       l.exception=note.trim();l.state=l.lab?'Chờ gia công':'Sẵn sàng giao';
       return record('Đối chiếu kho · '+get('role','OWNER_ADMIN')+' · '+l.name+' · '+l.exception+' · '+(l.details||''))
     }
     if(ready)l.deliveredAt=new Date().toISOString();
     l.state=ready?'Đã giao':waiting&&l.lab?'Chờ gia công':'Sẵn sàng giao';record(l.name+' · '+l.state)
    };
    swap.onclick=()=>{
     const target=id12('replacement'),box=id12('swap12');box.hidden=false;
     const choices=[['Acetate · Đen 52',900000,0],['Titanium · Xám 50',1400000,2]];
     const fitted=l.lab&&(ready||done),hasFrame=[0,1,2].includes(l.frame)||l.frame>=5,kind=id12('request12'),why=id12('why12'),reuse=id12('reuse12');
     const loss=id12('loss12'),rate=id12('rate12');
     loss.checked=false;rate.value=15;rate.disabled=true;
     const days=l.deliveredAt?Math.floor((Date.now()-Date.parse(l.deliveredAt))/86400000):null;
     id12('window12').textContent=!done?'Chưa giao · Chưa tính hạn đổi trả.':days==null?'Thiếu thời điểm giao trên đơn mẫu cũ. Cần đối chiếu.':'Đã giao '+days+' ngày · '+(days>=3?'Ngoài mốc 3 ngày, cần chủ xem xét.':'Trong mốc 3 ngày.');
     const amounts=['lens12','labor12','support12'].map(id12);
     amounts.forEach(x=>x.value=0);why.value='';reuse.selectedIndex=0;
     kind.options[0].disabled=!hasFrame;kind.options[2].disabled=!l.pair;
     kind.options[1].textContent=l.pair?'Trả bộ kính':'Trả hàng rời';
     kind.selectedIndex=hasFrame?0:1;
     id12('context12').textContent=l.name+' · '+(fitted?'Đã cắt lắp · Dự tính đổi trả':l.pair?'Chưa lắp':'Hàng rời · Kiểm tra tình trạng trước khi nhập lại');
     const before=l.framePrice??(l.frame===2?1400000:900000);
     target.replaceChildren(...choices.map(x=>new Option(x[0]+' · '+money(x[1]))));target.selectedIndex=l.frame===0?1:0;
     function diff(){return choices[target.selectedIndex][1]-before}
     function after(){return Math.round((o.items.filter(x=>!x.cancelled).reduce((n,x)=>n+x.qty*x.price,0)+diff())*(1-(o.discount||0)/100))}
     const costs=id12('fitted12');
     const errors=[...amounts,rate].map(input=>{
       const error=document.createElement('small');
       error.id=input.id+'-error';error.className='cost-error';error.setAttribute('role','alert');
       input.setAttribute('aria-describedby',error.id);
       return id12(error.id)||input.insertAdjacentElement('afterend',error)
     });
     function quote(){
      const exchange=kind.selectedIndex===0,back=kind.selectedIndex===1;
      id12('frame12').hidden=!exchange;costs.hidden=back||(!fitted&&kind.selectedIndex!==2);
      const [lens,labor,support]=amounts.map(x=>+x.value);
      loss.disabled=!fitted||back||reuse.selectedIndex<2;
      id12('lossWrap').hidden=loss.disabled;
      if(loss.disabled)loss.checked=false;
      const eligible=fitted&&loss.checked&&!back&&reuse.selectedIndex>=2;
      rate.disabled=!eligible||get('role','OWNER_ADMIN')!=='OWNER_ADMIN';
      const benefit=eligible?Math.round(lens*(+rate.value)/100):0;
      const extra=costs.hidden?0:lens+labor-support-benefit;
      const change=(back?-Math.round(l.qty*l.price*(1-(o.discount||0)/100)):exchange?after()-o.total:0)+extra;
      const balance=due()+change;
      id12('change12').textContent='Giảm tròng '+money(benefit)+' · '+(exchange?l.name+' → '+target.selectedOptions[0].text+' · ':'')+'Dự tính '+money(change)+' · Tổng mới '+money(o.total+change)+' · '+(balance<0?'Dư ':'Còn thu ')+money(Math.abs(balance))+' · Thiếu cọc '+money(Math.max(0,minimum(o.total+change)-o.paid));
      id12('do12').textContent='Lưu phương án dự tính';
      [...amounts,rate].forEach((input,i)=>{
       const invalid=!costs.hidden&&!input.disabled&&!input.validity.valid;
       errors[i].textContent=invalid?(input===rate?'Nhập số nguyên từ 0 đến 100.':'Nhập số nguyên từ 0 trở lên.'):
         input===amounts[2]&&extra<0?'Hỗ trợ vượt chi phí sau giảm.':'';
      });
      id12('do12').disabled=(exchange&&choices[target.selectedIndex][2]===l.frame)||errors.some(el=>el.textContent);
     }
     box.oninput=quote;box.onchange=quote;quote();id12('cancel12').onclick=()=>box.hidden=true;
     id12('do12').onclick=()=>{
      if(!why.value.trim())return warn('Nhập lý do đổi trả.');
      quote();
      if(id12('do12').disabled)return;
      const details=[kind.value,(l.pair?'Bộ '+(index+1)+' · ':'')+l.name,why.value.trim()];
      if(!costs.hidden){
       details.push('Lab: '+reuse.value);
       if(loss.checked)details.push('Tròng đã cắt lắp, không dùng lại · Hỗ trợ '+rate.value+'%');
       amounts.forEach((input,i)=>details.push(['Tròng mới','Công lắp','Hỗ trợ'][i]+' '+money(input.value)));
      }
      const log=[...details,id12('change12').textContent].join(' · ');
      l.proposal=log;record('Phương án · Chưa ghi tiền hoặc kho · '+log)
     };
     box.scrollIntoView({block:'nearest'});kind.focus()
    };return f
  }));
  id12('history12').replaceChildren(...(o.log||['Tạo đơn · Đã thu '+money(o.paid)]).map(s=>{const el=document.createElement('li');el.textContent=s;return el}));
  const k=id12('kind12'),amount=id12('sum12'),reason=one('select',id12('reason12'));
  const gap=Math.max(0,minimum(o.total)-o.paid);
  id12('dueHelp').textContent=(o.cancelled?'Đã hủy':due()<0?'Dư '+money(-due())+' · Đối chiếu trước khi hoàn':due()===0?'Đã thu đủ':gap?'Thiếu cọc '+money(gap)+' trong số còn thu '+money(due()):'Đủ cọc · Còn thu '+money(due()))+(o.items.some(l=>l.request||l.proposal)?' · Phương án đổi trả chưa áp dụng vào tổng.':'');
  const raw=()=>Number(amount.value.replaceAll('.',''));
  function suggest(n){
   amount.value=n.toLocaleString('vi-VN');
   const left=due()+(k.selectedIndex?n:-n);
   id12('result12').textContent='Sau giao dịch · '+(left<0?'Dư ':'Còn thu ')+money(Math.abs(left))
  }
  amount.oninput=()=>{const digits=amount.value.replace(/\D/g,'').slice(0,12);suggest(Number(digits));if(!digits)amount.value=''};
  amount.onfocus=()=>amount.select();
  k.onchange=()=>{
   const refund=!!k.selectedIndex;
   id12('reason12').hidden=!refund;reason.selectedIndex=0;
   id12('deposit12').hidden=refund||!gap;id12('deposit12').textContent='Thu đủ cọc · '+money(gap);id12('deposit12').onclick=()=>suggest(gap);
   const n=Math.max(0,refund?-due():due());
   id12('full12').hidden=!n;id12('full12').textContent=(refund?'Hoàn phần dư · ':'Thu hết · ')+money(n);id12('full12').onclick=()=>suggest(n);
   suggest(refund?n:gap||n)
  };
  k.options[1].disabled=!!o.draft;
  id12('pay12').textContent=o.draft?'Nhận tiền và xác nhận':'Ghi giao dịch';
  k.selectedIndex=due()<0?1:0;k.onchange();
  id12('pay12').onclick=()=>{
   const n=raw(),refund=k.selectedIndex;
   if(!Number.isInteger(n)||n<=0||n>(refund?o.paid:due()))return warn('Kiểm tra số tiền và số dư.');
   if(refund&&(get('role','OWNER_ADMIN')!=='OWNER_ADMIN'||!reason.value))return warn('Chủ cửa hàng cần chọn lý do và xác nhận.');
   if(refund&&o.items.some(l=>l.lab&&['Sẵn sàng giao','Đã giao'].includes(l.state))&&!id12('method12').selectedIndex&&reason.selectedIndex!==3)return warn('Không hoàn tiền mặt cho tròng đã cắt trừ lỗi nhà sản xuất.');
   if(o.draft){
    if(refund||(n<minimum(o.total)&&(get('role','OWNER_ADMIN')!=='OWNER_ADMIN'||!confirm('Chủ cửa hàng duyệt ngoại lệ cọc?'))))return warn('Cần thu đủ mức cọc để xác nhận.');
    o.draft=false;
    (o.log??=[]).unshift('Xác nhận và tạo việc Lab cho '+o.items.filter(l=>l.lab).length+' bộ gia công, kể cả khi chờ hàng.');
    o.items.forEach(l=>{if(l.pair)l.state=l.waiting?'Chờ hàng':l.lab?'Chờ gia công':'Sẵn sàng giao'})
   }
   o.paid+=refund?-n:n;record(k.value+' '+money(n)+' · '+id12('method12').value+' '+reason.value)
  };
  id12('close12').onclick=()=>popup.close();if(!popup.open)popup.showModal()
 }
 paint();orderTrigger(row,open);
}
listFilters();
const count12=()=>{const rows=all('main tbody tr').filter(r=>!r.hidden);one('main .pagination-bar span').textContent='Hiển thị '+rows.length+' / '+all('main tbody tr').length+' bản ghi'};
count12();one('main input[placeholder]').addEventListener('input',count12);all('main .pill').forEach(b=>b.addEventListener('click',count12));
window.addEventListener('storage',e=>{if(e.key==='optic-mockup:pos-orders-p06'&&!popup.open)location.reload()});