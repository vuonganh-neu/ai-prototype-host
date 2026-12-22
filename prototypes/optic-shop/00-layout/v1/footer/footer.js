document.addEventListener('mockup-part', ({detail:{part,host}}) => {
  if (part !== 'footer') return;
  const settings = Mockup.get('settings',null);
  const label = host.querySelector('.app-footer > div');
  if (label && settings) label.textContent = '© 2026 ' + settings[0] + ' · ' + settings[4];
});
