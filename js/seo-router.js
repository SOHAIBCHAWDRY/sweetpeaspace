/* SEO-only metadata routing for the existing hash navigation. No visual/page-content changes. */
(function () {
  const routes = {
    home: {
      title: 'Cleaning Company Leeds | House & Office Cleaning | Sweetpea',
      description: 'Sweetpea Space provides eco-friendly house, office, deep and end of tenancy cleaning across Leeds and West Yorkshire. Request a free cleaning quote today.'
    },
    about: {
      title: 'About Sweetpea Space | Trusted Cleaning Company in Leeds',
      description: 'Learn about Sweetpea Space, a Leeds cleaning company providing professional, eco-conscious care for homes and businesses across West Yorkshire.'
    },
    'services-page': {
      title: 'Cleaning Services Leeds | Domestic, Commercial & Deep Cleaning',
      description: 'Explore domestic, commercial, deep, carpet, upholstery, end of tenancy, oven and ventilation cleaning services from Sweetpea Space in Leeds.'
    },
    reviews: {
      title: 'Sweetpea Space Reviews | Cleaning Company Leeds',
      description: 'Read customer feedback about Sweetpea Space cleaning services for homes and businesses across Leeds and West Yorkshire.'
    },
    faq: {
      title: 'Cleaning Service FAQs Leeds | Sweetpea Space',
      description: 'Answers to common questions about Sweetpea Space domestic, commercial and deep cleaning services, products, scheduling and areas covered in Leeds.'
    },
    'quote-page': {
      title: 'Free Cleaning Quote Leeds | Sweetpea Space',
      description: 'Request a free quote for domestic, office, deep, end of tenancy and specialist cleaning services in Leeds and West Yorkshire from Sweetpea Space.'
    }
  };

  function setMeta(selector, value) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  }

  function apply() {
    const route = (location.hash || '#home').slice(1).toLowerCase();
    const data = routes[route] || routes.home;
    document.title = data.title;
    setMeta('meta[name="description"]', data.description);
    setMeta('meta[property="og:title"]', data.title);
    setMeta('meta[property="og:description"]', data.description);
    setMeta('meta[name="twitter:title"]', data.title);
    setMeta('meta[name="twitter:description"]', data.description);
  }

  window.addEventListener('hashchange', apply);
  window.addEventListener('popstate', apply);
  apply();
})();
