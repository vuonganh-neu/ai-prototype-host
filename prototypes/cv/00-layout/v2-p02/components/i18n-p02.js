// P02 pages share one Vietnamese structure and public, page-local translations.
(() => {
  const supported = new Set(['vi', 'en']);
  const requested = new URL(location.href).searchParams.get('lang');
  let lang = supported.has(requested) ? requested : 'vi';
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  const originals = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement && !node.parentElement.closest('script, style, noscript')) originals.push([node, node.nodeValue]);
  }
  const attributes = [];
  document.querySelectorAll('[aria-label], [placeholder], [alt]').forEach(el => {
    for (const name of ['aria-label', 'placeholder', 'alt']) if (el.hasAttribute(name)) attributes.push([el, name, el.getAttribute(name)]);
  });
  const links = [...document.querySelectorAll('a[href]')].map(el => [el, el.getAttribute('href')]);
  const setLocale = (data, next) => {
    lang = next; document.documentElement.lang = lang;
    const values = data[lang] || {};
    for (const [node, original] of originals) {
      const key = original.trim();
      node.nodeValue = key && Object.hasOwn(values, key) ? original.replace(key, values[key]) : original;
    }
    for (const [el, name, original] of attributes) el.setAttribute(name, lang === 'en' ? (data.attributes.en[original] || original) : original);
    for (const [el, original] of links) {
      if (el.closest('.language-switch')) { el.toggleAttribute('aria-current', el.lang === lang); if (el.lang === lang) el.setAttribute('aria-current', 'true'); continue; }
      if (/\/(01-profile|02-projects|03-resume)\/v2-p02-content\/index\.html\?lang=vi/.test(original)) el.setAttribute('href', original.replace('lang=vi', 'lang='+lang));
      else if (/^\.\.\/\.\.\//.test(original)) el.setAttribute('href', lang === 'en' ? original.replace('index.vi.html','index.html') : original);
    }
    document.dispatchEvent(new CustomEvent('cv:locale-changed', {detail:{lang}}));
  };
  fetch('./content.json').then(response => { if (!response.ok) throw new Error('content.json'); return response.json(); }).then(data => {
    setLocale(data, lang);
    document.querySelectorAll('.language-switch a[hreflang]').forEach(link => link.addEventListener('click', event => {
      event.preventDefault(); const next = link.hreflang; if (!supported.has(next)) return;
      const url = new URL(location.href); url.searchParams.set('lang', next); history.replaceState(null, '', url); setLocale(data, next);
    }));
  }).catch(error => console.error('Unable to load public translations:', error));
})();
