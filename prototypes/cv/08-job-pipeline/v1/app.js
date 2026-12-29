const jobs=window.CVJobs;
const get=id=>document.getElementById(id);
let selected=null;
const {tr: jobText,norm: jobNorm,board: showJobBoard,drawer: setupJobDrawer} = CVOps;
const jobDrawer = get('job-drawer');
const openJobDrawer = setupJobDrawer(jobDrawer);
let boardView = false;
const jobStages = [...get('stage').options].map(option=>[option.value,option.textContent]);
const stageName = stage => jobStages.find(([key])=>key===stage)?.[1] || cvText(stage);
function jobStage(job) {
  return {Preparing:'Review','Awaiting reply':'Applied',Interview:'First interview'}[job.stage] || job.stage;
}
function redrawBoard(records) {
  get('job-list-panel').hidden = boardView;
  get('job-board').hidden = !boardView;
  if (boardView) {
    showJobBoard(get('job-board'),jobStages,records,jobStage,job=>job.role,
      job=>[job.company,job.due||job.preferredSlot].filter(Boolean).join(' · '));
  }
}
function jobProgress(job) {
  const scope = get('job-progress');
  scope.replaceChildren(...jobStages.filter(([stage])=>stage!=='Closed').map(([stage,name])=>{
    const item = document.createElement('li');
    item.textContent=name;
    if (stage===jobStage(job))item.setAttribute('aria-current','step');
    return item;
  }));
  get('job-company').textContent=job.company||jobText('Chưa bổ sung công ty','Company pending');
  get('job-due').value=job.due||'';
  get('job-task').value=job.task||'';
}

get('job-search').addEventListener('input',redraw);
get('job-view').addEventListener('click',()=>{
  boardView=!boardView;
  get('job-view').setAttribute('aria-pressed',String(boardView));
  get('job-view').textContent=boardView?jobText('Xem danh sách','List view'):jobText('Xem bảng tiến độ','Board view');
  redraw();
});
get('job-board').addEventListener('click',event=>{
  const button=event.target.closest('[data-id]');
  if(button)chooseJob(button);
});
get('job-plan').addEventListener('submit',event=>{
  event.preventDefault();
  change(job=>{
    job.due=get('job-due').value;
    job.task=get('job-task').value.trim();
    job.events.unshift(jobText('Cập nhật hạn và việc tiếp theo','Updated due date and next action'));
  });
  get('job-plan-status').textContent=jobText('Đã lưu kế hoạch mẫu.','Demo plan saved.');
});


function current() { return jobs.load().find(job=>job.id===selected); }
function change(update) {
  const records=jobs.load();
  const job=records.find(row=>row.id===selected);
  if(!job) return;
  update(job);
  jobs.save(records);
  redraw();
}
function redraw() {
  const records=jobs.load();
  const query=jobNorm(get('job-search').value.trim());
  const filter=get('stage-filter').value;
  const filtered=records.filter(job=>(!filter||filter===jobStage(job)) &&
    jobNorm([job.role,job.company,job.email,job.requirements].join(' ')).includes(query));
  redrawBoard(filtered);
  get('jobs').replaceChildren(...filtered.map(job=>{
    const node=get('job-template').content.cloneNode(true);
    const button=node.querySelector('button');
    button.dataset.id=job.id;
    button.setAttribute('aria-pressed',String(job.id===selected));
    button.querySelector('strong').textContent=job.role;
    node.querySelector('[data-company]').textContent=job.company?' · '+job.company:'';
    node.querySelector('[data-stage]').textContent=stageName(jobStage(job));
    node.querySelector('[data-due]').textContent=job.due||job.preferredSlot||'—';
    node.querySelector('[data-task]').textContent=job.task||job.next||'—';
    return node;
  }));
  get('queue-status').textContent=filtered.length ? filtered.length+cvText(' opportunities') : cvText('No jobs in this stage.');
  const job=current();
  get('job-detail').hidden=!job;
  if(!job) return;
  get('job-origin').textContent=cvText(job.origin);
  get('job-drawer-title').textContent=job.role;
  jobProgress(job);
  get('job-jd').textContent=job.requirements;
  get('recruiter-contact').hidden=!job.email;
  get('recruiter-email').textContent=job.email || '';
  get('recruiter-slot').textContent=job.preferredSlot || '—';
  get('recruiter-message').textContent=job.message || '—';
  get('get-attachment').hidden=!job.attachmentName;
  get('get-attachment').textContent=job.attachmentName || '';
  get('attachment-status').textContent='';
  get('job-score').textContent=job.score===null?cvText('No comparison recorded'):job.score+cvText('% demo evidence coverage');
  get('stage').value=jobStage(job);
  get('appointment').textContent=job.appointment ? cvText('Confirmed in demo: ')+job.appointment : cvText('No confirmed appointment.');
  get('draft-state').textContent=job.draft ? job.draft+cvText(' · saved locally; no email sent.') : cvText('No saved draft.');
  get('next-action').textContent=job.next || cvText('Review requirements and decide the next step.');
  get('history').replaceChildren(...job.events.map(event=>{
    const node=get('history-template').content.cloneNode(true);
    const labels = [
      ['Owner changed stage to ', 'Chủ website đổi trạng thái sang '],
      ['Owner confirmed interview: ', 'Chủ website xác nhận lịch: '],
    ];
    const label = labels.find(([prefix]) => event.startsWith(prefix));
    node.firstElementChild.textContent = document.documentElement.lang === 'vi' && label
      ? label[1] + (label[0]==='Owner changed stage to '?stageName(event.slice(label[0].length)):event.slice(label[0].length))
      : cvText(event);
    return node;
  }));
}
function chooseJob(button) {
  const id=button.dataset.id;
  get('job-plan-status').textContent='';
  if(selected!==button.dataset.id) {
    selected=button.dataset.id;
    for(const id of ['extract','confirm-extract','draft-email']) get(id).reset();
    get('confirm-extract').hidden=true;
    const active=current();
    if(active?.draftBody) {
      get('email-body').value=active.draftBody;
      get('email-to').value=active.draftRecipient;
      get('email-type').value=active.draftPurpose;
    }
  }
  redraw();
  const trigger=(boardView?get('job-board'):get('jobs')).querySelector('[data-id="'+CSS.escape(id)+'"]') || get('job-view');
  openJobDrawer(trigger);
  get('job-drawer-title').focus();
}
get('jobs').addEventListener('click',event=>{
  const button=event.target.closest('[data-id]');
  if(button)chooseJob(button);
});
get('stage-filter').addEventListener('change',redraw);
get('stage').addEventListener('change',event=>{
  const stage=event.target.value;
  change(job=>{job.stage=stage;job.events.unshift('Owner changed stage to '+stage);});
});
get('sample-email').addEventListener('click',()=>{
  get('mail').value='Thanks for the application. Can you join a backend technical interview?\nInterview: 2027-01-14 10:30\nTimezone: Asia/Ho_Chi_Minh\nAction: Reply to confirm the slot.';
});
get('extract').addEventListener('submit',event=>{
  event.preventDefault();
  const text=get('mail').value;
  const interview=text.match(/^Interview:\s*(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/mi);
  const zone=text.match(/^Timezone:\s*([^\r\n]+)/mi);
  const action=text.match(/^Action:\s*([^\r\n]+)/mi);
  get('start').value=interview?interview[1]+'T'+interview[2]:'';
  const matchedZone=[...get('zone').options].some(option=>option.value===zone?.[1].trim());
  get('zone').value=matchedZone?zone[1].trim():'';
  get('next-step').value=action ? action[1].trim().slice(0,250) : '';
  const excerpts=[interview?.[0],zone?.[0],action?.[0]].filter(Boolean);
  get('evidence').textContent=excerpts.length ? cvText('Source lines:\n')+excerpts.join('\n') : cvText('No labeled evidence found. Review the email and enter any confirmed details manually.');
  get('confirm-extract').hidden=false;
});
get('confirm-extract').addEventListener('submit',event=>{
  event.preventDefault();
  const date=get('start').value.replace('T',' ');
  const zone=get('zone').value;
  if(!date || !zone) return;
  change(job=>{
    job.appointment=date+' '+zone;
    job.next=get('next-step').value.trim()||cvText('Confirm the interview with the recruiter.');
    if(['New','Review','Applied'].includes(jobStage(job)))job.stage='First interview';
    job.events.unshift('Owner confirmed interview: '+job.appointment);
  });
  get('confirm-extract').hidden=true;
});
get('draft-email').addEventListener('submit',event=>{
  event.preventDefault();
  const recipient=get('email-to').value;
  const purpose=get('email-type').value;
  const body=get('email-body').value.trim();
  if(!body) return;
  change(job=>{
    job.draft=purpose+' draft for '+recipient;
    job.draftBody=body;
    job.draftRecipient=recipient;
    job.draftPurpose=purpose;
    job.next=cvText('Review the recipient, message and any attachment before email delivery.');
    job.events.unshift('Saved '+purpose.toLowerCase()+' email draft');
  });
});
window.addEventListener('storage',event=>{if(event.key===jobs.key) redraw();});
redraw();

get('get-attachment').addEventListener('click', async () => {
  const job = current();
  if (!job?.attachmentName) return;
  try {
    const file = await window.CVFiles.read(job.id);
    if (!file) throw new Error('Attachment unavailable');
    const link = document.createElement('a');
    const url = URL.createObjectURL(file);
    link.href = url;
    link.download = job.attachmentName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    get('attachment-status').textContent = document.documentElement.lang === 'vi'
      ? 'Tệp mẫu không còn trong trình duyệt.' : 'The sample attachment is no longer in this browser.';
  }
});
