const {one,all,get,save,text,panel,notice,clone,bind}=Mockup;
let staff=get('staff',sample.staff);
function edit(person){
 const {layer,close}=panel('staff-form'),inputs=all('input',layer);
 if(person){
   inputs[0].value=person.fullName;inputs[1].value=person.username;inputs[2].value=person.phone||'';
   inputs[3].required=false;one('h3',layer).textContent='Sửa tài khoản nhân viên';
   inputs.filter(x=>x.type==='checkbox').forEach(c=>c.checked=person.roles.includes(c.dataset.testid.replace('settings-staff-role-','')));
 }
 one('form',layer).onsubmit=e=>{
   e.preventDefault();
   const roles=inputs.filter(x=>x.type==='checkbox'&&x.checked).map(c=>c.dataset.testid.replace('settings-staff-role-',''));
   if(!roles.length)return notice('Chọn ít nhất một vai trò.');
   if(!person&&staff.some(s=>s.username===inputs[1].value))return notice('Tên đăng nhập đã tồn tại.');
   const entry=person||{id:'USR-'+Date.now(),active:true};
   Object.assign(entry,{fullName:inputs[0].value,username:inputs[1].value,phone:inputs[2].value,roles,licenseNo:one('[data-testid=settings-staff-license-no]',layer).value});
   if(!person)staff.push(entry);save('staff',staff);close();tab('staff');
 };
}
function tab(id){
 const main=document.getElementById(id+'-panel').content.cloneNode(true);
 one('main').replaceWith(main);
 for(const name of ['store','staff','rbac'])one('[data-testid=settings-tab-'+name+']').onclick=()=>tab(name);
 one('.page-head button').onclick=()=>{for(const k of ['settings','staff','rbac'])localStorage.removeItem('optic-mockup:'+k);staff=sample.staff;tab('store');};
 if(id==='store'){
   const inputs=all('main input');get('settings',[]).forEach((v,i)=>inputs[i].value=v);
   one('[data-testid=settings-save-store-btn]').onclick=()=>{save('settings',inputs.map(input=>input.value));notice('Đã lưu thông tin cửa hàng.');};
 }else if(id==='staff'){
   const body=one('tbody');body.replaceChildren();
   for(const p of staff){
     const row=body.insertRow();
     [p.id,p.fullName,p.username,p.phone,p.roles.join(', '),p.licenseNo||'—',p.active?'Đang hoạt động':'Đã khóa'].forEach(v=>row.insertCell().textContent=v);
     const cell=row.insertCell();cell.replaceChildren(bind(clone('tpl-staff-actions'),{toggle:p.active?'Khóa':'Mở khóa'}));
     cell.firstElementChild.onclick=()=>edit(p);cell.lastElementChild.onclick=()=>{p.active=!p.active;save('staff',staff);tab('staff');};
   }
   one('[data-testid=settings-add-staff-btn]').onclick=()=>edit(null);
 }else{
   const values=get('rbac',{});all('tbody tr').forEach((row,i)=>{
     const inputs=all('input',row);if(values[i])inputs.forEach((el,j)=>{if(el.type==='checkbox')el.checked=values[i][j];else el.value=values[i][j];});
     one('button',row).onclick=()=>{values[i]=inputs.map(el=>el.type==='checkbox'?el.checked:el.value);save('rbac',values);notice('Đã lưu phân quyền.');};
   });
 }
}
tab('store');
