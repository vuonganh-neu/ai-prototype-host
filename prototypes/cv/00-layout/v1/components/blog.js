(() => {
  const key = 'cv-studio-posts-v1';
  const language = document.documentElement.lang === 'vi' ? 'vi' : 'en';
  let original = [];
  const getText = value => value?.[language] ?? value?.en ?? '';
  function load() {
    try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; }
  }
  function save(records) {
    try { localStorage.setItem(key, JSON.stringify(records)); return true; } catch { return false; }
  }
  async function read(source) {
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error(String(response.status));
      original = await response.json();
    } catch (error) {
      if (!load()) throw error;
    }
    const stored=load();
    if(stored) {
      const due=stored.filter(record=>record.schedule?.at<=Date.now());
      if(!due.length)return stored;
      const next=stored.map(record=>due.includes(record)?{...record,live:record.schedule.post,schedule:null,
        pendingChanges:JSON.stringify(record.draft)!==JSON.stringify(record.schedule.post)}:record);
      return save(next)?next:stored;
    }
    return original.map(post=>({id:post.id,draft:post,live:post.demoStatus==='draft'?null:post}));
  }
  function inline(parent, text, media) {
    const expression = /(!?)\[([^\]]+)\]\(([^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
    let position = 0;
    for (const match of text.matchAll(expression)) {
      parent.append(text.slice(position, match.index));
      const [, image, label, target, code, bold] = match;
      let node;
      if (code || bold) {
        node = document.createElement(code ? 'code' : 'strong');
        node.textContent = code || bold;
      } else if (image && /^media:[\w-]+$/.test(target) && /^data:image\/(png|jpeg|webp);base64,/.test(media?.[target.slice(6)] || '')) {
        node = document.createElement('img');
        node.alt = label;
        node.src = media[target.slice(6)];
      } else if (!image && /^https?:\/\//i.test(target)) {
        node = document.createElement('a');
        node.href = target;
        node.textContent = label;
      }
      parent.append(node || match[0]);
      position = match.index + match[0].length;
    }
    parent.append(text.slice(position));
  }
  function render(container, markdown, media = {}) {
    container.replaceChildren();
    let list, code;
    for (const line of markdown.split(/\r?\n/)) {
      if (line.startsWith('```')) {
        if (code) { code = null; continue; }
        const pre = document.createElement('pre');
        code = pre.appendChild(document.createElement('code'));
        container.append(pre);
        list = null;
      } else if (code) {
        code.textContent += line + '\n';
      } else if (/^- /.test(line)) {
        if (!list) list = container.appendChild(document.createElement('ul'));
        inline(list.appendChild(document.createElement('li')), line.slice(2), media);
      } else {
        list = null;
        if (!line.trim()) continue;
        const heading = line.match(/^(#{1,3})\s+(.+)/);
        const node = document.createElement(heading ? (heading[1].length === 3 ? 'h3' : 'h2') : 'p');
        inline(node, heading ? heading[2] : line, media);
        container.append(node);
      }
    }
  }
  function urlFor(post) {
    return './article' + (language === 'vi' ? '.vi' : '') + '.html?post=' + encodeURIComponent(post.id);
  }
  window.CVBlog = {read, save, render, getText, urlFor, language};
})();
