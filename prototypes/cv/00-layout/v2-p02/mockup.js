document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
  const dialog = document.getElementById(trigger.dataset.openDialog);
  if (!dialog || typeof dialog.showModal !== 'function') return;
  trigger.hidden = false;
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('close', () => trigger.focus());
});
