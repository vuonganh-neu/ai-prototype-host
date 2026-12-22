const {one,all,get,save,panel,listFilters,notice,clone}=Mockup;
const done=get('completed-warranties',[]), extra=get('new-warranties',[]);
function bind(row){
 const code=row.cells[0].textContent.trim(),button=row.querySelector('button');
 row.dataset.group=button?'Đang xử lý':'Hoàn tất';
 function complete(){row.dataset.group='Hoàn tất';row.cells[row.cells.length-1].textContent='Hoàn tất';}
 if(done.includes(code))complete();
 else if(button)button.onclick=()=>{done.push(code);save('completed-warranties',done);complete();};
}
function append(ticket){
 const row=one('main tbody').insertRow();
 ticket.forEach(v=>row.insertCell().textContent=v);row.insertCell().replaceChildren(clone('tpl-done-btn'));bind(row);
}
all('main tbody tr').forEach(bind);extra.forEach(append);
one('.page-head button').onclick=()=>{
 const {layer,close}=panel('warranty-form'),[customer,unit]=all('select',layer);
 customer.onchange=()=>{unit.replaceChildren();sample.eyewear.filter(u=>u.customerId===customer.value).forEach(u=>unit.add(new Option(u.frameName,u.id)));};customer.onchange();
 one('form',layer).onsubmit=e=>{e.preventDefault();if(!unit.value)return notice('Khách chưa có bộ kính.');const [issue,policy,fee]=all('input',layer);
 const row=['WRT-'+Date.now().toString().slice(-6),new Date().toLocaleDateString('vi-VN'),customer.selectedOptions[0].textContent+' · '+unit.selectedOptions[0].textContent,issue.value,policy.value,Mockup.money(fee.value)];extra.push(row);save('new-warranties',extra);append(row);close();};
};
listFilters();
