(() => {
  const vi=document.documentElement.lang==='vi';
  const tr=(v,e)=>vi?v:e;
  const admin=document.body.dataset.screen==='16-admin-login';
  const form=document.getElementById('demo-login');
  const feedback=document.getElementById('login-feedback');
  const page=vi?'index.vi.html':'index.html';
  const fallback='../../01-profile/v1/'+page;
  const next=new URLSearchParams(location.search).get('next')||'';
  const allowed=/^(?:01-profile|02-projects|03-resume|04-writing|05-conversation|07-role-fit)\/v1\/(?:index|article)(?:\.vi)?\.html(?:[?#][^\u0000-\u001f]*)?$/;
  const returnTo=allowed.test(next)?'../../'+next:fallback;
  const guest=document.getElementById('login-return');
  if(guest)guest.href=returnTo;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(admin) {
      const email=document.getElementById('login-email').value.trim().toLowerCase();
      const password=document.getElementById('login-password');
      if(email!=='admin@example.test'||password.value!=='cv-demo-v1') {
        feedback.textContent=tr('Email hoặc mật khẩu mẫu chưa đúng.','Incorrect demo email or password.');
        password.value='';password.focus();return;
      }
      password.value='';
      try {sessionStorage.setItem('cv-v1-admin-demo','active');}
      catch {feedback.textContent=tr('Không mở được phiên mẫu.','Could not start the demo session.');return;}
      location.href='../../06-owner-workspace/v1/'+page;
      return;
    }
    if(CVAccount.signIn())location.href=returnTo;
    else feedback.textContent=tr('Trình duyệt không lưu được phiên đăng nhập mẫu.','Your browser could not save the demo sign-in.');
  });
})();
