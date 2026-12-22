const {all,field,get,save}=Mockup;
all('main button').filter(b=>!b.dataset.testid).forEach((b,i)=>{
 const key='automation-'+i;
 function draw(on){b.textContent=on?'Đang bật':'Đang tắt';b.classList.toggle('btn-primary',on);b.setAttribute('aria-pressed',String(on));}
 draw(get(key,b.textContent.includes('bật')));
 b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';save(key,on);draw(on);};
});
const retry=field('crm-zalo-retry-btn');
if(retry){
 function delivered(){const badge=retry.closest('tr').querySelector('.badge');badge.textContent='Đã gửi';badge.className='badge badge-ok';retry.hidden=true;}
 if(get('zalo-retried',false))delivered();
 retry.onclick=()=>{save('zalo-retried',true);delivered();};
}
