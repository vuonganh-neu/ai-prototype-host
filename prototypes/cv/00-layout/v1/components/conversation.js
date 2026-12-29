(() => {
  const key = 'cv-editorial-owner-inbox-v1';
  const privateKey = 'cv-editorial-thread-v1';
  const blank = () => ({state: 'assistant', purpose: 'Hiring', messages: []});
  let last = blank();
  const owner = document.body.dataset.surface === 'owner';
  const account = window.CVAccount;

  function ownerThread() {
    try { return JSON.parse(localStorage.getItem(key)) ?? last; }
    catch { return last; }
  }
  function read() {
    if (owner) return ownerThread();
    const conversation = account.load(privateKey, blank());
    if (account.authenticated() && conversation.state !== 'assistant') {
      const forwarded = ownerThread();
      if (forwarded.requestId === conversation.requestId) return forwarded;
    }
    return conversation;
  }
  function save(thread) {
    if (!owner) account.save(privateKey, thread);
    if (!owner && (!account.authenticated() || thread.state === 'assistant')) return;
    last = thread;
    try { localStorage.setItem(key, JSON.stringify(thread)); } catch { /* The current page still has the demo thread. */ }
  }

  function render(list, template, thread) {
    const nodes = thread.messages.map((message) => {
      const node = template.content.cloneNode(true);
      const row = node.firstElementChild;
      row.dataset.author = message.author;
      row.querySelector('[data-author]').textContent = cvText({visitor: 'Visitor', ai: 'CV assistant', owner: 'Website owner'}[message.author]);
      row.querySelector('[data-message]').textContent = message.author === 'ai' ? cvText(message.text) : message.text;
      const link = row.querySelector('[data-source]');
      if (link && message.source) {
        const source = document.querySelector('[data-source-id="' + message.source + '"]');
        if (source) {
          link.href = source.href;
          link.textContent = source.textContent;
          link.hidden = false;
        }
      }
      return node;
    });
    list.replaceChildren(...nodes);
  }

  window.CVConversation = {key, read, save, render};
})();
