// Sidebar dùng chung. Thuộc tính trên host <div data-part="sidebar">:
//   data-nav-items="09,10,02"  chỉ giữ các mục có mã màn hình này (bỏ trống = đủ menu);
//                              nhãn nhóm không còn mục nào cũng bị bỏ.
// Ẩn/hiện mục theo vai trò: bảng `visible` (nguồn của ui-needs 08-admin-shell · sidebar.js · visible[role]).
// Màn hình đổi vai trò tại chỗ (không chuyển trang) phát sự kiện `mockup-role` → sidebar lọc lại.
document.addEventListener('mockup-part', ({detail:{part,host}}) => {
  if (part !== 'sidebar') return;
  const visible = {SALES_CASHIER:[9,10,11,12,2,13,1,3,27,15,16,17],OPTOMETRIST:[9,10,11,2,4,13,1,27,15],LAB_TECHNICIAN:[9,4,3,27,16]};
  const code = link => Number(link.pathname.match(/\/(\d{2})-[^/]+\//)?.[1]);
  const only = host.dataset.navItems ? host.dataset.navItems.split(',').map(Number) : null;
  if (only) {
    host.querySelectorAll('.nav-item').forEach(link => { if (!only.includes(code(link))) link.remove(); });
    host.querySelectorAll('.sidebar-group-label').forEach(label => {
      const next = label.nextElementSibling;
      if (!next || !next.matches('.nav-item')) label.remove();
    });
  }
  function apply(role) {
    host.querySelectorAll('.nav-item').forEach(link => {
      link.hidden = visible[role] && !visible[role].includes(code(link));
      link.classList.toggle('active',new URL(link.href).pathname===location.pathname);
    });
  }
  apply(Mockup.get('role','OWNER_ADMIN'));
  document.addEventListener('mockup-role', e => apply(e.detail.role));
  const layout = document.querySelector('.app-layout');
  layout.classList.toggle('sidebar-collapsed',Mockup.get('sidebar-collapsed',false));
  host.querySelector('.sidebar-collapse-btn').onclick = () => Mockup.save('sidebar-collapsed',layout.classList.toggle('sidebar-collapsed'));
  document.addEventListener('click',e=>{
    if (!e.target.closest('.sidebar,.mobile-menu-btn')) host.querySelector('.sidebar').classList.remove('open');
  });
});
