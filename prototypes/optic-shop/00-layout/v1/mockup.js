const Mockup = (() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const field = name => one('[data-testid="' + name + '"]');
  const money = amount => Number(amount).toLocaleString('vi-VN') + 'đ';
  const text = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = name => 'optic-mockup:' + name;
  function get(name, fallback) {
    try { return JSON.parse(localStorage.getItem(key(name))) ?? fallback; }
    catch { return fallback; }
  }
  function save(name, value) { localStorage.setItem(key(name), JSON.stringify(value)); }
  function notice(message) {
    let box = one('.mockup-notice');
    if (!box) {
      box = document.createElement('p');
      box.className = 'mockup-notice';
      box.setAttribute('role','status');
      document.body.append(box);
    }
    box.textContent = message;
    clearTimeout(box.timer);
    box.timer = setTimeout(() => box.remove(), 3500);
  }
  function panel(id) {
    const content = document.getElementById(id).content.cloneNode(true);
    const layer = document.createElement('div');
    const previous = document.activeElement;
    layer.append(content);
    if (one('.side-drawer', layer)) layer.insertAdjacentHTML('afterbegin','<div class="drawer-backdrop"></div>');
    document.body.append(layer);
    function close() {
      layer.remove();
      document.removeEventListener('keydown', escape);
      previous?.focus();
    }
    function escape(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', escape);
    layer.addEventListener('click', e => {
      if (e.target.matches('.modal-backdrop, .drawer-backdrop') || e.target.closest('.icon-close-btn,[data-testid=inquiry-close-btn]') || e.target.closest('button')?.textContent.trim()==='Hủy') close();
    });
    layer.querySelector('input,button')?.focus();
    return { layer, close };
  }
  function filterRows() {
    const input = one('main input[placeholder]');
    const term = input?.value.toLocaleLowerCase('vi').trim() || '';
    const pill = one('main .pill.active');
    const type = pill?.textContent.trim();
    for (const row of all('main tbody tr')) {
      const group = row.dataset.group;
      row.hidden = !row.textContent.toLocaleLowerCase('vi').includes(term) ||
        (group && type && !type.startsWith('Tất cả') && group !== type);
    }
  }
  function listFilters() {
    one('main input[placeholder]')?.addEventListener('input', filterRows);
    for (const b of all('main .pill')) b.onclick = () => {
      all('main .pill').forEach(p => p.classList.toggle('active', p === b));
      filterRows();
    };
  }
  // Nhân bản nội dung <template id="..."> (trả DocumentFragment; lấy phần tử đầu bằng .firstElementChild).
  function clone(id) {
    const tpl = typeof id === 'string' ? document.getElementById(id) : id;
    return tpl.content.cloneNode(true);
  }
  // Điền dữ liệu: [data-bind="key"] → textContent; [data-bind-attr="attr:key,attr2:key2"] → thuộc tính.
  function bind(root, data) {
    const scope = root.matches ? [root, ...all('[data-bind],[data-bind-attr]', root)] : all('[data-bind],[data-bind-attr]', root);
    for (const el of scope) {
      if (el.dataset.bind && el.dataset.bind in data) el.textContent = data[el.dataset.bind] ?? '';
      if (el.dataset.bindAttr) for (const pair of el.dataset.bindAttr.split(',')) {
        const [attr, k] = pair.split(':');
        if (k in data) { const v = data[k]; if (v === false || v == null) el.removeAttribute(attr); else el.setAttribute(attr, v === true ? '' : v); }
      }
    }
    return root;
  }
  // Markdown của CMS chỉ hỗ trợ tiêu đề cấp 2, đoạn và chữ đậm.
  function cmsMarkdown(source) {
    const result = document.createDocumentFragment();
    for (const line of source.split('\n').filter(Boolean)) {
      const block = clone(line.startsWith('# ') ? 'tpl-cms-heading' : 'tpl-cms-paragraph');
      const parts = line.replace(/^# /, '').split(/\*\*(.*?)\*\*/g);
      parts.forEach((value, i) => block.firstElementChild.append(
        i % 2 ? bind(clone('tpl-cms-strong'), { value }) : value
      ));
      result.append(block);
    }
    return result;
  }
  function show(el, visible) { if (el) el.hidden = !visible; return el; }
  const layoutBase = new URL(".", document.currentScript.src);
  async function mount(host) {
    const part = host.dataset.part;
    const folder = part === 'sidebar' ? 'menu' : part;
    const res = await fetch(new URL(folder + '/' + part + '.html', layoutBase));
    if (!res.ok) throw new Error(part);
    const fragment = new DOMParser().parseFromString(await res.text(),'text/html');
    const selected = fragment.getElementById(host.dataset.variant || document.body.dataset.surface);
    // Phần tử màn hình đặt sẵn trong host được chuyển (giữ nguyên listener) vào [data-slot] của part, nếu part có.
    const own = [...host.children];
    // Templates may be parsed into the document head when they are the first child.
    host.replaceChildren(...(selected ? selected.content.cloneNode(true).childNodes : fragment.body.childNodes));
    for (const el of own) one(el.hasAttribute('data-slot-meta') ? '[data-slot="meta"]' : '[data-slot="main"]', host)?.append(el);
    for (const child of all('[data-part]', host)) await mount(child);
    document.dispatchEvent(new CustomEvent('mockup-part', {detail:{part,host}}));
  }
  document.addEventListener('DOMContentLoaded', () => {
    for (const host of all('[data-part]')) mount(host).catch(() => !host.firstElementChild && notice('Không tải được ' + host.dataset.part + '. Mở mockup qua cổng HTTP.'));
  });
  return {one,all,field,money,text,get,save,notice,panel,listFilters,filterRows,clone,bind,show,cmsMarkdown};
})();
