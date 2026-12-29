(() => {
  const {tr,get,clone,text,norm,load,save,drawer} = CVOps;
  const key = 'cv-ops-knowledge';
  const seed = [
    {id:'cv',title:tr('CV công khai','Public résumé'),kind:'CV',state:'ready',date:'12/01/2027',chunks:[
      tr('Java và Spring từ năm 2015. Vai trò backend trong y tế, bảo hiểm, tài chính và viễn thông.','Java and Spring since 2015. Backend roles in healthcare, insurance, finance and telecom.'),
      tr('Dẫn dắt nhóm backend 4–5 người và phối hợp QA khi đưa OGSC vào vận hành.','Led teams of four to five backend engineers and worked with QA to launch OGSC.')]},
    {id:'vinasoy',title:tr('Case study Vinasoy','Vinasoy case study'),kind:tr('Dự án','Project'),state:'ready',date:'12/01/2027',chunks:[
      tr('API đặt hàng Vinasoy giảm từ 30 giây xuống 3 giây sau khi xử lý N+1, index và join SQL.','Vinasoy order API fell from 30 seconds to 3 seconds after work on N+1 queries, indexes and SQL joins.'),
      tr('Thay đổi được đối chiếu trên cùng luồng đặt hàng đại lý.','Changes were compared on the same dealer order flow.')]},
    {id:'telebot',title:'Telebot',kind:tr('Dự án','Project'),state:'ready',date:'11/01/2027',chunks:[
      tr('Telebot dùng Redis Streams, REST, outbox và idempotency cho giao tiếp giữa các dịch vụ.','Telebot uses Redis Streams, REST, outbox and idempotency for interservice communication.')]},
    {id:'ai',title:tr('Quy trình phát triển cùng AI','AI development workflow'),kind:tr('Bài viết','Article'),state:'error',date:'11/01/2027',chunks:[
      tr('Quy trình AI dùng review độc lập, kiểm thử theo tiêu chí và phê duyệt của con người.','The AI workflow uses independent reviews, acceptance tests and human approval.')]},
    {id:'sql',title:tr('Ghi chú SQL','SQL notes'),kind:tr('Bài viết','Article'),state:'disabled',date:'10/01/2027',chunks:[
      tr('Đếm số truy vấn trên cùng request để phân biệt N+1 với truy vấn đơn chậm.','Count queries per request to distinguish N+1 from a single slow query.')]}
  ];
  const stateText={pending:tr('Chờ lập chỉ mục','Pending indexing'),ready:tr('Sẵn sàng','Ready'),error:tr('Lỗi','Failed'),disabled:tr('Đã tắt','Disabled')};
  let edits=load(key,{}), selected, feedback='';
  const open=drawer(get('rag-drawer'));
  const docList=()=>[...external,...seed].map(doc=>({...doc,disabled:[],...edits[doc.id]}));
  const active=()=>docList().find(doc=>doc.id===selected);
  const externalKey='cv-v1-external-sources';
  let external=load(externalKey,[]);
  const externalForm=get('external-source');
  externalForm.addEventListener('submit',event=>{
    event.preventDefault();
    const title=get('external-title').value.trim(), excerpt=get('external-excerpt').value.trim();
    const notice=get('external-feedback');
    let url;
    try {url=new URL(get('external-url').value);}
    catch {notice.textContent=tr('Nhập URL hợp lệ.','Enter a valid URL.');return;}
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password) {
      notice.textContent=tr('Dùng URL HTTP hoặc HTTPS công khai.','Use a public HTTP or HTTPS URL.');return;
    }
    if(external.some(item=>item.url===url.href)) {
      notice.textContent=tr('Đã có nguồn dùng URL này.','A source already uses this URL.');return;
    }
    if(!title||!excerpt||!get('external-approved').checked) {
      notice.textContent=tr('Nhập tên, đoạn mẫu và xác nhận nguồn được phép dùng.','Enter a name and sample excerpt, and confirm the source may be used.');return;
    }
    const item={id:'external-'+crypto.randomUUID(),title,url:url.href,kind:tr('Nguồn ngoài','External source'),state:'pending',
      date:new Date().toLocaleDateString('vi-VN'),chunks:[excerpt]};
    if(!save(externalKey,[item,...external])) {
      notice.textContent=tr('Trình duyệt không lưu được nguồn.','The browser could not save the source.');return;
    }
    external=[item,...external];
    externalForm.reset();
    get('rag-search').value='';
    get('rag-state').value='';
    list();
    notice.textContent=tr('Đã thêm nguồn ngoài. Mở tài liệu để lập chỉ mục mẫu.','External source added. Open the document to simulate indexing.');
  });


  function persist(id,patch) {
    const next={...edits,[id]:{...edits[id],...patch}};
    if (!save(key,next)) return false;
    edits=next;
    return true;
  }
  function list() {
    const all=docList();
    get('rag-summary').replaceChildren(...Object.keys(stateText).map(state=>{
      const node=clone('op-stat');
      text(node,'strong',all.filter(doc=>doc.state===state).length);
      text(node,'span',stateText[state]);
      return node;
    }));
    const query=norm(get('rag-search').value.trim()), state=get('rag-state').value;
    const matches=all.filter(doc=>(!state||doc.state===state)&&norm(doc.title+' '+doc.kind).includes(query));
    get('rag-docs').replaceChildren(...matches.map(doc=>{
      const row=clone('rag-docs-row');
      row.querySelector('button').dataset.id=doc.id;
      text(row,'button',doc.title);
      text(row,'[data-kind]',doc.kind);
      text(row,'[data-state]',stateText[doc.state]);
      row.querySelector('[data-state]').dataset.tone={ready:'success',error:'error',disabled:'warn'}[doc.state];
      text(row,'[data-size]',(doc.chunks.length-doc.disabled.length)+' / '+doc.chunks.length);
      text(row,'[data-updated]',doc.date);
      return row;
    }));
    get('rag-empty').textContent=matches.length?'':tr('Không có tài liệu phù hợp.','No matching documents.');
  }
  function details() {
    const doc=active();
    if(!doc) return;
    const dialog=get('rag-drawer');
    text(dialog,'[data-title]',doc.title);
    text(dialog,'[data-doc-info]',doc.kind+' · '+stateText[doc.state]+' · '+(doc.state==='error'?
      tr('Lần lập chỉ mục mẫu trước bị gián đoạn.','The previous demo index run was interrupted.'):
      tr('Nguồn công khai','Public source')));
    const original=get('rag-source-url');
    original.hidden=!doc.url;
    if(doc.url) original.href=doc.url;
    else original.removeAttribute('href');
    get('toggle-doc').textContent=doc.state==='disabled'?tr('Bật tài liệu','Enable document'):tr('Tắt tài liệu','Disable document');
    get('reindex').disabled=doc.state==='disabled';
    get('rag-feedback').textContent=feedback;
    get('rag-chunks').replaceChildren(...doc.chunks.map((chunk,index)=>{
      const node=clone('rag-chunk');
      const control=node.querySelector('input');
      control.value=index;
      control.checked=!doc.disabled.includes(index);
      text(node,'strong',tr('Đoạn ','Chunk ')+(index+1));
      text(node,'p',chunk);
      return node;
    }));
  }
  function runTest() {
    const tokens=[...new Set(norm(get('rag-query').value).split(/[^a-z0-9]+/).filter(word=>word.length>2))];
    const hits=docList().filter(doc=>doc.state==='ready').flatMap(doc=>doc.chunks.map((body,i)=>({
      doc,body,i,match:tokens.filter(word=>norm(body+' '+doc.title).includes(word)).length
    })).filter(item=>!doc.disabled.includes(item.i)&&item.match));
    hits.sort((a,b)=>b.match-a.match);
    const shown=hits.slice(0,Number(get('rag-top').value));
    get('rag-results').replaceChildren(...shown.map(hit=>{
      const row=clone('rag-result');
      text(row,'strong',hit.doc.title+' · '+tr('Đoạn ','Chunk ')+(hit.i+1));
      text(row,'span',hit.match+tr(' từ khóa khớp',' matching keywords'));
      text(row,'p',hit.body);
      return row;
    }));
    get('rag-status').textContent=shown.length?shown.length+tr(' kết quả mẫu',' demo results'):
      tr('Không tìm thấy đoạn phù hợp trong tài liệu đang bật và đã lập chỉ mục.','No matching chunks in enabled, indexed documents.');
  }
  function edit(patch,notice) {
    feedback=persist(selected,patch)?notice:tr('Không lưu được thay đổi mẫu.','Could not save the demo change.');
    details(); list();
    if(get('rag-query').value.trim())runTest();
  }
  for(const id of ['rag-search','rag-state'])get(id).addEventListener('input',list);
  get('rag-docs').addEventListener('click',event=>{
    const button=event.target.closest('[data-id]');
    if(!button)return;
    selected=button.dataset.id;feedback='';details();open(button);
  });
  get('reindex').addEventListener('click',()=>edit({state:'ready',date:new Date().toLocaleDateString('vi-VN')},tr('Đã lập chỉ mục lại trong bản mẫu.','Demo reindex completed.')));
  get('toggle-doc').addEventListener('click',()=>{
    const doc=active(), enabled=doc.state==='disabled';
    edit(enabled?{state:doc.beforeDisable||'ready'}:{state:'disabled',beforeDisable:doc.state},tr('Đã cập nhật phạm vi truy xuất mẫu.','Demo retrieval scope updated.'));
  });
  get('rag-chunks').addEventListener('change',event=>{
    const input=event.target.closest('[data-chunk]');
    if(!input)return;
    const doc=active(),index=Number(input.value);
    edit({disabled:input.checked?doc.disabled.filter(item=>item!==index):[...doc.disabled,index]},tr('Đã cập nhật đoạn nguồn.','Chunk updated.'));
    get('rag-chunks').querySelector('[value="'+index+'"]')?.focus();
  });
  get('rag-test').addEventListener('submit',event=>{event.preventDefault();runTest();});
  list();
})();
