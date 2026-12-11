/* =========================================
   NEEDERS NEST - Main JavaScript
   ========================================= */

/* ---- Page Loader ---- */
window.addEventListener('load', () => {
  const spinner = document.getElementById('spinner');
  if (spinner) {
    setTimeout(() => spinner.classList.add('hidden'), 400);
  }
  initScrollReveal();
  initProgressBars();
});

/* ---- Navbar ---- */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    // Highlight active nav link
    highlightActiveNav();
  });
}

if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
}

// Close mobile menu when a link is clicked
document.querySelectorAll('.mobile-nav-link, .mobile-sub-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu?.classList.remove('open');
    navToggle?.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// Mobile expandable accordion menu
document.querySelectorAll('.mobile-acc-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = btn.nextElementSibling;
    if (!panel) return;
    const isOpen = panel.classList.toggle('open');
    btn.classList.toggle('active', isOpen);
  });
});

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
  if (mobileMenu?.classList.contains('open') &&
      !mobileMenu.contains(e.target) &&
      !navToggle?.contains(e.target)) {
    mobileMenu.classList.remove('open');
    navToggle?.classList.remove('active');
    document.body.style.overflow = '';
  }
});

function highlightActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    link.classList.toggle('active',
      href !== '' && href !== '#' && (path.endsWith(href) || path.includes(href.replace('.html',''))));
  });
}

/* ---- Notice Banner ---- */
document.querySelectorAll('.notice-close').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.notice-banner')?.remove();
  });
});

/* ---- Button Ripple ---- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement('span');
  ripple.classList.add('ripple');
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
});

/* ---- Scroll Reveal (IntersectionObserver) ---- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .scale-in-photo, .stagger-item, .founder-motto');
  if (!revealEls.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.classList.contains('founder-motto')) {
          entry.target.classList.add('motto-active');
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => observer.observe(el));
}

/* ---- Replay / Trigger Section Stagger Animation ---- */
function triggerSectionAnimation(sectionEl) {
  if (!sectionEl) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = sectionEl.querySelectorAll('.reveal, .scale-in-photo, .stagger-item, .founder-motto');
  if (prefersReduced) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }
  items.forEach(el => el.classList.remove('visible', 'motto-active'));
  void sectionEl.offsetWidth;
  requestAnimationFrame(() => {
    items.forEach(el => {
      el.classList.add('visible');
      if (el.classList.contains('founder-motto')) {
        setTimeout(() => el.classList.add('motto-active'), 480);
      }
    });
  });
}

/* ---- Category Card Navigation (preserves mouse drag text selection) ---- */
document.querySelectorAll('.cat-card[data-cat-link]').forEach(card => {
  card.addEventListener('click', () => {
    const selectedText = window.getSelection ? window.getSelection().toString().trim() : '';
    if (selectedText.length > 0) return;
    const url = card.dataset.catLink;
    if (url) window.location.href = url;
  });
});

/* ---- Progress Bars ---- */
function initProgressBars() {
  const bars = document.querySelectorAll('.progress-fill, .ep-fill');
  if (!bars.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const target = bar.dataset.width || '0';
        bar.style.width = target + '%';
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(bar => observer.observe(bar));
}

/* ---- Modal ---- */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}
// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
});
// Close buttons
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.modal-overlay')?.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ---- Course Card "View Course" ---- */
document.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('[data-course-link]');
  if (viewBtn) {
    const link = viewBtn.dataset.courseLink;
    if (link) window.location.href = link;
  }
});

/* ---- Course Filter ---- */
const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
const courseCards = document.querySelectorAll('.course-card[data-category]');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    courseCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.display = match ? '' : 'none';
      if (match) {
        card.style.animation = 'none';
        card.offsetHeight; // reflow
        card.style.animation = '';
        card.classList.add('reveal');
      }
    });
  });
});

/* ---- Course Search ---- */
const searchInput = document.getElementById('courseSearch');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    document.querySelectorAll('.course-card[data-category]').forEach(card => {
      const title = card.querySelector('.course-title')?.textContent.toLowerCase() || '';
      const desc = card.querySelector('.course-desc')?.textContent.toLowerCase() || '';
      card.style.display = (title.includes(q) || desc.includes(q)) ? '' : 'none';
    });
  });
}

/* ---- Curriculum Accordion ---- */
document.querySelectorAll('.curriculum-header').forEach(header => {
  header.addEventListener('click', () => {
    const body = header.nextElementSibling;
    const isOpen = body.classList.toggle('open');
    header.querySelector('.acc-icon').textContent = isOpen ? '−' : '+';
  });
});

/* ---- FAQ Accordion ---- */
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const faqItem = q.parentElement;
    const isOpen = q.classList.toggle('open');
    faqItem.querySelector('.faq-a').classList.toggle('open', isOpen);
  });
});

/* ---- Tabs ---- */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabGroup = btn.closest('[data-tabs]') || btn.parentElement.parentElement;
    const panelId = btn.dataset.tab;
    // Deactivate all in group
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    // Hide all panels
    tabGroup.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.add('active');
  });
});

/* ---- Toast Notification ---- */
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.classList.add('toast-container');
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.classList.add('toast', type);
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || '✅'}</span>
    <span class="toast-text">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = '0.3s ease'; setTimeout(() => toast.remove(), 350); }, 4000);
}

/* ---- Form Validation ---- */
function validateForm(formEl) {
  let valid = true;
  const inputs = formEl.querySelectorAll('[required]');
  inputs.forEach(input => {
    const error = input.parentElement.querySelector('.form-error') || formEl.querySelector(`[data-error="${input.name}"]`);
    input.classList.remove('error');
    if (error) error.classList.remove('show');
    if (!input.value.trim()) {
      input.classList.add('error');
      if (error) { error.textContent = 'This field is required.'; error.classList.add('show'); }
      valid = false;
    } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      input.classList.add('error');
      if (error) { error.textContent = 'Enter a valid email address.'; error.classList.add('show'); }
      valid = false;
    } else if (input.type === 'password' && input.value.length < 6) {
      input.classList.add('error');
      if (error) { error.textContent = 'Password must be at least 6 characters.'; error.classList.add('show'); }
      valid = false;
    }
  });
  return valid;
}

/* ---- Backend API & CSRF Helper ---- */
function getApiBase() {
  return window.location.pathname.includes('/pages/') ? '../api' : 'api';
}

let cachedCsrfToken = '';
async function fetchCsrfToken() {
  if (cachedCsrfToken) return cachedCsrfToken;
  const res = await fetch(`${getApiBase()}/health.php`, { credentials: 'same-origin' });
  const data = await res.json();
  if (data && data.csrf_token) {
    cachedCsrfToken = data.csrf_token;
  }
  return cachedCsrfToken;
}

function applyServerFieldErrors(formEl, errors) {
  if (!errors || typeof errors !== 'object') return;
  Object.entries(errors).forEach(([field, msg]) => {
    const input = formEl.querySelector(`[name="${field}"]`);
    if (!input) return;
    input.classList.add('error');
    const errEl = input.closest('.form-group')?.querySelector('.form-error');
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.add('show');
    }
  });
}

/* ---- Registration Form (PHP Backend) ---- */
const regForm = document.getElementById('regForm');
if (regForm) {
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(regForm)) return;

    const pwd = regForm.querySelector('[name="password"]')?.value || '';
    const cpwd = regForm.querySelector('[name="confirmPassword"]')?.value || '';
    if (pwd !== cpwd) return;

    const submitBtn = regForm.querySelector('[type="submit"]');
    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    try {
      const token = await fetchCsrfToken();
      const payload = {
        firstName: regForm.firstName.value.trim(),
        lastName: regForm.lastName.value.trim(),
        email: regForm.email.value.trim(),
        mobile: regForm.mobile.value.trim(),
        userType: regForm.userType.value,
        password: pwd,
        confirmPassword: cpwd,
        referral: regForm.referral?.value.trim() || '',
        terms: regForm.terms?.checked || false,
        newsletter: regForm.newsletter?.checked || false,
        selectedCourse: regForm.selectedCourse?.value || ''
      };

      const res = await fetch(`${getApiBase()}/auth/register.php`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        applyServerFieldErrors(regForm, data.errors);
        showToast(data.error || 'Registration failed.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        return;
      }

      showSuccessState(regForm, 'Account Created! 🎉', 'Welcome to NEEDERS NEST! Redirecting to your Student Dashboard...');
      setTimeout(() => {
        window.location.href = data.redirect || 'student-dashboard.html';
      }, 1200);
    } catch (err) {
      // Static/offline fallback when PHP/XAMPP is not running
      const email = regForm.email.value.trim().toLowerCase();
      const users = JSON.parse(localStorage.getItem('nn_local_users_v1') || '[]');
      if (users.some(u => u.email === email)) {
        applyServerFieldErrors(regForm, { email: 'This email is already registered.' });
        showToast('This email is already registered.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        return;
      }
      const newUser = {
        first_name: regForm.firstName.value.trim(),
        last_name: regForm.lastName.value.trim(),
        email,
        mobile: regForm.mobile.value.trim(),
        user_category: regForm.userType.value,
        password: pwd,
        role: 'student',
        selectedCourse: regForm.selectedCourse?.value || ''
      };
      users.push(newUser);
      localStorage.setItem('nn_local_users_v1', JSON.stringify(users));
      localStorage.setItem('nn_local_session_v1', JSON.stringify(newUser));
      showSuccessState(regForm, 'Account Created! 🎉', 'Welcome to NEEDERS NEST! Redirecting to your Student Dashboard...');
      setTimeout(() => { window.location.href = 'student-dashboard.html'; }, 1200);
    }
  });
}

/* ---- Login Form (PHP Backend) ---- */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(loginForm)) return;

    const submitBtn = loginForm.querySelector('[type="submit"]');
    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';

    try {
      const token = await fetchCsrfToken();
      const res = await fetch(`${getApiBase()}/auth/login.php`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token
        },
        body: JSON.stringify({
          email: loginForm.email.value.trim(),
          password: loginForm.password.value
        })
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        showToast(data.error || 'Invalid email or password.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        return;
      }

      showToast('Signed in successfully!', 'success');
      window.location.href = data.redirect || 'student-dashboard.html';
    } catch (err) {
      // Static/offline fallback when PHP/XAMPP is not running
      const email = loginForm.email.value.trim().toLowerCase();
      const pwd = loginForm.password.value;
      const users = JSON.parse(localStorage.getItem('nn_local_users_v1') || '[]');
      const match = users.find(u => u.email === email && u.password === pwd);
      if (match) {
        localStorage.setItem('nn_local_session_v1', JSON.stringify(match));
        showToast('Signed in successfully!', 'success');
        window.location.href = match.role === 'admin' ? 'admin-dashboard.html' : 'student-dashboard.html';
        return;
      }
      if (users.length === 0) {
        showToast('Signed in (offline preview mode).', 'success');
        window.location.href = 'student-dashboard.html';
        return;
      }
      showToast('Invalid email or password.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
}

/* ---- Logout Handler (Student & Admin Sidebars) ---- */
document.querySelectorAll('.sidebar-link[href="login.html"]').forEach(link => {
  link.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      const token = await fetchCsrfToken();
      await fetch(`${getApiBase()}/auth/logout.php`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': token }
      });
    } catch (_) {}
    window.location.href = 'login.html';
  });
});

/* ---- Contact Form (PHP Backend) ---- */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(contactForm)) return;
    const submitBtn = contactForm.querySelector('[type="submit"]');
    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      setTimeout(() => {
        showSuccessState(contactForm, 'Message Sent! ✅', 'We\'ve received your message and will get back to you within 24 hours.');
      }, 900);
      return;
    }

    try {
      const token = await fetchCsrfToken();
      const res = await fetch(`${getApiBase()}/contact/submit.php`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
        body: JSON.stringify({
          name: contactForm.name.value.trim(),
          email: contactForm.email.value.trim(),
          mobile: contactForm.mobile?.value.trim() || '',
          subject: contactForm.subject.value,
          message: contactForm.message.value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Could not send message.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        return;
      }
      showSuccessState(contactForm, 'Message Sent! ✅', data.message || 'We\'ve received your message and will get back to you within 24 hours.');
    } catch (_) {
      showToast('Server unavailable. Please try again.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
}

/* ---- Feedback Form (Envelope + Paper Plane + Real Status Handling) ---- */
const feedbackForm = document.getElementById('feedbackForm');
if (feedbackForm) {
  const submitBtn = document.getElementById('feedbackSubmitBtn') || feedbackForm.querySelector('[type="submit"]');
  const stage = document.getElementById('feedbackStage');
  const sendingPanel = document.getElementById('fbSendingPanel');
  const successPanel = document.getElementById('fbSuccessPanel');
  const errorPanel = document.getElementById('fbErrorPanel');
  const successSub = document.getElementById('fbSuccessSub');
  const errorMsg = document.getElementById('fbErrorMsg');
  const anotherBtn = document.getElementById('fbAnotherBtn');
  const retryBtn = document.getElementById('fbRetryBtn');
  const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : 'Submit Feedback <span class="btn-arrow">→</span>';
  let isSubmittingFeedback = false;

  function showStagePanel(panel) {
    [sendingPanel, successPanel, errorPanel].forEach(p => p?.classList.remove('show'));
    panel?.classList.add('show');
    stage?.classList.add('active');
  }

  function resetFeedbackButton() {
    if (!submitBtn) return;
    submitBtn.disabled = false;
    submitBtn.innerHTML = defaultBtnHtml;
  }

  async function submitFeedbackPayload(formEl) {
    const endpoint = formEl.dataset.endpoint;
    const payload = {
      name: formEl.name.value.trim(),
      course: formEl.course ? formEl.course.value.trim() : '',
      rating: formEl.rating.value,
      message: formEl.message.value.trim(),
      submittedAt: new Date().toISOString()
    };

    if (endpoint && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      const token = await fetchCsrfToken();
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error('Server returned an error while submitting feedback.');
      }
      const data = await response.json().catch(() => ({}));
      return { emailConfigured: Boolean(data.emailSent) };
    }

    // Phase 1 (No email backend configured yet): persist locally and confirm real storage status
    const key = 'nn_student_feedback_v1';
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push(payload);
    localStorage.setItem(key, JSON.stringify(existing));
    return { emailConfigured: false };
  }

  feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmittingFeedback || !validateForm(feedbackForm)) return;

    isSubmittingFeedback = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> Sending Feedback…';
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minAnimMs = prefersReduced ? 120 : 1350;

    if (stage) {
      stage.classList.remove('sending');
      showStagePanel(sendingPanel);
      void stage.offsetWidth;
      stage.classList.add('sending');
    }

    const startTime = Date.now();
    try {
      const result = await submitFeedbackPayload(feedbackForm);
      const elapsed = Date.now() - startTime;
      const waitMs = Math.max(0, minAnimMs - elapsed);

      setTimeout(() => {
        stage?.classList.remove('sending');
        if (successSub) {
          successSub.textContent = result.emailConfigured
            ? 'Your feedback has been received successfully. We appreciate your time and valuable suggestions.'
            : 'Feedback Submitted Successfully. Your feedback has been received successfully. We appreciate your time and valuable suggestions.';
        }
        showStagePanel(successPanel);
        isSubmittingFeedback = false;
      }, waitMs);
    } catch (err) {
      stage?.classList.remove('sending');
      if (errorMsg) {
        errorMsg.textContent = 'Unable to submit your feedback right now. Your entered feedback is preserved — please try again.';
      }
      showStagePanel(errorPanel);
      resetFeedbackButton();
      isSubmittingFeedback = false;
    }
  });

  anotherBtn?.addEventListener('click', () => {
    feedbackForm.reset();
    stage?.classList.remove('active', 'sending');
    [sendingPanel, successPanel, errorPanel].forEach(p => p?.classList.remove('show'));
    resetFeedbackButton();
  });

  retryBtn?.addEventListener('click', () => {
    stage?.classList.remove('active', 'sending');
    [sendingPanel, successPanel, errorPanel].forEach(p => p?.classList.remove('show'));
    resetFeedbackButton();
  });
}

function showSuccessState(form, title, msg) {
  const wrap = form.closest('.modal') || form.closest('.auth-card') || form.closest('.contact-form-card') || form.parentElement;
  const successHtml = `
    <div class="success-wrap">
      <div class="success-circle">✅</div>
      <h3 class="success-title">${title}</h3>
      <p class="success-sub">${msg}</p>
      <a href="index.html" class="btn btn-primary" style="margin-top:20px;display:inline-flex">Go Home <span class="btn-arrow">→</span></a>
    </div>`;
  wrap.innerHTML = successHtml;
}

/* ---- Enrollment Button ---- */
document.querySelectorAll('[data-enroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const course = btn.dataset.enroll;
    openModal('enrollModal');
    const enrollTitle = document.getElementById('enrollCourseName');
    if (enrollTitle) enrollTitle.textContent = course;
  });
});
document.getElementById('enrollConfirm')?.addEventListener('click', () => {
  closeModal('enrollModal');
  showToast('Successfully enrolled! Check your dashboard.', 'success');
});

/* ---- Password Toggle ---- */
document.querySelectorAll('.pass-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.textContent = isPass ? '🙈' : '👁️';
  });
});

/* ---- Sidebar Dashboard links ---- */
document.querySelectorAll('.sidebar-link[data-section]').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    const section = link.dataset.section;
    document.querySelectorAll('.dash-section').forEach(s => s.style.display = 'none');
    const target = document.getElementById('dash-' + section);
    if (target) target.style.display = 'block';
  });
});

/* ---- 3D Coin-Flip Reveal for About Me, Founder, and Author ---- */
const COIN_SECTIONS = {
  '#about-me': 'Unlocking About Me',
  '#founder': 'Unlocking Founder',
  '#author': 'Unlocking About Author'
};
let coinFlipTimer = null;
let coinHideTimer = null;

function ensureCoinOverlay() {
  let overlay = document.getElementById('coinOverlay');
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.id = 'coinOverlay';
  overlay.className = 'coin-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="coin-stage">
      <div class="coin-3d">
        <div class="coin-face coin-front">
          <div class="coin-ring"></div>
          <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
            <path d="M18 4C10.3 4 4 10.3 4 18s6.3 14 14 14 14-6.3 14-14S25.7 4 18 4zm0 4c1.6 0 2.8 1.2 2.8 2.8S19.6 13.6 18 13.6s-2.8-1.2-2.8-2.8S16.4 8 18 8zm-7 9.5h14v2H11v-2zm2 4h10v2H13v-2zm-2 4h14v2H11v-2z"/>
          </svg>
          <span class="coin-brand-label">NEEDERS NEST</span>
        </div>
        <div class="coin-face coin-back">
          <div class="coin-ring"></div>
          <svg viewBox="0 0 36 36" fill="none" stroke="#009E4F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 26C9 15 17 8 28 8c0 11-7 19-18 19-1 0-1-1-1-1z" fill="rgba(0,158,79,0.22)"/>
            <path d="M9 26c4-5 10-10 17-15"/>
          </svg>
          <span class="coin-brand-label">LEARN · GROW</span>
        </div>
      </div>
      <div class="coin-shadow"></div>
    </div>
    <div class="coin-caption" id="coinCaption">Unlocking Section</div>
  `;
  document.body.appendChild(overlay);
  return overlay;
}

function resetSectionReveal(sectionEl) {
  if (!sectionEl) return;
  const items = sectionEl.querySelectorAll('.reveal, .scale-in-photo, .stagger-item, .founder-motto');
  items.forEach(el => el.classList.remove('visible', 'motto-active'));
}

function playCoinReveal(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    target.scrollIntoView({ behavior: 'auto', block: 'start' });
    triggerSectionAnimation(target);
    return;
  }

  if (coinFlipTimer) clearTimeout(coinFlipTimer);
  if (coinHideTimer) clearTimeout(coinHideTimer);

  const overlay = ensureCoinOverlay();
  const caption = document.getElementById('coinCaption');
  if (caption) caption.textContent = COIN_SECTIONS[hash] || 'Unlocking Section';

  // Reset target content so it unlocks cleanly after the coin lands
  resetSectionReveal(target);
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });

  overlay.classList.remove('flipping');
  overlay.classList.add('active');
  void overlay.offsetWidth;
  overlay.classList.add('flipping');

  coinFlipTimer = setTimeout(() => {
    overlay.classList.remove('active');
    coinHideTimer = setTimeout(() => {
      overlay.classList.remove('flipping');
    }, 280);
    triggerSectionAnimation(target);
  }, 1250);
}

/* ---- Smooth scroll & Coin-Flip for anchor & cross-page links ---- */
document.querySelectorAll('a[href*="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const rawHref = a.getAttribute('href');
    if (!rawHref || rawHref === '#') return;
    const hashIdx = rawHref.indexOf('#');
    const hash = rawHref.slice(hashIdx);
    const pathPart = rawHref.slice(0, hashIdx);

    // Cross-page link to about.html#about-me / #founder / #author
    if (pathPart && COIN_SECTIONS[hash]) {
      const target = document.querySelector(hash);
      if (!target) {
        try { sessionStorage.setItem('nn_coin_target', hash); } catch (_) {}
        return;
      }
    }

    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      if (mobileMenu?.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        navToggle?.classList.remove('active');
        document.body.style.overflow = '';
      }
      if (COIN_SECTIONS[hash]) {
        playCoinReveal(hash);
      } else {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    }
  });
});

/* ---- Play Coin-Flip only when navigated via Founder / Author / About Me link ---- */
window.addEventListener('load', () => {
  let pendingCoin = null;
  try {
    pendingCoin = sessionStorage.getItem('nn_coin_target');
    if (pendingCoin) sessionStorage.removeItem('nn_coin_target');
  } catch (_) {}

  if (pendingCoin && COIN_SECTIONS[pendingCoin] && document.querySelector(pendingCoin)) {
    setTimeout(() => playCoinReveal(pendingCoin), 420);
  }
});

/* ---- Sticky header class on specific pages ---- */
highlightActiveNav();

/* ---- Counter Animation ---- */
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = Math.floor(current).toLocaleString() + (el.dataset.suffix || '');
  }, 16);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

/* ---- Admin: Confirm Delete ---- */
document.querySelectorAll('.action-btn.delete').forEach(btn => {
  btn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete this item?')) {
      const row = btn.closest('tr') || btn.closest('.admin-item');
      row?.remove();
      showToast('Item deleted successfully.', 'success');
    }
  });
});

/* ---- Admin: Toggle Active Status ---- */
document.querySelectorAll('[data-toggle-status]').forEach(btn => {
  btn.addEventListener('click', () => {
    const badge = btn.closest('tr')?.querySelector('.status-badge');
    if (!badge) return;
    if (badge.classList.contains('status-active')) {
      badge.classList.replace('status-active', 'status-inactive');
      badge.textContent = 'Inactive';
    } else {
      badge.classList.replace('status-inactive', 'status-active');
      badge.textContent = 'Active';
    }
  });
});

/* ---- Course: Sticky Buy Card scroll behavior ---- */
const stickyCard = document.querySelector('.course-sticky');
if (stickyCard) {
  window.addEventListener('scroll', () => {
    // Already handled by CSS position:sticky
  });
}

/* ---- Floating WhatsApp Chat Button ---- */
// Configure official NEEDERS NEST WhatsApp number here (international format, no +, spaces, or hyphens):
const NEEDERS_NEST_WHATSAPP_NUMBER = '918438919677';
const NEEDERS_NEST_WHATSAPP_MESSAGE = 'Hello NEEDERS NEST! I would like to know more about your courses and learning programs.';

(function initFloatingWhatsApp() {
  if (!document.body || document.getElementById('waFloatBtn')) return;
  const encodedMsg = encodeURIComponent(NEEDERS_NEST_WHATSAPP_MESSAGE);
  const waUrl = `https://wa.me/${NEEDERS_NEST_WHATSAPP_NUMBER}?text=${encodedMsg}`;

  const wrap = document.createElement('div');
  wrap.className = 'wa-float-wrap';
  wrap.innerHTML = `
    <span class="wa-tooltip" aria-hidden="true">Chat with Us</span>
    <a id="waFloatBtn"
       class="wa-float-btn"
       href="${waUrl}"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="Chat with Us on WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.347.614 4.64 1.773 6.667L2.667 29.333l6.84-1.747A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667zm7.768 18.88c-.325.915-1.91 1.747-2.64 1.855-.676.1-1.53.142-2.469-.156-.57-.182-1.3-.422-2.238-.828-3.937-1.7-6.509-5.67-6.705-5.932-.195-.261-1.6-2.129-1.6-4.06 0-1.932 1.012-2.882 1.372-3.275.36-.393.784-.492 1.045-.492.26 0 .522.003.75.014.24.012.562-.092.88.672.326.784 1.108 2.707 1.206 2.904.098.196.163.425.033.686-.13.26-.195.425-.39.654-.196.23-.412.513-.588.688-.196.196-.4.408-.172.8.229.393 1.017 1.678 2.184 2.718 1.501 1.339 2.767 1.754 3.16 1.95.392.196.621.163.85-.098.228-.261.979-1.142 1.24-1.535.261-.393.522-.327.881-.196.36.131 2.286 1.078 2.678 1.274.392.196.653.294.75.458.099.164.099.948-.226 1.863z"/>
      </svg>
    </a>
  `;
  document.body.appendChild(wrap);
})();

/* ---- Floating Instagram Button ---- */
const NEEDERS_NEST_INSTAGRAM_URL = 'https://www.instagram.com/needersnest/';

(function initFloatingInstagram() {
  if (!document.body || document.getElementById('igFloatBtn')) return;

  const wrap = document.createElement('div');
  wrap.className = 'ig-float-wrap';
  wrap.innerHTML = `
    <span class="wa-tooltip" aria-hidden="true">Follow on Instagram</span>
    <a id="igFloatBtn"
       class="ig-float-btn"
       href="${NEEDERS_NEST_INSTAGRAM_URL}"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="Follow NEEDERS NEST on Instagram">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z"/>
      </svg>
    </a>
  `;
  document.body.appendChild(wrap);
})();

/* ---- Animated Mentor Profile Card Modal ---- */
const MENTORS_DATA = {
  oviya: {
    name: 'Ms. Oviya Saravanan',
    role: 'Founder & Visionary – Needers Nest',
    photo: '../images/founder.png',
    qualification: '',
    experience: 'Trained 200+ Phonics & 140+ Spoken English Learners',
    specialization: 'Phonics, Spoken English, Confidence & Life Skills',
    bio: 'Ms. Oviya Saravanan is an aspiring education entrepreneur, passionate educator and lifelong learner who founded Needers Nest to connect learners, educators and trainers through knowledge sharing and skill development.'
  },
  poornima: {
    name: 'Poornima Saravanan',
    role: 'Co-Founder – NEEDERS NEST',
    photo: '../images/poornima.jpg',
    qualification: 'B.Pharm',
    experience: 'Academic Achiever & Social Contributor',
    specialization: 'Leadership, Knowledge Sharing & Social Impact',
    bio: 'Poornima Saravanan is a B.Pharm graduate, academic achiever, and dedicated social contributor with a passion for learning, leadership, and social impact. As a Co-Founder of NEEDERS NEST, she shares the vision of empowering learners, encouraging knowledge sharing, and nurturing future leaders. “Knowledge becomes more powerful when it is shared, and success becomes meaningful when it inspires others.”'
  },
  vaishnavi: {
    name: 'Vaishnavi Saravanan',
    role: 'Co-Founder – Needers Nest | Educator | Author',
    photo: '../images/vaishnavi.jpg',
    qualification: 'Biochemistry Graduate',
    experience: 'Trained 200+ Students · Author (Ancient Indian History)',
    specialization: 'Education, Leadership & Community Empowerment',
    bio: 'A Biochemistry graduate, Educator and Author passionate about knowledge, leadership and humanity. Having trained 200+ students and authored a book on Ancient Indian History, she is dedicated to empowering individuals and creating meaningful opportunities through education. Motto: Educate Minds. Empower Lives. Connect Hearts. Serve Humanity.'
  },
  karthikeyan: {
    name: 'V. Karthikeyan',
    role: 'Founder & MD',
    photo: '../images/karthikeyan.jpg',
    qualification: '',
    experience: '',
    specialization: 'Karthikeyan Analysis Study Circle & Learning Resources, Chennai - 34',
    bio: 'Founder & MD of Karthikeyan Analysis Study Circle & Learning Resources, Chennai - 34, supporting learners with structured academic resources and mentorship.'
  },
  priyankaa: {
    name: 'Ms. S. Priyankaa., M.Sc',
    role: 'Department of School Education',
    photo: '../images/priyankaa.jpg',
    qualification: 'M.Sc',
    experience: '',
    specialization: 'School Education · Government of Tamil Nadu',
    bio: 'Educator serving in the Department of School Education, Government of Tamil Nadu, mentoring school learners toward academic confidence.'
  },
  praveen: {
    name: 'K. Praveen Kumar, M.E.',
    role: 'Technical Assistant',
    photo: '../images/praveen.jpg',
    qualification: 'M.E.',
    experience: '',
    specialization: 'Highway Department',
    bio: 'Technical Assistant in the Highway Department, guiding students with practical career perspective and engineering insight.'
  },
  ramkumar: {
    name: 'K. Ramkumar, B.E., M.B.A.',
    role: 'Builder by Profession',
    photo: '../images/ramkumar.jpg',
    qualification: 'B.E., M.B.A.',
    experience: '',
    specialization: 'Construction & Infrastructure',
    bio: 'Builder by Profession with B.E. and M.B.A. qualifications, supporting NEEDERS NEST learners with practical industry and leadership perspective.'
  }
};

(function initMentorProfileModal() {
  const cards = document.querySelectorAll('.mentor-card[data-mentor-id]');
  if (!cards.length) return;

  let overlay = document.getElementById('mentorModalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'mentorModalOverlay';
    overlay.className = 'mentor-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'mentorModalName');
    overlay.innerHTML = `
      <div class="mentor-modal">
        <button type="button" class="mentor-modal-close" id="mentorModalClose" aria-label="Close Mentor Profile">✕</button>
        <div class="mentor-modal-grid">
          <img class="mentor-modal-photo" id="mentorModalPhoto" src="" alt="">
          <div>
            <h3 class="mentor-modal-name mentor-stagger ms-1" id="mentorModalName"></h3>
            <div class="mentor-modal-role mentor-stagger ms-2" id="mentorModalRole"></div>
            <div class="mentor-meta-list mentor-stagger ms-3" id="mentorModalMeta"></div>
            <p class="mentor-modal-bio mentor-stagger ms-4" id="mentorModalBio"></p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const closeBtn = document.getElementById('mentorModalClose');
  const photoEl = document.getElementById('mentorModalPhoto');
  const nameEl = document.getElementById('mentorModalName');
  const roleEl = document.getElementById('mentorModalRole');
  const metaEl = document.getElementById('mentorModalMeta');
  const bioEl = document.getElementById('mentorModalBio');

  function openMentor(id) {
    const m = MENTORS_DATA[id];
    if (!m) return;
    photoEl.src = m.photo;
    photoEl.alt = m.name;
    nameEl.innerHTML = `<span>${m.name}</span>`;
    roleEl.textContent = m.role;

    const metaItems = [];
    if (m.qualification) metaItems.push(`<div class="mentor-meta-item"><strong>Qualification:</strong> ${m.qualification}</div>`);
    if (m.experience) metaItems.push(`<div class="mentor-meta-item"><strong>Experience:</strong> ${m.experience}</div>`);
    if (m.specialization) metaItems.push(`<div class="mentor-meta-item"><strong>Specialization:</strong> <span class="hl">${m.specialization}</span></div>`);

    if (metaItems.length) {
      metaEl.innerHTML = metaItems.join('');
      metaEl.style.display = 'flex';
    } else {
      metaEl.style.display = 'none';
    }

    bioEl.textContent = m.bio;
    document.body.style.overflow = 'hidden';
    overlay.classList.add('open');
    setTimeout(() => closeBtn?.focus(), 60);
  }

  function closeMentor() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  cards.forEach(card => {
    card.setAttribute('tabindex', '0');
    card.addEventListener('click', (e) => {
      const selected = window.getSelection ? window.getSelection().toString().trim() : '';
      if (selected.length > 0 && !e.target.closest('.mentor-view-btn')) return;
      openMentor(card.dataset.mentorId);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMentor(card.dataset.mentorId);
      }
    });
  });

  closeBtn?.addEventListener('click', closeMentor);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeMentor();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeMentor();
    }
  });
})();

console.log('🌱 Needers Nest JS loaded successfully!');

