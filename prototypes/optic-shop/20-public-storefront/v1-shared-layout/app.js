const {one,all,field}=Mockup;
const grid=field('storefront-grid'),cards=all('article',one('#all-products').content);
const catalog=new Map(sample.products.map(p=>[p.id,p]));let category='ALL',limit=8;
function render(){
 const value=id=>field('filter-'+id).value;
 const term=value('q').toLowerCase();
 const products=cards.map(card=>({card,p:catalog.get(card.dataset.testid.slice(13))})).filter(({p})=>p&&(category==='ALL'||p.category===category)&&[p.name,p.brand,p.sku].join(' ').toLowerCase().includes(term)&&(!value('faceshape')||value('faceshape')==='ALL'||p.faceShapes?.includes(value('faceshape')))&&(!value('minprice')||p.salePrice>=Number(value('minprice')))&&(!value('maxprice')||p.salePrice<=Number(value('maxprice'))));
 const sort=value('sort');if(sort.includes('price'))products.sort((a,b)=>(sort.includes('desc')?-1:1)*(a.p.salePrice-b.p.salePrice));else if(sort.includes('name'))products.sort((a,b)=>(sort==='name_desc'?-1:1)*a.p.name.localeCompare(b.p.name,'vi'));
 grid.replaceChildren();
 for(const {card,p} of products.slice(0,limit)){
   const item=card.cloneNode(true);
   item.tabIndex=0;item.onclick=()=>location.assign('../../21-public-product-detail/v1-shared-layout/index.html?id='+p.id);item.onkeydown=e=>{if(e.key==='Enter'&&e.target===item)item.click();};
   const tryOn=one('[data-testid=card-tryon-btn]',item);
   if(tryOn)tryOn.onclick=e=>{e.stopPropagation();location.assign('../../23-virtual-try-on/v1-shared-layout/index.html?productId='+p.id);};
   grid.append(item);
 }
 if(!products.length)grid.textContent='Không tìm thấy sản phẩm phù hợp.';
 const count=grid.previousElementSibling?.querySelector('strong');if(count)count.textContent=products.length;
 field('storefront-load-more').hidden=limit>=products.length;
}
all('[data-testid^=filter-cat-]').forEach(b=>b.onclick=()=>{category=b.dataset.testid.slice(11);all('[data-testid^=filter-cat-]').forEach(x=>x.classList.toggle('active',x===b));limit=8;render();});
['q','faceshape','minprice','maxprice','sort'].forEach(id=>field('filter-'+id).oninput=()=>{limit=8;render();});
field('filter-reset-btn').onclick=()=>{['q','minprice','maxprice'].forEach(k=>field('filter-'+k).value='');['faceshape','sort'].forEach(k=>field('filter-'+k).selectedIndex=0);field('filter-cat-ALL').click();};
field('storefront-load-more').onclick=()=>{limit+=8;render();};render();
