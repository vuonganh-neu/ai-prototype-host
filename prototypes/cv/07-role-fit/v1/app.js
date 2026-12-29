const library = [
 {pattern:/\bjava\b|spring(?: boot)?/i, description:cvText('Java and Spring backend delivery since 2015.'), href:'../../03-resume/v1/index.html#experience'},
 {pattern:/độ trễ|hiệu năng sql|tối ưu truy vấn|latency|sql performance|query optimi[sz]ation|n\+1|indexing/i, description:cvText('Vinasoy dealer order API latency improved from 30s to 3s.'), href:'../../02-projects/v1/index.html#vinasoy'},
 {pattern:/dẫn dắt|trưởng nhóm|lead(?:ership| a team| developers)|mentor/i, description:cvText('Led backend developers and coordinated technical delivery and QA on OGSC.'), href:'../../02-projects/v1/index.html#ogsc'},
 {pattern:/y tế|phòng khám|bảo hiểm|phân tích nghiệp vụ|healthcare|clinic|insurance|business analysis/i, description:cvText('Jio Health and Wata case evidence in healthcare and insurance.'), href:'../../02-projects/v1/index.html#domain-analysis'},
 {pattern:/\bai\b|llm|agent.?assisted/i, description:cvText('Designed and applied human-governed AI delivery across four projects.'), href:'../../04-writing/v1/index.html#ai-delivery'},
 {pattern:/microservices|redis streams?|idempotency|outbox/i, description:cvText('Telebot uses Redis Streams, REST, outbox and idempotency.'), href:'../../02-projects/v1/index.html#telebot'},
];

const jd=document.getElementById('jd');
const role=document.getElementById('role');
const status=document.getElementById('input-status');
const request=document.getElementById('request');
const dialog=document.getElementById('request-dialog');
const result=document.getElementById('request-status');
const output=document.getElementById('findings');
const basis=document.getElementById('basis');
const score=document.getElementById('score');
let comparison=null;
let uploadSerial=0;
const hint = document.getElementById('request-hint');

function invalidate() {
  comparison=null;
  output.replaceChildren();
  request.hidden=true;
  score.textContent=cvText('Compare the updated JD to see evidence.');
  result.textContent='';
  basis.textContent='';
  hint.hidden = CVAccount.authenticated();
  persistInput();
}

jd.addEventListener('input',invalidate);
role.addEventListener('input',invalidate);
document.getElementById('sample').addEventListener('click',()=>{
  uploadSerial+=1;
  role.value='Senior Backend Engineer · sample';
  jd.value=['Java and Spring Boot','SQL performance and indexing','Lead developers','Agent-assisted delivery','Production model fine-tuning'].join('\n');
  status.textContent=cvText('Sample JD loaded.');
  invalidate();
});
document.getElementById('jd-file').addEventListener('change',async(event)=>{
  const serial=++uploadSerial;
  const file=event.target.files[0];
  if(!file) return;
  if(!/\.txt$/i.test(file.name) || file.size>32000) {
    status.textContent=cvText('Choose a .txt file under 32 KB or paste the text.');
    return;
  }
  try {
    const text=await file.text();
    if(serial!==uploadSerial) return;
    jd.value=text.slice(0,8000);
    status.textContent=text.length>8000 ? cvText('Loaded first 8,000 characters. Review before comparing.') : cvText('JD text loaded locally.');
    invalidate();
  } catch {
    if(serial===uploadSerial) status.textContent=cvText('Could not read the file. Paste the JD text to continue.');
  }
});
document.getElementById('jd-form').addEventListener('submit',event=>{
  event.preventDefault();
  const lines=[...new Set(jd.value.split(/\n/).map(line=>line.trim()).filter(Boolean))];
  if(!lines.length || !role.value.trim()) {
    status.textContent=cvText('Enter a role title and at least one requirement.');
    return;
  }
  const rows=lines.map(line=>{
    const matches=library.filter(item=>item.pattern.test(line));
    // Treat composite and ambiguous requirements as partial evidence.
    const uncertain=/(?:fine.tun|years?|or equivalent|certif|\band\b|\/)/i.test(line);
    const state=matches.length ? (uncertain ? 'Partial evidence' : 'Evidence found') : 'Needs confirmation';
    const evidence=matches[0];
    const node=document.getElementById('finding-template').content.cloneNode(true);
    node.querySelector('[data-state]').textContent=cvText(state);
    node.querySelector('[data-requirement]').textContent=line;
    node.querySelector('[data-evidence]').textContent=evidence ? evidence.description : cvText('The current CV has no mapped evidence for this requirement.');
    if(evidence) {
      const link=node.querySelector('[data-link]');
      link.href=cvLocalizedHref(evidence.href);
      link.hidden=false;
    }
    return {node,state};
  });
  const found=rows.filter(row=>row.state==='Evidence found').length;
  const partial=rows.filter(row=>row.state==='Partial evidence').length;
  const number=Math.round(100*(found+.5*partial)/rows.length);
  comparison={number,role:role.value.trim(),requirements:jd.value.trim()};
  output.replaceChildren(...rows.map(row=>row.node));
  score.textContent=number+cvText('% demo evidence coverage');
  basis.textContent=found+cvText(' supported · ')+partial+cvText(' partial · ')+(rows.length-found-partial)+cvText(' needs confirmation. Each line has equal weight; partial evidence counts as half.');
  request.hidden=number === 0 || !CVAccount.authenticated();
  hint.hidden=CVAccount.authenticated() || number === 0;
  persistInput(true);
  result.textContent='';
  status.textContent=cvText('Comparison complete.');
});

const account = window.CVAccount;
const form = dialog.querySelector('#exchange-form');
const sendRequest = form.querySelector('button[type=submit]');
const attachment = document.getElementById('exchange-file');
const viRequest = document.documentElement.lang === 'vi';
const requestCopy = (vi, en) => viRequest ? vi : en;
const scopeKey = 'cv-editorial-jd';
const savedRequests = document.getElementById('saved-requests');
let restoring = false;

function showRequests() {
  const records = account.authenticated() ? account.load('cv-editorial-own-requests', []) : [];
  savedRequests.hidden = !account.authenticated();
  const list = savedRequests.querySelector('ul');
  list.replaceChildren(...records.map(record => {
    const item = document.createElement('li');
    item.textContent = record.role + ' · ' + record.email + ' · ' + record.attachmentName
      + (record.preferredSlot ? ' · ' + record.preferredSlot : '');
    return item;
  }));
  savedRequests.querySelector('p').hidden = Boolean(records.length);
}
function persistInput(compared = false) {
  if (!restoring) account.save(scopeKey, {role:role.value, requirements:jd.value, compared});
}
function restoreInput() {
  if (dialog.open) dialog.close();
  form.reset();
  restoring = true;
  const data = account.load(scopeKey, {});
  role.value = data.role || '';
  jd.value = data.requirements || '';
  document.getElementById('jd-file').value = '';
  invalidate();
  if (data.compared && role.value && jd.value) document.getElementById('jd-form').requestSubmit();
  restoring = false;
  status.textContent = '';
  showRequests();
}
function requestSignature(item) {
  return JSON.stringify([item.role, item.requirements, item.email.toLowerCase(), item.preferredSlot, item.message, item.attachmentName]);
}
request.addEventListener('click', () => {
  if (comparison?.number > 0 && account.authenticated()) {
    form.reset();
    form.querySelector('[role=status]').textContent = '';
    dialog.showModal();
  }
});
dialog.addEventListener('close', () => {
  if (!request.hidden) (request.disabled ? result : request).focus();
});
document.getElementById('cancel-exchange').addEventListener('click', () => dialog.close());
attachment.addEventListener('change', () => attachment.setCustomValidity(''));
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!account.authenticated() || !comparison?.number || sendRequest.disabled) return;
  const inputs = new FormData(form);
  const file = attachment.files[0];
  if (!file || !/\.(pdf|docx|txt)$/i.test(file.name) || file.size > 5 * 1024 * 1024 || !file.size) {
    attachment.setCustomValidity(requestCopy('Chọn file PDF, DOCX hoặc TXT có nội dung, tối đa 5 MB.', 'Choose a nonempty PDF, DOCX or TXT file up to 5 MB.'));
    attachment.reportValidity();
    return;
  }
  const item = {...comparison, email:String(inputs.get('email')).trim(), message:String(inputs.get('message')).trim(),
    preferredSlot:String(inputs.get('slot')), attachmentName:file.name};
  const signature = requestSignature(item);
  const jobs = window.CVJobs;
  const accountWasSignedIn = account.authenticated();
  const id = 'request-' + Date.now();
  const note = form.querySelector('[role=status]');
  if (jobs.load().some(job => job.signature === signature)) {
    note.textContent = requestCopy('Đã có yêu cầu mẫu giống yêu cầu này.', 'This demo request already exists.');
    return;
  }
  sendRequest.disabled = true;
  try {
    await window.CVFiles.save(id, file);
    if (!accountWasSignedIn || !account.authenticated()) {
      await window.CVFiles.remove(id);
      return;
    }
    const record = {...item, id, origin:'Recruiter request', stage:'New', signature,
      events:['Created from the public role comparison']};
    const requests = account.load('cv-editorial-own-requests', []);
    const rows = jobs.load();
    if (rows.some(job => job.signature === signature)) {
      await window.CVFiles.remove(id);
      note.textContent = requestCopy('Đã có yêu cầu mẫu giống yêu cầu này.', 'This demo request already exists.');
      return;
    }
    if (!jobs.save([record, ...rows])) {
      await window.CVFiles.remove(id);
      throw new Error('Store unavailable');
    }
    if (!account.save('cv-editorial-own-requests', [record, ...requests])) {
      jobs.save(rows);
      await window.CVFiles.remove(id);
      throw new Error('Store unavailable');
    }
    dialog.close();
    result.textContent = requestCopy('Đã lưu yêu cầu mẫu. Lịch đề xuất đang chờ chủ hồ sơ xác nhận.', 'Demo request saved. The proposed time is pending confirmation.');
    result.focus();
    showRequests();
  } catch {
    note.textContent = requestCopy('Không lưu được yêu cầu. Kiểm tra bộ nhớ trình duyệt và thử lại.', 'The request could not be saved. Check browser storage and try again.');
  } finally {
    sendRequest.disabled = false;
  }
});
window.addEventListener('cv-account-changed', restoreInput);
restoreInput();
