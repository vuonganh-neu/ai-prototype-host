const form = document.querySelector('#site-settings');
const siteName = document.querySelector('#site-name');
const previewName = document.querySelector('#preview-name');
const status = document.querySelector('#settings-status');
const storageKey = 'cv-blue-gold-settings-v1';
const isVietnamese = document.documentElement.lang === 'vi';

function restoreSettings() {
  form.reset();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (typeof saved?.siteName === 'string' && saved.siteName.trim()) {
      siteName.value = saved.siteName;
    }
  } catch {
    // The preview can still be edited when storage is unavailable.
  }
  previewName.textContent = siteName.value;
}

function updatePreview() {
  siteName.setCustomValidity('');
  previewName.textContent = siteName.value.trim() || siteName.defaultValue;
  status.textContent = '';
}

siteName.addEventListener('input', updatePreview);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = siteName.value.trim();
  if (!name) {
    siteName.setCustomValidity(isVietnamese ? 'Nhập tên hiển thị.' : 'Enter a display name.');
    siteName.reportValidity();
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify({siteName: name}));
    siteName.value = name;
    previewName.textContent = name;
    status.textContent = isVietnamese ? 'Đã lưu bản mẫu trên trình duyệt này.' : 'Demo saved in this browser.';
  } catch {
    status.textContent = isVietnamese ? 'Trình duyệt không cho lưu bản mẫu.' : 'The browser could not save the demo.';
  }
});
document.querySelector('#restore-settings').addEventListener('click', () => {
  restoreSettings();
  siteName.setCustomValidity('');
  status.textContent = isVietnamese ? 'Đã tải lại thiết lập đã lưu hoặc giá trị ban đầu.' : 'Restored saved settings or defaults.';
});
restoreSettings();
