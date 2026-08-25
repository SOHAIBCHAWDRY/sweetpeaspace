const header = document.getElementById('header');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const toast = document.getElementById('toast');
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
}

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  document.body.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded','false');
}));

/* Mobile nav usability: close on Escape or tapping outside the header. */
document.addEventListener('keydown', (event) => {
  if(event.key === 'Escape' && navLinks.classList.contains('open')){
    navLinks.classList.remove('open');
    document.body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','Open menu');
    menuToggle.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if(!navLinks.classList.contains('open')) return;
  if(navLinks.contains(event.target) || menuToggle.contains(event.target)) return;
  navLinks.classList.remove('open');
  document.body.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded','false');
  menuToggle.setAttribute('aria-label','Open menu');
});

const sections = [...document.querySelectorAll('main section[id]')];
const menuAnchors = [...navLinks.querySelectorAll('a[href^="#"]')].filter(a => !a.classList.contains('nav-cta'));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting) {
      menuAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, {rootMargin:'-42% 0px -52% 0px', threshold:0});
sections.forEach(s => observer.observe(s));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    const select = document.getElementById('service');
    select.value = link.dataset.service;
  });
});

let securityA = 6;
let securityB = 5;
const securityInput = document.getElementById('securityAnswer');
const securityRefresh = document.getElementById('securityRefresh');
const securityError = document.getElementById('securityError');

function refreshSecurityQuestion(){
  securityA = Math.floor(Math.random() * 7) + 3;
  securityB = Math.floor(Math.random() * 6) + 2;
  securityInput.value = '';
  securityInput.placeholder = `What is ${securityA} + ${securityB}?`;
  securityError.classList.remove('visible');
}

securityRefresh.addEventListener('click', refreshSecurityQuestion);

window.SWEETPEA_N8N_WEBHOOK = 'https://sohaib124545.app.n8n.cloud/webhook/inbound';

window.sendSweetpeaLeadToN8n = async function(form, source) {
  const data = new FormData(form);
  const payload = {
    name: String(data.get('name') || '').trim(),
    email: String(data.get('email') || '').trim(),
    phone: String(data.get('phone') || '').trim(),
    service: String(data.get('service') || '').trim(),
    message: String(data.get('message') || '').trim(),
    source: source || 'sweetpea-website',
    page_url: window.location.href,
    submitted_at: new Date().toISOString(),
    submission_id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9)
  };

  const response = await fetch(window.SWEETPEA_N8N_WEBHOOK, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('n8n webhook returned HTTP ' + response.status);
  }

  return payload;
};

document.getElementById('quote').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;

  if(Number(securityInput.value.trim()) !== securityA + securityB){
    securityError.classList.add('visible');
    securityInput.focus();
    return;
  }

  securityError.classList.remove('visible');
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : '';

  if(submitButton){
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
  }

  try {
    await window.sendSweetpeaLeadToN8n(form, 'home-quote-form');
    showToast('Thanks — your request has been sent. We’ll be in touch shortly.');
    form.reset();
    refreshSecurityQuestion();
  } catch (error) {
    console.error('Sweetpea n8n form submission failed:', error);
    showToast('We couldn’t send your request. Please try again.');
  } finally {
    if(submitButton){
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText || 'Send Request';
    }
  }
});
