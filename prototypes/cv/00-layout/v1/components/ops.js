(() => {
  const vi = document.documentElement.lang === 'vi';
  const tr = (v,e) => vi ? v : e;
  const get = id => document.getElementById(id);
  const clone = id => get(id).content.cloneNode(true);
  const text = (node, selector, value) => node.querySelector(selector).textContent = value ?? '—';
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key,JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function drawer(dialog) {
    let trigger;
    dialog.addEventListener('close', () => {
      const fallback=trigger?.dataset.id
        ? [...document.querySelectorAll('button[data-id]')].find(button=>button.dataset.id===trigger.dataset.id&&!button.closest('[hidden]'))
        : null;
      if (trigger?.isConnected&&!trigger.closest('[hidden]'))trigger.focus();
      else (fallback||document.querySelector('main h1'))?.focus();
    });
    return button => {
      trigger = button;
      if (!dialog.open) dialog.showModal();
    };
  }
  function board(target, stages, records, stageOf, titleOf, subOf) {
    target.replaceChildren(...stages.map(([key,label]) => {
      const column = clone('op-column');
      const tasks = records.filter(record=>stageOf(record)===key);
      text(column,'h2',label+' · '+tasks.length);
      for (const record of tasks) {
        const node = clone('op-task');
        node.querySelector('button').dataset.id = record.id;
        text(node,'strong',titleOf(record));
        text(node,'small',subOf(record));
        column.querySelector('div').append(node);
      }
      return column;
    }));
  }
  window.CVOps = {vi,tr,get,clone,text,norm,load,save,drawer,board};
})();
