const {one,all,field,money,text,get,save,notice,clone,bind} = Mockup;
const products = sample.products;
const grid = field('pos-cards-grid');
const cards = all('[data-testid^="pos-card-"]',one('#all-products').content);
const cartBox = field('pos-grand-total').closest('.form-grid-2').previousElementSibling;
const discount = one('input',field('pos-grand-total').closest('.form-grid-2'));
const cash = field('pos-cash-input'), transfer = field('pos-transfer-input');
const compact = document.createElement('table');
compact.className = 'data-table';
grid.after(compact);
let cart = get('cart',[]), category = 'ALL', limit = 9, listMode = false;
const cardFor = new Map(cards.map(c=>[c.dataset.testid.slice(9),c]));
function add(p) {
  const line = cart.find(l=>l.id===p.id);
  if (line) line.qty++; else cart.push({id:p.id,qty:1,price:p.salePrice,name:p.name});
  drawCart();
}
function showProducts() {
  const term = field('pos-search-input').value.toLowerCase();
  const price = field('pos-price-filter').value;
  const sort = field('pos-sort-select').value;
  const rows = products.filter(p=>cardFor.has(p.sku) && (category==='ALL'||category===p.category) &&
    [p.name,p.brand,p.sku,p.barcode].join(' ').toLowerCase().includes(term) &&
    (price==='ALL'||(price==='UNDER_500'?p.salePrice<500000:price==='500_1000'?p.salePrice>=500000&&p.salePrice<=1000000:price==='1000_2000'?p.salePrice>=1000000&&p.salePrice<=2000000:p.salePrice>2000000)));
  rows.sort((a,b)=>sort==='stock_desc'?b.stockQty-a.stockQty:sort==='price_asc'?a.salePrice-b.salePrice:sort==='price_desc'?b.salePrice-a.salePrice:(sort==='name_desc'?-1:1)*a.name.localeCompare(b.name,'vi'));
  grid.replaceChildren(); compact.replaceChildren(clone('tpl-pos-compact'));
  for (const p of rows.slice(0,limit)) {
    const card = cardFor.get(p.sku).cloneNode(true);
    card.onclick = () => add(p); grid.append(card);
    const row = compact.tBodies[0].insertRow();
    [p.sku,p.name,money(p.salePrice),p.stockQty].forEach(v=>row.insertCell().textContent=v);
    row.onclick=()=>add(p);
  }
  compact.hidden=!listMode; grid.hidden=listMode;
  field('pos-load-more-btn').hidden=limit>=rows.length;
}
function total() { return Math.round(cart.reduce((sum,l)=>sum+l.qty*l.price,0)*(1-Number(discount.value)/100)); }
function drawCart() {
  save('cart',cart);
  if (cart.length) cartBox.replaceChildren(...cart.map((l,i)=>{const p=bind(clone('tpl-cart-line'),{name:l.name,price:money(l.price),qty:l.qty});all('[data-delta]',p).forEach(b=>b.dataset.line=i);return p;}));
  else cartBox.textContent='Nhấn vào sản phẩm bên trái để thêm vào đơn hàng.';
  all('[data-line]',cartBox).forEach(b=>b.onclick=()=>{cart[+b.dataset.line].qty+=Number(b.dataset.delta);cart=cart.filter(l=>l.qty>0);drawCart();});
  field('pos-grand-total').textContent=money(total());
  one('strong',field('pos-checkout-btn').previousElementSibling).textContent=money(Math.max(0,total()-Number(cash.value)-Number(transfer.value)));
  field('pos-checkout-btn').disabled=!cart.length;
}
one('.page-head button').onclick=()=>location.assign('../../11-budget-planner/v1-shared-layout/index.html');
['pos-search-input','pos-price-filter','pos-sort-select'].forEach(id=>field(id).oninput=()=>{limit=9;showProducts();});
all('.pill').forEach((b,i)=>b.onclick=()=>{category=['ALL','FRAME','LENS_BLANK','SUNGLASSES','ACCESSORY','SERVICE'][i];all('.pill').forEach(x=>x.classList.toggle('active',x===b));limit=9;showProducts();});
field('pos-view-list').onclick=()=>{listMode=true;showProducts();};
field('pos-view-grid').onclick=()=>{listMode=false;showProducts();};
field('pos-load-more-btn').onclick=()=>{limit+=9;showProducts();};
const customer=field('pos-customer-select');
if (get('pos-customer','')) customer.value=get('pos-customer','');
customer.onchange=()=>{
  save('pos-customer',customer.value);
  const select=all('select',cartBox.parentElement)[1];
  select.replaceChildren(new Option('Tự động lấy toa gần nhất của khách',''));
  for(const exam of sample.exams.filter(e=>e.customerId===customer.value))select.add(new Option(exam.examCode,exam.id));
};
customer.onchange();
const verification=clone('tpl-transfer-verify').firstElementChild;
transfer.closest('.form-grid-2').after(verification);
function updatePayment(){verification.hidden=Number(transfer.value)<=0;drawCart();}
[discount,cash,transfer].forEach(el=>el.oninput=updatePayment);
field('pos-checkout-btn').onclick=()=>{
  if (!discount.checkValidity() || cash.value<0 || transfer.value<0) return notice('Kiểm tra chiết khấu và số tiền.');
  if (Number(transfer.value)>0&&!one('input',verification).checked) return notice('Cần xác nhận đã nhận chuyển khoản.');
  const id='ORD-'+Date.now().toString().slice(-8);
  save('pos-orders',[...get('pos-orders',[]),{code:id,customer:customer.selectedOptions[0].textContent,total:total(),paid:Number(cash.value)+Number(transfer.value),items:cart}]);
  cart=[];cash.value=transfer.value=0;updatePayment();notice('Đã tạo đơn '+id);
};
showProducts();updatePayment();
