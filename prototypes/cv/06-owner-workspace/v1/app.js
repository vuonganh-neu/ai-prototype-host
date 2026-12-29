(() => {
  const {tr,get,clone,text,norm,load,save} = CVOps;
  const inbox = CVConversation;
  const key = 'cv-ops-inbox';
  const names = {open:tr('Đang mở','Open'),waiting:tr('Chờ phản hồi','Waiting'),closed:tr('Đã xử lý','Resolved')};
  const seed = [
    {id:'mail-01', name:'Mai Anh · Northstar Labs', email:'mai.anh@example.test', channel:'email', kind:'hiring', subject:tr('Mời trao đổi vòng 1 · Senior Backend','Round 1 invitation · Senior Backend'), messages:[
      {name:'Mai Anh',time:'09:20 · 13/01/2027', body:tr('Chào anh Vũ, em gửi lời mời trao đổi về vai trò Senior Backend. Anh có thể trao đổi 30 phút sáng thứ Năm không?','Hi Vu, I would like to schedule a 30-minute call about a Senior Backend role on Thursday morning.')}], status:'open',unread:true},
    {id:'chat-01', name:'Phúc · Mây Studio', email:'phuc@example.test', channel:'chat', kind:'partner', subject:tr('Hợp tác luồng báo cáo tự động','Automated reporting partnership'), messages:[
      {name:'Phúc',time:'10:40 · 12/01/2027',body:tr('Bên em muốn thử tổng hợp số liệu tuần bằng n8n. Anh có rảnh để cùng xác định phạm vi không?','We would like to try weekly reporting with n8n. Are you available to discuss scope?')},
      {name:'Vu Vuong Anh',time:'11:05 · 12/01/2027',body:tr('Bạn gửi giúp ví dụ đầu vào và báo cáo thường dùng nhé.','Please share a sample input and the report you use today.'),direction:'out'}],status:'waiting',unread:false},
    {id:'mail-02', name:'Linh · Delta Systems', email:'linh@example.test', channel:'email', kind:'hiring', subject:tr('Bài test kỹ thuật · Java Platform','Technical assessment · Java Platform'), messages:[
      {name:'Linh',time:'14:05 · 12/01/2027',body:tr('Em gửi hướng dẫn bài test. Hạn nộp là 17:00 thứ Sáu, giờ Việt Nam.','Here are the assessment instructions. The deadline is Friday at 17:00 Vietnam time.')}],status:'open',unread:true},
    {id:'chat-02', name:'Hà · Khách website', email:'ha@example.test', channel:'chat', kind:'general', subject:tr('Câu hỏi về bài tối ưu SQL','Question about the SQL optimization article'), messages:[
      {name:'Hà',time:'08:40 · 11/01/2027',body:tr('Anh có thể nói thêm về cách kiểm tra số lượng truy vấn không?','Could you say more about counting the queries?')},
      {name:'Vu Vuong Anh',time:'09:12 · 11/01/2027',body:tr('Mình bắt đầu bằng log truy vấn trên cùng một request.','I started with query logs for the same request.'),direction:'out'}],status:'closed',unread:false}
  ];
  let metadata = load(key,{});
  let selected;
  const liveTime = () => new Date().toLocaleString(tr('vi-VN','en-GB'));
  function records() {
    const thread = inbox.read();
    const forwarded = thread.state !== 'assistant';
    const route = thread.purpose === 'Collaboration' ? 'partner' : thread.purpose === 'Hiring' ? 'hiring' : 'general';
    const handoff = {id:thread.requestId || 'public-demo',name:tr('Nhà tuyển dụng mẫu','Demo recruiter'),email:'',channel:'chat',kind:route,subject:cvText(thread.purpose),
      status:'open',unread:true,live:true,messages:thread.messages.filter(message=>message.author!=='ai').map(message=>({
        name:message.author==='owner'?'Vu Vuong Anh':tr('Khách','Visitor'),direction:message.author==='owner'?'out':'in',body:message.text
      }))};
    return (forwarded ? [handoff,...seed] : seed).map(row => {
      const state = metadata[row.id] || {};
      return {...row, ...state,messages:row.messages.concat(state.extra || [])};
    });
  }
  function update(id, values) {
    const next = {...metadata,[id]:{...metadata[id],...values}};
    if (!save(key,next)) return false;
    metadata = next;
    return true;
  }
  function active() {return records().find(row=>row.id===selected);}
  function redraw() {
    const query=norm(get('inbox-search').value.trim()), channel=get('inbox-channel').value, state=get('inbox-filter').value;
    const filtered=records().filter(row=>
      (!channel||row.channel===channel) && (!state||(state==='unread'?row.unread:row.status===state))
      && norm([row.name,row.email,row.subject,...row.messages.map(message=>message.body)].join(' ')).includes(query));
    get('inbox-count').textContent=filtered.length ? filtered.length+tr(' trao đổi',' conversations') : tr('Không tìm thấy trao đổi.','No conversations found.');
    get('inbox-list').replaceChildren(...filtered.map(row=>{
      const item=clone('inbox-item');
      const button=item.querySelector('button');
      button.dataset.id=row.id;
      button.setAttribute('aria-pressed',String(row.id===selected));
      text(item,'strong',row.name);
      text(item,'[data-subject]',row.subject);
      text(item,'[data-meta]',(row.channel==='email'?'Email':'Chat')+' · '+names[row.status]+(row.unread?tr(' · Chưa đọc',' · Unread'):''));
      return item;
    }));
    const row=active();
    get('inbox-thread').hidden=!row;
    get('inbox-context').hidden=!row;
    if (!row) return;
    get('inbox-subject').textContent=row.subject;
    get('inbox-badge').textContent=(row.channel==='email'?'Email':'Chat')+' · '+names[row.status];
    get('inbox-sender').textContent=[row.name,row.email].filter(Boolean).join(' · ');
    get('context-name').textContent=row.name;
    get('context-email').textContent=row.email||'—';
    get('inbox-stage').value=row.status;
    const linked=get('inbox-linked');
    linked.hidden=row.kind==='general';
    linked.href=row.kind==='partner'?linked.dataset.partners:linked.dataset.jobs;
    linked.textContent=row.kind==='partner'?tr('Hợp tác & liên kết','Partnerships'):tr('Yêu cầu tuyển dụng','Recruiting requests');
    get('inbox-transcript').replaceChildren(...row.messages.map(message=>{
      const node=clone('inbox-message');
      node.firstElementChild.dataset.direction=message.direction||'in';
      text(node,'strong',message.name);
      text(node,'small',message.time||'');
      text(node,'p',message.body);
      return node;
    }));
  }
  for (const id of ['inbox-search','inbox-filter','inbox-channel']) get(id).addEventListener('input',redraw);
  get('inbox-list').addEventListener('click',event=>{
    const button=event.target.closest('[data-id]');
    if (!button) return;
    selected=button.dataset.id;
    update(selected,{unread:false});
    get('inbox-reply').reset();
    get('inbox-feedback').textContent='';
    redraw();
    get('inbox-subject').focus();
  });
  get('inbox-stage').addEventListener('change',event=>{
    if (!selected) return;
    const ok=update(selected,{status:event.target.value});
    redraw();
    get('inbox-feedback').textContent=ok?tr('Đã cập nhật trạng thái.','Status updated.'):tr('Không lưu được trạng thái.','Could not save the status.');
  });
  get('inbox-reply').addEventListener('submit',event=>{
    event.preventDefault();
    const row=active(), body=get('reply-body').value.trim(), note=get('reply-mode').value==='note';
    if (!row||!body) return;
    if (row.live&&!note) {
      const thread=inbox.read();
      if ((thread.requestId||'public-demo')!==row.id) return;
      thread.messages.push({author:'owner',text:body});
      thread.state='owner';
      inbox.save(thread);
    } else {
      const extra=metadata[row.id]?.extra||[];
      if (!update(row.id,{extra:[...extra,{name:note?tr('Ghi chú nội bộ','Internal note'):'Vu Vuong Anh',
        time:liveTime(),body,direction:note?'note':'out'}]})) {
        get('inbox-feedback').textContent=tr('Không lưu được phản hồi.','Could not save the response.');
        return;
      }
    }
    get('reply-body').value='';
    redraw();
    get('inbox-transcript').scrollTop=get('inbox-transcript').scrollHeight;
    get('inbox-feedback').textContent=note?tr('Đã lưu ghi chú nội bộ.','Internal note saved.'):
      tr('Đã ghi phản hồi trong bản mẫu.','Response saved in the demo.');
  });
  window.addEventListener('storage',event=>{if(event.key===inbox.key)redraw();});
  redraw();
})();
