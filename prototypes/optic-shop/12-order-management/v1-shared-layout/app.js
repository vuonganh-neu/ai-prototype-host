const {one,all,text,money,panel,get,save,listFilters,notice}=Mockup;
const labels={CONFIRMED:'Đã xác nhận',BACKORDER:'Chờ nhập hàng',COMPLETED:'Hoàn tất'};
const orders=get('orders',sample.orders);
function showOrder(row,order,index){
  const {layer,close}=panel('order-'+index);
  const values=all('.kv-v',layer);
  function refresh(){
    const paid=order.payments.reduce((sum,p)=>sum+(p.paymentType==='REFUND'?-1:1)*p.amountVnd,0);
    row.cells[4].textContent=money(paid);row.cells[5].textContent=money(order.totalVnd-paid);
    row.cells[6].textContent=row.dataset.group=labels[order.status]||order.status;
    values[1].textContent=row.dataset.group;values[3].textContent=money(paid)+' / '+money(order.totalVnd-paid);
    save('orders',orders);return order.totalVnd-paid;
  }
  const due=refresh();
  const pay=one('[data-testid=payment-submit-btn]',layer);
  if(pay){
    const scope=pay.parentElement, sels=all('select',scope),amount=one('input[type=number]',scope);
    amount.value=Math.max(0,due);
    const reason=document.createElement('input');reason.className='input';reason.placeholder='Lý do hoàn tiền';amount.after(reason);
    const update=()=>reason.hidden=sels[0].value!=='REFUND';sels[0].onchange=update;update();
    pay.onclick=()=>{
      if (+amount.value<=0 || (!reason.hidden&&!reason.value.trim())) return notice('Kiểm tra số tiền và lý do giao dịch.');
      order.payments.push({paymentType:sels[0].value,method:sels[1].value,amountVnd:Number(amount.value)});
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
  row.onclick=()=>showOrder(row,o,i);
});
for(const o of get('pos-orders',[])){
  const row=one('main tbody').insertRow();row.dataset.group='Đã xác nhận';
  [o.code,'',o.customer,money(o.total),money(o.paid),money(o.total-o.paid),'Đã xác nhận'].forEach(v=>row.insertCell().textContent=v);
}
listFilters();
