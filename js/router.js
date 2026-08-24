/* ===== Single-file navigation router — Home / About / Services / Quote / Reviews / FAQs ===== */
(function () {
  const homeView = document.getElementById('homeView');
  const aboutView = document.getElementById('aboutView');
  const servicesView = document.getElementById('servicesView');
  const quotePageView = document.getElementById('quotePageView');
  const nav = document.getElementById('navLinks');

  function hideAllViews(){
    homeView.hidden = true;
    aboutView.hidden = true;
    servicesView.hidden = true;
    quotePageView.hidden = true;
  }

  function setActive(route) {
    if (!nav) return;
    nav.querySelectorAll('a[data-route]').forEach(a => {
      const r = a.dataset.route;
      const active =
        (route === 'home' && r === 'home') ||
        (route === 'about' && r === 'about') ||
        (route === 'services' && r === 'services') ||
        (route === 'quote' && r === 'quote') ||
        (route === 'reviews' && r === 'reviews') ||
        (route === 'faq' && r === 'faq');
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function showHome(){hideAllViews();homeView.hidden=false;}
  function showAbout(){hideAllViews();aboutView.hidden=false;}
  function showServices(){hideAllViews();servicesView.hidden=false;}
  function showQuote(){hideAllViews();quotePageView.hidden=false;}

  function renderRoute(hash, smooth) {
    const route = (hash || '#home').replace('#', '').toLowerCase();

    if (route === 'about') {
      showAbout();setActive('about');
      window.scrollTo({top:0,behavior:smooth?'smooth':'auto'});return;
    }

    if (route === 'services-page') {
      showServices();setActive('services');
      window.scrollTo({top:0,behavior:smooth?'smooth':'auto'});return;
    }

    if (route === 'quote-page') {
      showQuote();setActive('quote');
      window.scrollTo({top:0,behavior:smooth?'smooth':'auto'});return;
    }

    showHome();
    if (route === 'reviews' || route === 'faq') {
      setActive(route);
      requestAnimationFrame(() => {
        const target = document.getElementById(route);
        if (target) target.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'});
      });
      return;
    }

    setActive('home');
    window.scrollTo({top:0,behavior:smooth?'smooth':'auto'});
  }

  document.querySelectorAll('a[data-route]').forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      if (location.hash === href) renderRoute(href,true);
      else {history.pushState(null,'',href);renderRoute(href,true);}
    });
  });

  window.addEventListener('popstate',() => renderRoute(location.hash,false));
  window.addEventListener('hashchange',() => renderRoute(location.hash,false));
  renderRoute(location.hash || '#home',false);
})();
