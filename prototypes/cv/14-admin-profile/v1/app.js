(() => {
  const {tr,get,load,save}=CVOps;
  const records=[
    {id:'vinasoy',name:'Vinasoy',role:tr('Backend, tối ưu API và SQL','Backend, API and SQL performance'),
      summary:tr('Tối ưu API đặt hàng đại lý.','Improved the dealer ordering API.')},
    {id:'ogsc',name:'OGSC · FPT Software',role:tr('Trưởng nhóm kỹ thuật','Technical lead'),
      summary:tr('Dẫn dắt đưa hệ thống dữ liệu thiết bị y tế vào vận hành.','Led delivery of the medical-device data platform.')},
    {id:'telebot',name:'Telebot',role:tr('Thiết kế dịch vụ','Service design'),
      summary:tr('Sử dụng REST và Redis Streams cho giao tiếp giữa các dịch vụ.','Used REST and Redis Streams for communication between services.')}
  ];
  const key='cv-v1-project-drafts';
  let drafts=load(key,{}), cover=null, dirty=false, selected=records[0].id;
  const select=get('project-select'), status=get('project-status');
  for(const record of records)select.append(new Option(record.name,record.id));
  const fields={name:get('project-name'),role:get('project-role'),summary:get('project-summary')};
  function preview() {
    for(const [field,input] of Object.entries(fields))get('project-preview-'+field).textContent=input.value;
    const img=get('project-preview-image');
    img.hidden=!cover;
    get('project-preview-empty').hidden=Boolean(cover);
    if(cover) {
      img.src=cover.preview; img.alt=cover.alt;
    } else {
      img.removeAttribute('src'); img.alt='';
    }
  }
  function choose() {
    const record={...records.find(item=>item.id===selected),...drafts[selected]};
    cover=record.cover||null;
    for(const [field,input] of Object.entries(fields))input.value=record[field]||'';
    status.textContent='';
    dirty=false;
    preview();
  }
  select.addEventListener('change',()=>{
    if(dirty&&!confirm(tr('Bỏ thay đổi chưa lưu của dự án này?','Discard this project’s unsaved changes?'))) {
      select.value=selected;return;
    }
    selected=select.value;choose();
  });
  for(const input of Object.values(fields))input.addEventListener('input',()=>{dirty=true;preview();});
  CVMedia.init(document.querySelector('[data-media-root=project-library]'),async(item,alt)=>{
    let previewURL;
    if(item.preview.startsWith('data:image/svg+xml,')) previewURL=await CVMedia.dataURL(item);
    else previewURL=item.preview;
    cover={id:item.id,preview:previewURL,alt};
    dirty=true;preview();
    CVTabs.select(get('project-tabs'),'project-tabs-project-preview-tab',true);
  });
  get('save-project').addEventListener('click',()=>{
    const next={...drafts,[selected]:{cover,...Object.fromEntries(Object.entries(fields).map(([field,input])=>[field,input.value.trim()]))}};
    if(!next[selected].name) {
      status.textContent=tr('Nhập tên dự án.','Enter a project name.');fields.name.focus();return;
    }
    if(save(key,next)) {
      drafts=next;dirty=false;status.textContent=tr('Đã lưu nháp dự án.','Project draft saved.');
    } else status.textContent=tr('Không lưu được bản nháp.','Could not save the draft.');
  });
  choose();
})();
