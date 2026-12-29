(() => {
  const blog = window.CVBlog;
  const list = document.querySelector('#blog-list');
  const filter = document.querySelector('#post-topic');
  const article = document.querySelector('#blog-article');
  const vi = blog.language === 'vi';
  const say = (viText, enText) => vi ? viText : enText;

  function showList(posts) {
    const template = document.querySelector('#post-template');
    const found = posts.filter(post => !filter.value || post.topic === filter.value);
    const cards = found.map(post => {
      const fragment = template.content.cloneNode(true);
      const card = fragment.firstElementChild;
      card.id = post.id;
      card.dataset.featured = Boolean(post.featured);
      card.querySelector('[data-topic]').textContent = post.topic;
      card.querySelector('h2').textContent = blog.getText(post.title);
      card.querySelector('[data-summary]').textContent = blog.getText(post.summary);
      const link = card.querySelector('a');
      link.href = blog.urlFor(post);
      link.setAttribute('aria-label', say('Đọc bài ', 'Read ') + blog.getText(post.title));
      return fragment;
    });
    list.replaceChildren(...cards);
    document.querySelector('#blog-status').textContent = found.length ? '' : say('Chưa có bài trong chủ đề này.', 'No posts in this topic.');
  }

  function showArticle(posts) {
    const post = posts.find(item => item.id === new URLSearchParams(location.search).get('post'));
    document.querySelectorAll('.language-switch a').forEach(link => {link.search = location.search;});
    if (!post) {
      article.querySelector('h1').textContent = say('Bài viết không khả dụng', 'Article unavailable');
      return;
    }
    article.querySelector('[data-topic]').textContent = post.topic;
    article.querySelector('h1').textContent = blog.getText(post.title);
    article.querySelector('[data-summary]').textContent = blog.getText(post.summary);
    const labels = article.querySelector('[data-post-tags]');
    if(labels) {
      labels.replaceChildren(...(post.tags||[]).map(tag=>{
        const label=document.createElement('span');
        label.className='op-chip';label.textContent=tag;return label;
      }));
    }
    blog.render(article.querySelector('[data-body]'), blog.getText(post.body), post.media);
    document.title = blog.getText(post.title) + ' · Vu Vuong Anh';
  }

  blog.read('./posts.json').then(records => {
    const posts = records.flatMap(record => record.live ? [record.live] : []);
    if (article) return showArticle(posts);
    if (!list) return;
    const topics = new Set(posts.map(post => post.topic));
    for (const topic of topics) filter.append(new Option(topic, topic));
    filter.hidden = false;
    filter.addEventListener('change', () => showList(posts));
    showList(posts);
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }).catch(() => {
    if (article) article.querySelector('h1').textContent = say('Không tải được bài viết', 'Article could not be loaded');
    else document.querySelector('#blog-status').textContent = say('Đang hiển thị danh sách bài mặc định.', 'Showing the default article list.');
  });
})();
