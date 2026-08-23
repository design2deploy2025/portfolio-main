// mobile nav toggle with overlay and drawer behavior
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
let navOverlay = null;

function createOverlay(){
  if (navOverlay) return navOverlay;
  const o = document.createElement('div');
  o.className = 'nav-overlay';
  o.id = 'navOverlay';
  o.addEventListener('click', closeNav);
  document.body.appendChild(o);
  navOverlay = o;
  return navOverlay;
}

function openNav(){
  navLinks.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  const o = createOverlay();
  // allow CSS transition
  requestAnimationFrame(() => o.classList.add('show'));
}

function closeNav(){
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  if (navOverlay){
  let _savedFocus = null;

    navOverlay.classList.remove('show');
    // remove after transition
    setTimeout(() => { if (navOverlay && navOverlay.parentNode) navOverlay.parentNode.removeChild(navOverlay); navOverlay = null; }, 260);
  }
}

if (navToggle && navLinks){
  navToggle.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) closeNav(); else openNav();
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeNav()));
}
    // save focus
    _savedFocus = document.activeElement;

// scroll reveal
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    // add close button if missing
    if (!navLinks.querySelector('.nav-close')){
      const btn = document.createElement('button');
      btn.className = 'nav-close';
      btn.setAttribute('aria-label', 'Close navigation');
      btn.innerHTML = '✕';
      btn.addEventListener('click', closeNav);
      navLinks.appendChild(btn);
    }
    // focus first link for keyboard users
    const focusable = navLinks.querySelectorAll('a,button,input,select,textarea');
    if (focusable.length) focusable[0].focus();
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    document.body.classList.remove('nav-open');
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
    // restore focus
    if (_savedFocus && typeof _savedFocus.focus === 'function') _savedFocus.focus();
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);

  // keyboard handling: Escape to close and simple focus trap
  document.addEventListener('keydown', (e) => {
    if (!navLinks) return;
    if (e.key === 'Escape' && navLinks.classList.contains('open')){
      closeNav();
      return;
    }
    if (!navLinks.classList.contains('open')) return;
    if (e.key === 'Tab'){
      const focusable = Array.from(navLinks.querySelectorAll('a,button,input,select,textarea')).filter(n => !n.disabled && n.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first){
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last){
        e.preventDefault(); first.focus();
      }
    }
  });
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const type = (formData.get('type') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    const subject = encodeURIComponent('New project inquiry');
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nProject type: ${type}\n\nBusiness details:\n${message}`
    );

    window.location.href = `mailto:hello@design2deploy.com?subject=${subject}&body=${body}`;
  });
}
