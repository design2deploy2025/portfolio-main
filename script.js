// mobile nav toggle with overlay and drawer behavior
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
let navOverlay = null;
let lastFocusedElement = null;

function getHamburgerIcon() {
  return `
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M2 5H16M2 9H16M2 13H16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `;
}

function getCloseIcon() {
  return `
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;
}

function syncNavToggle(isOpen) {
  if (!navToggle) return;
  navToggle.innerHTML = isOpen ? getCloseIcon() : getHamburgerIcon();
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Toggle navigation');
  navToggle.classList.toggle('is-open', isOpen);
}

function ensureDrawerCloseButton() {
  if (!navLinks || navLinks.querySelector('.nav-close')) return;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'nav-close';
  closeBtn.setAttribute('aria-label', 'Close navigation');
  closeBtn.innerHTML = getCloseIcon();
  closeBtn.addEventListener('click', closeNav);
  navLinks.appendChild(closeBtn);
}

function removeDrawerCloseButton() {
  if (!navLinks) return;
  const closeBtn = navLinks.querySelector('.nav-close');
  if (closeBtn) closeBtn.remove();
}

function createOverlay() {
  if (navOverlay) return navOverlay;
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  overlay.id = 'navOverlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.addEventListener('click', closeNav);
  document.body.appendChild(overlay);
  navOverlay = overlay;
  return overlay;
}

function openNav() {
  if (!navToggle || !navLinks) return;

  lastFocusedElement = document.activeElement;
  navLinks.classList.add('open');
  document.body.classList.add('nav-open');
  syncNavToggle(true);

  const overlay = createOverlay();
  requestAnimationFrame(() => overlay.classList.add('show'));
}

function closeNav() {
  if (!navToggle || !navLinks) return;

  navLinks.classList.remove('open');
  document.body.classList.remove('nav-open');
  syncNavToggle(false);

  if (navOverlay) {
    navOverlay.classList.remove('show');
    setTimeout(() => {
      if (navOverlay && navOverlay.parentNode) {
        navOverlay.parentNode.removeChild(navOverlay);
      }
      navOverlay = null;
    }, 260);
  }

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

if (navToggle && navLinks) {
  syncNavToggle(false);

  if (window.innerWidth <= 720) {
    ensureDrawerCloseButton();
  }

  navToggle.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      closeNav();
    } else {
      openNav();
    }
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });
}

window.addEventListener('resize', () => {
  if (window.innerWidth > 720) {
    closeNav();
    removeDrawerCloseButton();
  } else {
    ensureDrawerCloseButton();
  }
});

document.addEventListener('keydown', (event) => {
  if (!navLinks || !navLinks.classList.contains('open')) return;

  if (event.key === 'Escape') {
    closeNav();
    return;
  }

  if (event.key === 'Tab') {
    const focusable = Array.from(
      navLinks.querySelectorAll('a, button, input, select, textarea')
    ).filter((element) => !element.disabled && element.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// scroll reveal
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    const formData = new FormData(contactForm);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    // Validate form fields
    if (!name || !email || !message) {
      showFormMessage(contactForm, 'Please fill in all fields.', false);
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      return;
    }

    // Submit to Google Sheets
    try {
      const result = await submitToGoogleSheets({ name, email, message });
      
      if (result.success) {
        showFormMessage(contactForm, 'Thank you! We received your message and will reply within 1 business day.', true);
        resetFormFields(contactForm);
      } else {
        showFormMessage(contactForm, result.message, false);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      showFormMessage(contactForm, 'An error occurred. Please try again.', false);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });
}

// Import Google Sheets integration functions
async function submitToGoogleSheets(formData) {
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzthcmGVS1Yt-9YJTOvOhFzvYoWlSw_YYjsIXZqnsNjsB3ds3s26MCpISC8wenW8i8f/exec';
  
  try {
    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        timestamp: new Date().toISOString(),
      }),
    });

    return { success: true, message: 'Form submitted successfully!' };
  } catch (error) {
    console.error('Error submitting to Google Sheets:', error);
    return { success: false, message: 'Error submitting form. Please try again.' };
  }
}

function showFormMessage(form, message, isSuccess) {
  const existingMessage = form.querySelector('.form-message');
  if (existingMessage) {
    existingMessage.remove();
  }

  const messageEl = document.createElement('div');
  messageEl.className = `form-message ${isSuccess ? 'success' : 'error'}`;
  messageEl.textContent = message;
  messageEl.setAttribute('role', 'alert');

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.parentNode.insertBefore(messageEl, submitBtn);

  if (isSuccess) {
    setTimeout(() => {
      messageEl.remove();
    }, 5000);
  }
}

function resetFormFields(form) {
  form.reset();
}
