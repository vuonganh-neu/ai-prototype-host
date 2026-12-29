(() => {
  const vi = document.documentElement.lang === 'vi';
  const say = (v, e) => vi ? v : e;
  for (const form of document.querySelectorAll('[data-demo-config]')) {
    const key = 'cv-editorial-config-' + form.dataset.demoConfig;
    const feedback = form.querySelector('[role=status]');
    const fields = Array.from(form.elements).filter(field => field.name && field.type !== 'password' && field.type !== 'submit');
    const tokens = Array.from(form.querySelectorAll('input[type=password]'));
    function reload() {
      form.reset();
      try {
        const values = JSON.parse(localStorage.getItem(key)) || {};
        for (const field of fields) {
          if (!(field.name in values)) continue;
          if (field.type === 'checkbox') field.checked = values[field.name];
          else field.value = values[field.name];
        }
      } catch { /* Defaults are still available. */ }
      form.dispatchEvent(new Event('cv-config-restored'));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const state = Object.fromEntries(fields.map(field => [field.name, field.type === 'checkbox' ? field.checked : field.value]));
      const hadTokenInput = tokens.some(token => token.value.trim());
      try {
        localStorage.setItem(key, JSON.stringify(state));
        for (const token of tokens) token.value = '';
        feedback.textContent = hadTokenInput
          ? say('Đã lưu cấu hình mẫu. Giá trị token đã được xóa khỏi biểu mẫu.', 'Demo settings saved. Token values were cleared from the form.')
          : say('Đã lưu cấu hình mẫu trên trình duyệt.', 'Demo settings saved in this browser.');
        form.dispatchEvent(new Event('cv-config-restored'));
      } catch {
        feedback.textContent = say('Không lưu được cấu hình trên trình duyệt.', 'The browser could not save the settings.');
      }
    });
    form.querySelector('[data-restore]')?.addEventListener('click', () => {
      reload();
      feedback.textContent = say('Đã khôi phục giá trị lưu gần nhất.', 'Restored the last saved values.');
    });
    reload();
  }
  const settings = document.querySelector('[data-demo-config=website]');
  if (!settings) return;
  const preview = document.querySelector('.brand-preview');
  function showPreview() {
    preview.dataset.theme = settings.elements.theme.value;
    preview.querySelector('strong').textContent = settings.elements.siteName.value.trim() || 'Vu Vuong Anh';
  }
  settings.addEventListener('input', showPreview);
  settings.addEventListener('cv-config-restored', showPreview);
  showPreview();
})();
