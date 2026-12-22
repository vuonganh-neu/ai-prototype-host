const {field,one,text,get,save,notice,clone,bind}=Mockup;
const form=field('booking-form'),type=field('booking-type-select'),day=field('booking-date-input'),slot=field('booking-slot-select');
const now = new Date();
const localDate = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
day.min = localDate(now);
now.setDate(now.getDate()+1);
day.value = localDate(now);
function dates(){day.closest('.form-grid-2').hidden=type.value!=='APPOINTMENT';day.required=type.value==='APPOINTMENT';}
type.onchange=dates;dates();
field('booking-phone-input').pattern='0[0-9]{9}';
form.onsubmit=e=>{
 e.preventDefault();
 const name=field('booking-name-input').value.trim(),phone=field('booking-phone-input').value.trim();
 if(!name||!/^0\d{9}$/.test(phone))return notice('Kiểm tra họ tên và số điện thoại.');
 const code='APT-'+Date.now().toString().slice(-8);
 const item={code,name,phone,subject:field('booking-subject-input').value,date:day.required?day.value+' '+slot.value:'',type:type.value,status:'PENDING'};
 save('bookings',[...get('bookings',[]),item]);form.hidden=true;
 const box=bind(clone('tpl-booking-done').firstElementChild,{code,href:'../../25-public-order-tracker/v1-shared-layout/index.html?code='+code});
 form.before(box);one('button',box).onclick=()=>{form.reset();dates();box.remove();form.hidden=false;};
};
