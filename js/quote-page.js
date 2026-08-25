/* ===== Quote page cloned form handler ===== */
(function(){
  const form = document.getElementById('quotePageForm');
  const answer = document.getElementById('quotePageSecurityAnswer');
  const refresh = document.getElementById('quotePageSecurityRefresh');
  const error = document.getElementById('quotePageSecurityError');
  if(!form || !answer || !refresh || !error) return;

  let a = 6;
  let b = 5;
  function setQuestion(randomise){
    if(randomise){
      a = Math.floor(Math.random()*7)+3;
      b = Math.floor(Math.random()*6)+2;
    }
    answer.value = '';
    answer.placeholder = `What is ${a} + ${b}?`;
    error.classList.remove('visible');
  }
  refresh.addEventListener('click',()=>setQuestion(true));
  setQuestion(false);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if(Number(answer.value.trim()) !== a+b){
      error.classList.add('visible');
      answer.focus();
      return;
    }

    error.classList.remove('visible');
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.textContent : '';

    if(submitButton){
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
    }

    try {
      await window.sendSweetpeaLeadToN8n(form, 'quote-page-form');
      if(typeof showToast === 'function') {
        showToast('Thanks — your request has been sent. We’ll be in touch shortly.');
      }
      form.reset();
      setQuestion(true);
    } catch (err) {
      console.error('Sweetpea n8n quote-page submission failed:', err);
      if(typeof showToast === 'function') {
        showToast('We couldn’t send your request. Please try again.');
      }
    } finally {
      if(submitButton){
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText || 'Send Request';
      }
    }
  });
})();
