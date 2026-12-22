const {field,get,text,clone,bind}=Mockup;
const form=field('tracker-form'),codeInput=field('tracker-code-input'),phoneInput=field('tracker-phone-input');
codeInput.value=new URLSearchParams(location.search).get('code')||'';
const output=document.createElement('section');form.after(output);
form.onsubmit=e=>{
 e.preventDefault();output.replaceChildren();
 const code=codeInput.value.trim().toUpperCase(),phone=phoneInput.value.trim();
 const order=sample.orders.find(o=>o.code===code&&o.phone===phone);
 const template=order&&document.getElementById(code);
 if(template){output.append(template.content.cloneNode(true));return;}
 const seed=sample.appointments.map(a=>({code:a.appointmentCode,name:a.customerName,phone:a.phone,date:a.scheduledAt,subject:a.subjectSummary,status:a.status}));
 const booked=[...seed,...get('bookings',[])].find(b=>b.code===code&&b.phone===phone);
 if(booked){const status=get('appointments',[]).find(a=>a.appointmentCode===code)?.status||booked.status;output.replaceChildren(bind(clone('tpl-tracker-result'),{code,subject:booked.subject,meta:(booked.date||'')+' · '+status}));return;}
 output.textContent='Không tìm thấy đơn hàng hoặc lịch hẹn khớp với mã và số điện thoại.';
};
