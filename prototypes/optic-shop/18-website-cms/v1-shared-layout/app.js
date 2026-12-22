const {one,all,field,get,save,notice}=Mockup;
const pages=get('cms-pages',sample.pages);
let selected;
function preview(){
 one('.safe-html-render').replaceChildren(Mockup.cmsMarkdown(field('cms-content-input').value));
}
function select(page){
 selected=page;field('cms-title-input').value=page.title;field('cms-content-input').value=page.contentMarkdown;
 all('[data-testid^=cms-tab-]').forEach(b=>b.classList.toggle('active',b.dataset.testid==='cms-tab-'+page.slug));
 one('main .card-title').textContent='Biên tập nội dung ('+page.slug+')';preview();
}
pages.forEach(p=>field('cms-tab-'+p.slug).onclick=()=>select(p));
field('cms-content-input').oninput=preview;
field('cms-save-btn').onclick=()=>{selected.title=field('cms-title-input').value;selected.contentMarkdown=field('cms-content-input').value;save('cms-pages',pages);notice('Đã lưu nội dung website.');};
selected=pages[0];if(get('cms-pages',null))select(selected);
