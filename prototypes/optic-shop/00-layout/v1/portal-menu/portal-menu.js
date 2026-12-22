document.addEventListener('mockup-part', ({detail:{part,host}}) => {
  if (part !== 'portal-menu') return;
  for (const link of host.querySelectorAll('a')) {
    const url = new URL(link.href);
    // Cùng trang nhưng khác tab (06: ?tab=orders | ?tab=eyebook; mặc định orders)
    const tab = url.searchParams.get('tab');
    const here = new URLSearchParams(location.search).get('tab') || 'orders';
    const active = url.pathname === location.pathname && (!tab || tab === here);
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current','page');
  }
});
