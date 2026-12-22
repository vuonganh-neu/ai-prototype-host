const slug=new URLSearchParams(location.search).get('slug')||'about';
const entry=document.getElementById(slug);
if(entry?.tagName==='TEMPLATE' && entry.content.querySelector('main'))document.querySelector('main').replaceWith(entry.content.cloneNode(true));
const page=Mockup.get('cms-pages',[]).find(p=>p.slug===slug);
if(page){
 document.querySelector('main h1').textContent=page.title;
 Mockup.field('cms-page-content').replaceChildren(Mockup.cmsMarkdown(page.contentMarkdown));
}
