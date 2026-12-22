// Thanh menu mockup trên cùng: CHỈ có trong mockup, không thuộc thiết kế ứng dụng.
// Màn hình đặt công cụ demo (chọn ca mẫu, chuyển trạng thái, Reset…) làm con của <div data-part="proto-bar">;
// mockup.js chuyển chúng vào vùng [data-slot="main"], phần tử có data-slot-meta vào vùng bên phải.
document.addEventListener('mockup-part', ({detail:{part,host}}) => {
  if (part !== 'proto-bar') return;
  const code = location.pathname.match(/\/(\d\d)-[^/]+\/(?:v[\w-]+\/)?(index\.html)?$/)?.[1] || '';
  const title = document.body.dataset.title || document.title.split(/ [—·] /)[0];
  host.querySelector('.proto-screen').textContent = (code ? code + ' · ' : '') + title;
});
