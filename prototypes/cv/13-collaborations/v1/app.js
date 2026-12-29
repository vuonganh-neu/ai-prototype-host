(() => {
  const {tr,get,clone,text,norm,load,save,drawer,board} = CVOps;
  const key='cv-ops-partners';
  const seed=[
    {id:'p1',title:tr('Tự động hóa báo cáo tuần','Weekly reporting automation'),org:'Mây Studio',stage:'discovery',priority:'normal',due:'2027-01-18',next:tr('Nhận báo cáo và mẫu dữ liệu','Collect the report and sample input'),description:tr('Đối tác muốn thử tổng hợp báo cáo tuần bằng n8n.','The partner wants to test weekly reporting through n8n.'),source:'Chat website',notes:[]},
    {id:'p2',title:tr('Đồng biên tập bài viết SQL','Co-author a SQL article'),org:'Data Circle',stage:'approval',priority:'high',due:'2027-01-15',next:tr('Duyệt phạm vi và nội dung phản hồi','Review scope and reply draft'),description:tr('Thống nhất outline, minh chứng kỹ thuật và quyền sử dụng ảnh.','Agree on outline, technical evidence and image permissions.'),source:'Email',notes:[]},
    {id:'p3',title:tr('Tích hợp webhook cho đối tác','Partner webhook integration'),org:'River Platform',stage:'new',priority:'normal',due:'2027-01-22',next:tr('Hỏi thêm yêu cầu tích hợp','Request integration requirements'),description:tr('Đề nghị trao đổi tích hợp đồng bộ trạng thái giữa hai hệ thống.','Request to discuss status synchronization across two systems.'),source:'n8n · demo',notes:[]},
    {id:'p4',title:tr('Chia sẻ nội bộ về backend','Internal backend session'),org:'Engineering Meetup',stage:'done',priority:'normal',due:'2027-01-10',next:'—',description:tr('Đã chốt thời lượng và chủ đề.','Duration and topic agreed.'),source:'Email',notes:[]},
  ];
  const stages=[...get('partner-stage').options].map(option=>[option.value,option.textContent]);
  const getStage=value=>stages.find(([key])=>key===value)?.[1]||value;
  const open=drawer(get('partner-drawer'));
  const state=CVConversation;
  let edits=load(key,{}), selected, view=false;
  function list() {
    const thread=state.read();
    const incoming=thread.purpose==='Collaboration'&&thread.state!=='assistant';
    const row={id:thread.requestId||'live',title:tr('Đề nghị từ Hỏi đáp','Request from Q&A'),org:tr('Khách mẫu','Demo visitor'),stage:'new',priority:'normal',due:'',
      next:tr('Xem hội thoại','Review conversation'),description:thread.messages.filter(message=>message.author==='visitor').at(-1)?.text,
      source:'Chat website',live:true,notes:[]};
    return (incoming?[row,...seed]:seed).map(item=>({...item,...edits[item.id]}));
  }
  function redraw() {
    const query=norm(get('partner-search').value.trim()), stage=get('partner-filter').value;
    const shown=list().filter(row=>(!stage||row.stage===stage)&&norm([row.title,row.org,row.next].join(' ')).includes(query));
    get('partner-count').textContent=shown.length?shown.length+tr(' đề nghị',' requests'):tr('Không tìm thấy đề nghị.','No requests found.');
    get('partner-table').hidden=view;
    get('partner-board').hidden=!view;
    get('partner-view').setAttribute('aria-pressed',String(view));
    get('partner-view').textContent=view?tr('Xem danh sách','List view'):tr('Xem bảng tiến độ','Board view');
    if(view) {
      board(get('partner-board'),stages,shown,row=>row.stage,row=>row.title,row=>row.org+' · '+(row.due||'—'));
      return;
    }
    get('partner-list').replaceChildren(...shown.map(row=>{
      const node=clone('partner-list-row');
      node.querySelector('button').dataset.id=row.id;
      text(node,'button',row.title);
      text(node,'[data-org]',' · '+row.org);
      text(node,'[data-state]',getStage(row.stage));
      text(node,'[data-priority]',row.priority==='high'?tr('Cao','High'):tr('Thường','Normal'));
      text(node,'[data-due]',row.due||'—');
      text(node,'[data-next]',row.next||'—');
      return node;
    }));
  }
  function details() {
    const row=list().find(item=>item.id===selected);
    if(!row)return;
    text(get('partner-drawer'),'[data-title]',row.title);
    get('partner-description').textContent=row.description||'—';
    get('partner-source').textContent=row.source;
    get('partner-progress').textContent=getStage(row.stage);
    get('partner-stage').value=row.stage;
    get('partner-priority').value=row.priority;
    get('partner-due').value=row.due;
    get('partner-next').value=row.next;
    get('partner-inbox').hidden=row.source==='n8n · demo';
    get('partner-history').replaceChildren(...(row.notes.length?row.notes:[tr('Đã tiếp nhận bản mẫu.','Demo request received.')]).map(note=>{
      const item=document.createElement('li');item.textContent=note;return item;
    }));
  }
  function choose(event) {
    const button=event.target.closest('[data-id]');
    if(!button)return;
    selected=button.dataset.id;
    get('partner-feedback').textContent='';
    details();open(button);
  }
  for(const id of ['partner-filter','partner-search'])get(id).addEventListener('input',redraw);
  for(const id of ['partner-list','partner-board'])get(id).addEventListener('click',choose);
  get('partner-view').addEventListener('click',()=>{view=!view;redraw();});
  get('partner-edit').addEventListener('submit',event=>{
    event.preventDefault();
    const row=list().find(item=>item.id===selected);
    if(!row)return;
    const values={stage:get('partner-stage').value,priority:get('partner-priority').value,due:get('partner-due').value,next:get('partner-next').value.trim()};
    const updates={...edits,[row.id]:{...values,notes:[tr('Cập nhật: ','Updated: ')+getStage(values.stage)+(values.next?' · '+values.next:''),...row.notes]}};
    if(save(key,updates)) {
      edits=updates;details();redraw();
      get('partner-feedback').textContent=tr('Đã lưu thay đổi.','Changes saved.');
    } else get('partner-feedback').textContent=tr('Không lưu được thay đổi.','Changes could not be saved.');
  });
  window.addEventListener('storage',event=>{if(event.key===state.key){redraw();details();}});
  redraw();
})();
