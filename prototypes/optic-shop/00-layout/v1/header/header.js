document.addEventListener('mockup-part', ({detail:{part,host}}) => {
  if (part !== 'header') return;
  const {one,all,field,panel,get,save} = Mockup;
  const crumb = one('.header-crumb',host);
  if (!crumb) return;
  crumb.textContent = document.body.dataset.title;
  field('header-new-order-btn').onclick = () => location.assign('../../10-pos-sales/v1-shared-layout/index.html');
  const toggle = one('.mobile-menu-btn',host);
  toggle.onclick = () => one('.sidebar')?.classList.toggle('open');
  const role = field('role-switcher');
  const start = {OWNER_ADMIN:'09-store-dashboard/v1-shared-layout', SALES_CASHIER:'10-pos-sales/v1-shared-layout', OPTOMETRIST:'02-clinical-exam-rx/v6-shared-layout', LAB_TECHNICIAN:'04-lab-production-qc/v2-shared-layout'};
  role.value = get('role','OWNER_ADMIN');
  const avatar = () => { one('.role-avatar',host).textContent = {OWNER_ADMIN:'Q',SALES_CASHIER:'T',OPTOMETRIST:'K',LAB_TECHNICIAN:'L'}[role.value]; };
  avatar();
  // Màn hình muốn đổi vai trò tại chỗ (ví dụ demo quyền xem/sửa trên cùng màn) gọi preventDefault() trên `mockup-role`.
  role.onchange = () => {
    save('role',role.value);
    const stay = !document.dispatchEvent(new CustomEvent('mockup-role',{detail:{role:role.value},cancelable:true}));
    if (stay) avatar(); else location.assign('../../'+start[role.value]+'/index.html');
  };
  function search() {
    const {layer} = panel('search-panel');
    const rows = all('.cmdk-item',layer);
    one('input',layer).oninput = e => rows.forEach(r => r.hidden = !r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
    rows.forEach((r,i) => { r.onclick = () => {
      const dest = i<5 ? '14-customer-profile-360/v1-shared-layout/index.html?id=CUS-00'+(i+1) : r.textContent.includes('Đơn hàng') ? '12-order-management/v1-shared-layout/index.html' : r.textContent.includes('Phiếu Lab') ? '04-lab-production-qc/v2-shared-layout/index.html' : '01-catalog-media-editor/v5-shared-layout/index.html';
      location.assign('../../'+dest);
    }; });
  }
  field('global-search-btn').onclick = search;
  document.addEventListener('keydown',e => { if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') { e.preventDefault(); if (!field('cmdk-modal')) search(); } });
  field('header-zalo-btn').onclick = () => {
    const {layer} = panel('outbox-panel');
    all('.drawer-body button',layer).forEach(b=>b.onclick=()=>{b.disabled=true;b.textContent='Đã gửi lại';});
  };
});
