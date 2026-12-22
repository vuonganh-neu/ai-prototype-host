const {one,all,get,save,text,notice}=Mockup;
const appointments=get('appointments',sample.appointments);
for(const b of get('bookings',[])){
 if(!appointments.some(a=>a.appointmentCode===b.code))appointments.push({id:b.code,appointmentCode:b.code,customerName:b.name,phone:b.phone,scheduledAt:b.date,subjectSummary:b.subject,status:b.status,requestType:b.type,sourceChannel:'WEBSITE'});
}
const table=one('main tbody');
let type='ALL';
const stateLabels={PENDING:'Chờ xác nhận',CONFIRMED:'Đã xác nhận',COMPLETED:'Hoàn tất',CANCELLED:'Đã hủy'};
function render(){
 const term=one('main input[placeholder]').value.toLowerCase(), status=one('main select').value;
 table.replaceChildren();
 for (const a of appointments.filter(a=>(type==='ALL'||a.requestType===type)&&(!status||status==='ALL'||a.status===status)&&Object.values(a).join(' ').toLowerCase().includes(term))){
  const row=table.insertRow();
  [a.appointmentCode,a.customerName+' · '+a.phone,(a.requestType==='APPOINTMENT'?'Lịch đo mắt':'Yêu cầu tư vấn')+' · '+a.sourceChannel,a.scheduledAt||'—',a.subjectSummary,stateLabels[a.status]].forEach(v=>row.insertCell().textContent=v);
  const cell=row.insertCell();
  if (['CONFIRMED','PENDING'].includes(a.status)){
    const note=document.createElement('input');note.className='input';note.placeholder='Ghi chú xác nhận / hủy';note.value=a.staffNote||'';cell.append(note);
    for(const next of [a.status==='PENDING'?'CONFIRMED':'COMPLETED','CANCELLED']){
      const b=document.createElement('button');b.className='btn btn-xs';b.textContent=next==='CONFIRMED'?'Xác nhận (Zalo)':next==='COMPLETED'?'Hoàn tất':'Hủy';
      b.onclick=()=>{a.status=next;a.staffNote=note.value;save('appointments',appointments);render();};cell.append(b);
    }
  }
 }
}
all('.pill').forEach((b,i)=>b.onclick=()=>{type=['ALL','APPOINTMENT','ORDER_INQUIRY'][i];all('.pill').forEach(x=>x.classList.toggle('active',x===b));render();});
one('main select').onchange=render;one('main input[placeholder]').oninput=render;
if(get('appointments',null)||get('bookings',[]).length)render();
else all('[data-testid^=apt-]').forEach(b=>b.onclick=()=>{const a=appointments.find(a=>b.dataset.testid.endsWith(a.id));a.staffNote=b.closest('tr').querySelector('input')?.value||'';a.status=b.dataset.testid.includes('confirm')?'CONFIRMED':b.dataset.testid.includes('complete')?'COMPLETED':'CANCELLED';save('appointments',appointments);render();});
