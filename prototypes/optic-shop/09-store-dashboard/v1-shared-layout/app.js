const dashboardLinks = ['02-clinical-exam-rx/v6-shared-layout','04-lab-production-qc/v2-shared-layout','10-pos-sales/v1-shared-layout','12-order-management/v1-shared-layout','04-lab-production-qc/v2-shared-layout','03-inventory-transactions/v3-shared-layout'];
document.querySelectorAll('main button').forEach((button,i) => {
  button.onclick = () => location.assign('../../' + dashboardLinks[i] + '/index.html');
});
document.querySelectorAll('main tr.clickable').forEach(row => {
  row.onclick = () => location.assign(row.textContent.includes('ORD-') ? '../../12-order-management/v1-shared-layout/index.html' : '../../04-lab-production-qc/v2-shared-layout/index.html');
});
