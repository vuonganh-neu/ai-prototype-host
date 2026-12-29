(() => {
  function list(root) {
    return Array.from(root.querySelectorAll(':scope > [role=tablist] > [role=tab]'));
  }
  function select(root,id,focus=false) {
    const buttons=list(root);
    const active=buttons.find(button=>button.id===id);
    if(!active)return false;
    for(const button of buttons) {
      const chosen=button===active;
      button.setAttribute('aria-selected',String(chosen));
      button.tabIndex=chosen?0:-1;
      document.getElementById(button.getAttribute('aria-controls')).hidden=!chosen;
    }
    if(focus)active.focus();
    return true;
  }
  function initialize(root) {
    const buttons=list(root);
    for(const button of buttons) {
      button.addEventListener('click',()=>select(root,button.id));
      button.addEventListener('keydown',event=>{
        const index=buttons.indexOf(button);
        const targets={ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:buttons.length-1};
        if(!(event.key in targets))return;
        event.preventDefault();
        select(root,buttons[targets[event.key]].id,true);
      });
    }
    select(root,buttons[0].id);
  }
  document.querySelectorAll('[data-work-tabs]').forEach(initialize);
  function fromHash() {
    const panel=document.getElementById(location.hash.slice(1));
    const root=panel?.closest('[data-work-tabs]');
    if(root&&panel.hasAttribute('aria-labelledby'))select(root,panel.getAttribute('aria-labelledby'));
  }
  window.addEventListener('hashchange',fromHash);
  fromHash();
  window.CVTabs={select};
})();
