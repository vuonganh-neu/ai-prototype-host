const {one,all,get,save,text,clone,bind}=Mockup;
const id=new URLSearchParams(location.search).get('id')||'CUS-001';
const existing=document.getElementById(id);
if(existing?.tagName==='TEMPLATE')one('main').replaceWith(existing.content.cloneNode(true));
const extra=get('customers',[]).find(c=>c.id===id);
if(extra){
  one('main').replaceChildren(bind(clone('tpl-new-customer'),{name:extra.fullName,meta:extra.customerCode+' · '+extra.phone}));
}
all('main button').forEach(b=>b.onclick=()=>{
 const label=b.textContent;
 if(label.includes('POS'))save('pos-customer',id);
 location.assign('../../'+(label.includes('POS')?'10-pos-sales/v1-shared-layout':label.includes('Đo mắt')?'02-clinical-exam-rx/v6-shared-layout':'13-customer-list/v1-shared-layout')+'/index.html');
});
