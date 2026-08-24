/*
  Reviews use a dedicated n8n webhook so they do not enter the quote/lead automation.
  Create a POST Webhook node in n8n with path: reviews
  Recommended next node: Google Sheets -> Append Row (Status = Pending).
*/
window.SWEETPEA_REVIEW_WEBHOOK = 'https://sohaib124545.app.n8n.cloud/webhook/reviews';
window.SWEETPEA_GOOGLE_REVIEW_URL = 'PASTE_GOOGLE_REVIEW_LINK_HERE';

(function(){
  const dialog = document.getElementById('reviewDialog');
  const form = document.getElementById('reviewForm');
  if(!dialog || !form) return;

  const openButtons = document.querySelectorAll('[data-review-open]');
  const closeButton = dialog.querySelector('[data-review-close]');
  const googleSuccess = document.getElementById('reviewGoogleSuccess');
  const googleButton = document.getElementById('reviewGoogleButton');
  let lastSubmittedReviewText = '';

  function openReviewDialog(){
    if(googleSuccess) googleSuccess.hidden = true;
    form.hidden = false;
    form.reset();
    lastSubmittedReviewText = '';
    if(typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open','');
    requestAnimationFrame(() => {
      const firstField = document.getElementById('reviewName');
      if(firstField) firstField.focus();
    });
  }

  function closeReviewDialog(){
    if(typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  openButtons.forEach(button => button.addEventListener('click', openReviewDialog));
  if(closeButton) closeButton.addEventListener('click', closeReviewDialog);

  dialog.addEventListener('click', event => {
    if(event.target === dialog) closeReviewDialog();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const data = new FormData(form);
    if(String(data.get('website') || '').trim()) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.textContent : '';

    const payload = {
      submission_type: 'website_review',
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      service: String(data.get('service') || '').trim(),
      rating: Number(data.get('rating') || 0),
      review: String(data.get('review') || '').trim(),
      consent_to_publish: data.get('consentToPublish') === 'yes',
      moderation_status: 'pending',
      source: 'sweetpea-website-review-form',
      page_url: window.location.href,
      submitted_at: new Date().toISOString(),
      submission_id: (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'review-' + Date.now() + '-' + Math.random().toString(36).slice(2,9)
    };

    if(!payload.rating){
      if(typeof showToast === 'function') showToast('Please choose a star rating.');
      return;
    }

    if(submitButton){
      submitButton.disabled = true;
      submitButton.textContent = 'Submitting...';
    }

    try{
      const response = await fetch(window.SWEETPEA_REVIEW_WEBHOOK, {
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Accept':'application/json'
        },
        body:JSON.stringify(payload)
      });

      if(!response.ok) throw new Error('Review webhook returned HTTP ' + response.status);

      lastSubmittedReviewText = payload.review;
      form.reset();
      form.hidden = false;
      if(googleSuccess) googleSuccess.hidden = false;
      if(typeof showToast === 'function'){
        showToast('Thanks for filling the form.');
      }
    }catch(error){
      console.error('Sweetpea review submission failed:', error);
      if(typeof showToast === 'function'){
        showToast('We couldn’t submit your review. Please try again.');
      }
    }finally{
      if(submitButton){
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText || 'Submit Review';
      }
    }
  });

  if(googleButton){
    googleButton.addEventListener('click', async () => {
      const reviewUrl = String(window.SWEETPEA_GOOGLE_REVIEW_URL || '').trim();
      if(!/^https?:\/\//i.test(reviewUrl)){
        if(typeof showToast === 'function'){
          showToast('Google review link still needs to be added.');
        }
        return;
      }

      if(lastSubmittedReviewText && navigator.clipboard && window.isSecureContext){
        try{
          await navigator.clipboard.writeText(lastSubmittedReviewText);
          if(typeof showToast === 'function'){
            showToast('Review copied — paste it into Google.');
          }
        }catch(error){
          console.warn('Could not copy review text:', error);
        }
      }

      window.open(reviewUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
