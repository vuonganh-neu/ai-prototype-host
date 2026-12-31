const filters = document.getElementById('filters');
const query = document.getElementById('query');
const category = document.getElementById('category');
const entries = [...document.querySelectorAll('article[data-category]')];
const results = document.getElementById('results');
const empty = document.getElementById('empty');

function filterProjects() {
  const text = query.value.trim().toLowerCase();
  let count = 0;
  for (const entry of entries) {
    const matchesText = entry.textContent.toLowerCase().includes(text);
    const matchesCategory = !category.value || entry.dataset.category === category.value;
    entry.hidden = !(matchesText && matchesCategory);
    if (!entry.hidden) count += 1;
  }
  results.textContent = document.documentElement.lang === 'vi' ? `Đang hiển thị ${count} dự án tiêu biểu` : `Showing ${count} selected ${count === 1 ? 'project' : 'projects'}`;
  empty.hidden = count > 0;
}

filters.hidden = false;
filters.addEventListener('submit', (event) => event.preventDefault());
filters.addEventListener('input', filterProjects);
filters.addEventListener('reset', () => queueMicrotask(filterProjects));
filterProjects();

document.addEventListener('cv:locale-changed', filterProjects);
