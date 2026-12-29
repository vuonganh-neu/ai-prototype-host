(() => {
  const vi = document.documentElement.lang === 'vi';
  const tr = (v,e) => vi ? v : e;
  const key='cv-v1-media';
  const sample=(id,name,alt,bg,fg)=>({
    id,name,alt,type:'image/png',description:tr('Ảnh minh họa trong thư viện mẫu','Sample library image'),
    preview:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260"><rect width="480" height="260" fill="'+bg+'"/><path d="M45 166h100l35-75 55 122 53-107 40 60h107" fill="none" stroke="'+fg+'" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>')
  });
  const samples=[
    sample('sample-architecture','Kien-truc-dich-vu.png',tr('Minh họa luồng dịch vụ','Illustration of a service flow'),'#142b59','#f5c74a'),
    sample('sample-metrics','Hieu-nang-API.png',tr('Minh họa đường đo hiệu năng','Illustration of performance measurements'),'#edf2fc','#3056a3'),
    sample('sample-timeline','Tien-do-trien-khai.png',tr('Minh họa các bước triển khai','Illustration of delivery steps'),'#fff1ca','#172e5c')
  ];
  function uploads() {
    try {return JSON.parse(localStorage.getItem(key))||[];}
    catch {return [];}
  }
  function list() {return [...uploads(),...samples];}
  async function loadFile(file,alt) {
    if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||!file.size||file.size>600000)throw new Error('file');
    const preview=await new Promise((ok,fail)=>{
      const reader=new FileReader();
      reader.onload=()=>ok(reader.result);
      reader.onerror=fail;
      reader.readAsDataURL(file);
    });
    const item={id:'media-'+crypto.randomUUID(),name:file.name,alt,type:file.type,preview,
      description:tr('Ảnh tải lên trong phiên bản mẫu','Image uploaded in this demo')};
    localStorage.setItem(key,JSON.stringify([item,...uploads()]));
    return item;
  }
  async function dataURL(item) {
    if(item.preview.startsWith('data:image/png;base64,')||item.preview.startsWith('data:image/jpeg;base64,')||item.preview.startsWith('data:image/webp;base64,'))return item.preview;
    const image=new Image();
    image.src=item.preview;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.naturalWidth;
    canvas.height=image.naturalHeight;
    canvas.getContext('2d').drawImage(image,0,0);
    return canvas.toDataURL('image/png');
  }
  function init(root,apply) {
    const get=name=>root.querySelector('[data-media="'+name+'"]');
    let selected;
    function render(retain) {
      const query=get('search').value.trim().toLocaleLowerCase();
      const found=list().filter(item=>(item.name+' '+item.alt).toLocaleLowerCase().includes(query));
      selected=found.find(item=>item.id===retain)||found[0];
      get('tiles').replaceChildren(...found.map(item=>{
        const node=get('tile').content.cloneNode(true);
        const button=node.querySelector('button');
        button.dataset.mediaId=item.id;
        button.setAttribute('aria-pressed',String(item===selected));
        const image=node.querySelector('img');
        image.src=item.preview;
        node.querySelector('strong').textContent=item.name;
        return node;
      }));
      get('empty').hidden=Boolean(selected);
      get('detail').hidden=!selected;
      if(!selected)return;
      get('preview').src=selected.preview;
      get('preview').alt=selected.alt;
      get('name').textContent=selected.name;
      get('description').textContent=selected.description;
      get('alt').value=selected.alt;
    }
    get('search').addEventListener('input',()=>render(selected?.id));
    get('tiles').addEventListener('click',event=>{
      const control=event.target.closest('[data-media-id]');
      if(control) {
        render(control.dataset.mediaId);
        get('tiles').querySelector('[data-media-id="'+CSS.escape(control.dataset.mediaId)+'"]')?.focus();
      }
    });
    get('upload').addEventListener('click',async()=>{
      const file=get('file').files[0];
      get('upload').disabled=true;
      try {
        const item=await loadFile(file,get('file-alt').value.trim());
        get('search').value='';
        render(item.id);
        get('file').value='';
        get('file-alt').value='';
        get('feedback').textContent=tr('Đã thêm ảnh vào thư viện mẫu.','Image added to the demo library.');
      } catch {
        get('feedback').textContent=tr('Chọn ảnh PNG, JPG hoặc WebP có nội dung, tối đa 600 KB. Nếu đã chọn đúng, hãy kiểm tra dung lượng trình duyệt.','Choose a nonempty PNG, JPG or WebP up to 600 KB. If the image is valid, check available browser storage.');
      } finally {
        get('upload').disabled=false;
      }
    });
    get('apply').addEventListener('click',async()=>{
      const alt=get('alt').value.trim().replace(/[\[\]\r\n]/g,'');
      if(!selected||!alt)return void(get('feedback').textContent=tr('Nhập mô tả ảnh trước khi sử dụng.','Enter alt text before using the image.'));
      get('apply').disabled=true;
      try {
        if(await apply(selected,alt)!==false)get('feedback').textContent=tr('Đã chọn ảnh.','Image selected.');
      } catch {
        get('feedback').textContent=tr('Không đọc được ảnh đã chọn.','The selected image could not be read.');
      } finally {
        get('apply').disabled=false;
      }
    });
    render();
    return {refresh:()=>render(selected?.id)};
  }
  window.CVMedia={init,list,dataURL};
})();
