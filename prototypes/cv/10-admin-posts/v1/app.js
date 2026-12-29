(() => {
  const blog = window.CVBlog;
  const vi = blog.language === 'vi';
  const say = (v, e) => vi ? v : e;
  const get = id => document.getElementById(id);
  const form = get('post-editor');
  const message = get('editor-status');
  const editLanguage = get('post-language');
  let records = [], selected = null, working, dirty = false;

  function status(text) { message.textContent = text; }
  function current() { return records.find(item => item.id === selected); }

  const stageOf = record => record.schedule ? 'scheduled' : record.live ? 'published' : 'draft';
  const stageText = {scheduled:say('Đã hẹn giờ','Scheduled'),published:say('Đã xuất bản','Published'),draft:say('Bản nháp','Draft')};
  const workspace=get('editor-workspace'), articleList=get('editor-list-view'), tabs=get('post-tabs');
  let returnId = '';
  let insertion = {start:0,end:0};
  const body=get('post-markdown');
  function rememberInsertion() {insertion={start:body.selectionStart,end:body.selectionEnd};}
  for(const event of ['input','select','blur'])body.addEventListener(event,rememberInsertion);
  const library=CVMedia.init(workspace.querySelector('[data-media-root=post-library]'),async(item,alt)=>{
    const draft=working,language=editLanguage.value;
    const url=await CVMedia.dataURL(item);
    if(working!==draft||workspace.hidden||language!==editLanguage.value)return false;
    working.media[item.id]=url;
    body.setRangeText('\n!['+alt+'](media:'+item.id+')\n',insertion.start,insertion.end,'end');
    rememberInsertion();
    dirty=true;readFields();preview();
    CVTabs.select(tabs,'post-tabs-editor-write-tab');
    body.focus();
    status(say('Đã chèn ảnh từ thư viện.','Image inserted from the library.'));
  });

  function readFields() {
    working.title[editLanguage.value] = get('post-title').value.trim();
    working.summary[editLanguage.value] = get('post-summary').value.trim();
    working.body[editLanguage.value] = get('post-markdown').value.trim();
    working.topic = get('editor-topic').value.trim();
    working.tags = [...new Set(get('editor-tags').value.split(',').map(tag=>tag.trim()).filter(Boolean))].slice(0,10);
  }

  function showFields() {
    get('post-title').value = working.title[editLanguage.value] || '';
    get('post-summary').value = working.summary[editLanguage.value] || '';
    get('post-markdown').value = working.body[editLanguage.value] || '';
    body.setSelectionRange(body.value.length,body.value.length);
    rememberInsertion();
    get('editor-topic').value = working.topic || '';
    get('editor-tags').value = (working.tags || []).join(', ');
    preview();
  }

  function preview() {
    const language = editLanguage.value;
    get('preview-post-title').textContent = working.title[language] || say('Chưa có tiêu đề', 'Untitled');
    get('preview-post-summary').textContent = working.summary[language] || '';
    blog.render(get('preview-post-body'), working.body[language] || '', working.media);
  }

  function list() {
    const template = get('editor-row');
    const byState = get('editor-filter').value;
    const byTopic = get('editor-category-filter').value;
    const byTag = get('editor-tag-filter').value;
    const q = CVOps.norm(get('editor-search').value.trim());
    const topics = new Set(records.map(row=>row.draft.topic).filter(Boolean));
    const tags = new Set(records.flatMap(row=>row.draft.tags||[]));
    for (const [id,values,previous,label] of [
      ['editor-category-filter',topics,byTopic,say('Mọi chuyên mục','All categories')],
      ['editor-tag-filter',tags,byTag,say('Mọi thẻ','All tags')]
    ]) {
      get(id).replaceChildren(new Option(label,''),...[...values].sort().map(value=>new Option(value,value)));
      if(values.has(previous))get(id).value=previous;
    }
    const filtered = records.filter(record => (!byState||stageOf(record)===byState)
      &&(!byTopic||record.draft.topic===byTopic)&&(!byTag||record.draft.tags?.includes(byTag))
      &&CVOps.norm([record.draft.title.vi,record.draft.title.en,record.draft.topic,...(record.draft.tags||[])].join(' ')).includes(q));
    get('owner-post-list').replaceChildren(...filtered.map(record => {
      const row = template.content.cloneNode(true);
      const button = row.querySelector('button');
      button.dataset.id = record.id;
      row.firstElementChild.dataset.selected = String(record.id===selected);
      row.querySelector('strong').textContent = blog.getText(record.draft.title) || record.draft.title.vi || record.draft.title.en || say('Bài chưa đặt tên','Untitled article');
      row.querySelector('[data-category]').textContent = record.draft.topic || '—';
      row.querySelector('[data-tags]').textContent = (record.draft.tags || []).join(', ') || '—';
      const badge = row.querySelector('[data-state]');
      const state=stageOf(record);
      badge.dataset.tone = state==='published'?'success':state==='scheduled'?'warn':'';
      const changed=record.live && record.pendingChanges;
      badge.textContent = stageText[state]+(changed&&state!=='scheduled'?say(' · Có nháp mới',' · Draft changes'):'');
      row.querySelector('[data-schedule]').textContent = record.schedule ? new Intl.DateTimeFormat(blog.language,{dateStyle:'medium',timeStyle:'short',timeZone:record.schedule.zone}).format(new Date(record.schedule.at))+' '+record.schedule.zone : '—';
      return row;
    }));
    get('post-count').textContent=filtered.length?filtered.length+say(' bài viết',' articles'):say('Không có bài phù hợp.','No matching articles.');
    get('unpublish-post').hidden = !current()?.live;
    get('cancel-schedule').hidden = !current()?.schedule;
  }

  function choose(record, trigger) {
    if (dirty && !confirm(say('Bỏ các chỉnh sửa chưa lưu?', 'Discard unsaved changes?'))) return;
    selected = record?.id || null;
    working = record ? structuredClone(record.draft) : {
      id: 'post-' + Date.now(), topic: 'AI', title: {}, summary: {}, body: {}, media: {}
    };
    working.media ||= {};
    dirty = false;
    form.hidden = false;
    get('schedule-date').value=record?.schedule?.local || '';
    get('schedule-zone').value=record?.schedule?.zone || 'Asia/Ho_Chi_Minh';
    get('editor-title').textContent=record?say('Sửa bài viết','Edit article'):say('Bài viết mới','New article');
    returnId=trigger?.dataset.id||'';
    workspace.hidden=false;
    articleList.hidden=true;
    CVTabs.select(tabs,'post-tabs-editor-write-tab');
    library.refresh();
    get('editor-title').focus();
    editLanguage.value = blog.language;
    showFields();
    list();
    status('');
  }

  function commit(operation) {
    readFields();
    const original = current();
    if (operation === 'publish' || operation === 'schedule') {
      const incomplete = ['vi','en'].find(language => !working.title[language] || !working.body[language] || !working.summary[language]);
      if (incomplete || !working.topic) {
        status(say('Điền chủ đề, tiêu đề, tóm tắt và nội dung ở cả VI và EN trước khi xuất bản.', 'Complete topic, title, summary and body in both VI and EN before publishing.'));
        return;
      }
    }
    if (operation === 'save' && !Object.values(working.title).some(Boolean)) {
      status(say('Nhập tiêu đề để lưu bản nháp.', 'Enter a title to save the draft.'));
      return;
    }
    let schedule=operation==='save' ? original?.schedule || null : null;
    if(operation==='schedule') {
      const local=get('schedule-date').value, zone=get('schedule-zone').value;
      const offset={'Asia/Ho_Chi_Minh':'+07:00','Asia/Singapore':'+08:00',UTC:'Z'}[zone];
      const at=Date.parse(local+offset);
      if (!local||!offset||!Number.isFinite(at)||at<=Date.now()) {
        status(say('Chọn ngày giờ trong tương lai và kiểm tra múi giờ.','Choose a future date and check the time zone.'));
        CVTabs.select(tabs,'post-tabs-editor-publish-tab');
        get('schedule-date').focus();
        return;
      }
      schedule={at,local,zone,post:structuredClone(working)};
    }
    const record={id:working.id,draft:structuredClone(working),
      live:operation==='publish'?structuredClone(working):original?.live||null,schedule,
      pendingChanges:operation==='save'&&Boolean(original?.live)&&JSON.stringify(working)!==JSON.stringify(original.live)};
    const next = original ? records.map(item => item.id === record.id ? record : item) : [record, ...records];
    if (!blog.save(next)) {
      status(say('Không lưu được. Kiểm tra bộ nhớ trình duyệt hoặc giảm số ảnh.', 'Could not save. Check browser storage or use fewer images.'));
      return;
    }
    records = next;
    selected = record.id;
    dirty = false;
    list();
    if(operation==='schedule') {
      status(say('Đã hẹn giờ mẫu. Blog kiểm tra thời điểm khi mở lại.','Demo schedule saved. The blog checks the time when opened.'));
      return;
    }
    status(operation === 'publish' ? say('Đã xuất bản mẫu sang Blog.', 'Published to the demo blog.') : say('Đã lưu nháp trên trình duyệt.', 'Draft saved in this browser.'));
  }

  get('new-post').addEventListener('click', event => choose(null,event.currentTarget));
  get('owner-post-list').addEventListener('click', event => {
    const id = event.target.closest('[data-id]')?.dataset.id;
    if (id) choose(records.find(record => record.id === id),event.target.closest('[data-id]'));
  });
  editLanguage.addEventListener('change', showFields);
  form.addEventListener('input', event => {
    if (event.target.closest('[data-media-root]')||event.target.matches('#post-language, #schedule-date, #schedule-zone')) return;
    dirty = true;
    readFields();
    preview();
    status('');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    commit(event.submitter?.value || 'save');
  });
  get('unpublish-post').addEventListener('click', () => {
    if (!current()?.live || !confirm(say('Gỡ bài khỏi blog công khai?', 'Remove this article from the public blog?'))) return;
    const next = records.map(item => item.id === selected ? {...item, live: null, schedule: null, pendingChanges: false} : item);
    if (!blog.save(next)) return status(say('Không gỡ được bài trên trình duyệt này.', 'The article could not be unpublished.'));
    records = next;
    list();
    status(say('Đã gỡ bài. Bản nháp vẫn còn.', 'Unpublished. The draft is still available.'));
  });
  get('cancel-schedule').addEventListener('click',()=>{
    const next=records.map(record=>record.id===selected?{...record,schedule:null}:record);
    if(!blog.save(next))return status(say('Không hủy được lịch đăng.','Could not cancel the schedule.'));
    records=next;
    list();
    status(say('Đã hủy lịch, bản nháp vẫn được giữ.','Schedule cancelled. The draft was kept.'));
  });
  for(const id of ['editor-search','editor-filter','editor-category-filter','editor-tag-filter'])get(id).addEventListener('input',list);
  get('close-editor').addEventListener('click',()=>{
    if(dirty&&!confirm(say('Đóng và bỏ các thay đổi chưa lưu?','Close and discard unsaved changes?')))return;
    dirty=false;
    workspace.hidden=true;
    articleList.hidden=false;
    const returnTo=returnId ? get('owner-post-list').querySelector('[data-id="'+CSS.escape(returnId)+'"]') : get('new-post');
    (returnTo||get('editor-search')).focus();
  });

  blog.read(get('owner-post-list').dataset.source).then(data => {
    records = data;
    list();

  }).catch(() => status(say('Không tải được danh sách bài.', 'Could not load the article list.')));
})();
