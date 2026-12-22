document.querySelector('.login-form').onsubmit = event => {
  event.preventDefault();
  Mockup.save('role','OWNER_ADMIN');
  location.assign('../../09-store-dashboard/v1-shared-layout/index.html');
};
