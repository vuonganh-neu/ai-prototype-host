(() => {
  const key = 'cv-v1-recruiter';
  let vi = document.documentElement.lang === 'vi';
  const read = (storage,key,fallback) => {
    try {return storage().getItem(key) ?? fallback;} catch {return fallback;}
  };
  const write = (storage,key,value) => {
    try {storage().setItem(key,value);return true;} catch {return false;}
  };
  const browser=()=>localStorage, tab=()=>sessionStorage;
  let active=read(browser,key,'')==='recruiter';
  const authenticated=()=>active;
  const load=(name,fallback)=>{
    try {return JSON.parse(read(active?browser:tab,name,'null'))??fallback;} catch {return fallback;}
  };
  const save=(name,value)=>write(active?browser:tab,name,JSON.stringify(value));
  const link=document.querySelector('[data-demo-account]');
  const login=link?.getAttribute('href');
  function refresh() {
    if(link) {
      link.textContent=active?(vi?'Đăng xuất mẫu':'Demo sign-out'):(vi?'Đăng nhập':'Sign in');
      if(active)link.href='#sign-out';
      else {
        const current=location.pathname.match(/\/(\d{2}-[a-z-]+\/v1\/(?:index|article)(?:\.vi)?\.html)$/);
        const target=new URL(vi ? login : login.replace('index.vi.html', 'index.html'),location.href);
        if(current&&current[1].split('/')[0]!=='15-recruiter-login') {
          target.searchParams.set('next',current[1]+location.search+location.hash);
        }
        link.href=target.href;
      }
    }
    for(const status of document.querySelectorAll('[data-account-status]')) {
      status.textContent=active
        ?(vi?'Đã đăng nhập mẫu · Lịch sử lưu trên trình duyệt này.':'Demo account · History is saved in this browser.')
        :(vi?'Khách · Nội dung tra cứu chỉ lưu trong phiên của tab này.':'Guest · Lookup history is kept for this tab session.');
    }
  }
  function notify() {refresh();window.dispatchEvent(new Event('cv-account-changed'));}
  function signIn() {
    if(!write(browser,key,'recruiter'))return false;
    active=true;notify();return true;
  }
  window.CVAccount={authenticated,load,save,signIn};
  link?.addEventListener('click',event=>{
    if(!active)return;
    event.preventDefault();
    if(write(browser,key,'')) {active=false;notify();}
  });
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    active=event.newValue==='recruiter';notify();
  });
  document.addEventListener('cv:locale-changed', () => { vi = document.documentElement.lang === 'vi'; refresh(); });
  refresh();
})();
