const {one,all,get,save,panel,text,listFilters,notice}=Mockup;
const added=get('customers',[]);
function link(row,id){row.onclick=()=>location.assign('../../14-customer-profile-360/v1-shared-layout/index.html?id='+encodeURIComponent(id));}
all('main tbody tr').forEach((r,i)=>{r.dataset.group=r.cells[3]?.textContent.trim();link(r,sample.customers[i].id);});
function append(c){
  const row=one('main tbody').insertRow();row.className='clickable';row.dataset.group='NEW';
  for(const value of [c.customerCode,c.fullName,c.phone,'NEW','Chưa liên kết',c.note||'—'])row.insertCell().textContent=value;
  link(row,c.id);
}
added.forEach(append);
one('.page-head button').onclick=()=>{
  const {layer,close}=panel('customer-form');
  one('form',layer).onsubmit=e=>{
    e.preventDefault();const [name,phone,email,address]=all('input',layer);
    if (!/^0\d{9}$/.test(phone.value))return notice('Kiểm tra số điện thoại.');
    const id='CUS-'+Date.now();const c={id,customerCode:'KH-'+id.slice(-6),fullName:name.value,phone:phone.value,email:email.value,address:address.value};
    added.push(c);save('customers',added);append(c);close();
  };
};
listFilters();
