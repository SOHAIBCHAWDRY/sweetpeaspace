(function(){
  const header = document.getElementById('header');
  const homeView = document.getElementById('homeView');
  if(!header) return;

  function clamp(v,min,max){ return Math.min(max,Math.max(min,v)); }

  function updateLiveHeader(){
    const onHome = homeView && !homeView.hidden;
    let progress = 1;

    if(onHome){
      /* One small scroll is enough: starts at 4px and is fully formed by ~64px. */
      progress = clamp((window.scrollY - 4) / 60, 0, 1);
      if(window.scrollY < 4) progress = 0;
    }

    const eased = progress * progress * (3 - 2 * progress);
    header.style.setProperty('--nav-bg-alpha', (0.92 * eased).toFixed(3));
    header.style.setProperty('--nav-border-alpha', (0.09 * eased).toFixed(3));
    header.style.setProperty('--nav-shadow-alpha', (0.20 * eased).toFixed(3));
    header.style.setProperty('--nav-blur', (12 * eased).toFixed(1) + 'px');
    header.classList.toggle('header-floating', progress > 0.08);
  }

  let ticking = false;
  function requestUpdate(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      updateLiveHeader();
      ticking = false;
    });
  }

  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('hashchange', function(){ setTimeout(requestUpdate, 0); });
  window.addEventListener('popstate', function(){ setTimeout(requestUpdate, 0); });
  document.querySelectorAll('[data-route]').forEach(function(link){
    link.addEventListener('click', function(){ setTimeout(requestUpdate, 40); });
  });

  requestUpdate();
  setTimeout(requestUpdate, 120);
})();
