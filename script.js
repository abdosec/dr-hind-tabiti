/* ============================================================
   Dr Hind Tabiti — Médecine Générale & Esthétique
   script.js — Interactions, Animations, Bilingual
   ============================================================ */

'use strict';

/* ── STATE ─────────────────────────────────────────────────── */
let currentLang  = 'fr';
let currentTheme = 'light';
let statsAnimated = false;

/* ── DOM READY ──────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  initLoader();
  initTheme();
  initLang();
  initNavbar();
  initScrollProgress();
  initReveal();
  initCursor();
  initBackToTop();
  initForm();
  initGalleryHover();
  initNavOverlay();
  renderYear();

});

/* ══════════════════════════════════════════════════════════════
   1. LOADER
══════════════════════════════════════════════════════════════ */
function initLoader() {
  const loader = document.getElementById('loader');
  document.body.style.overflow = 'hidden';

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('out');
      document.body.style.overflow = '';
      // Trigger initial reveals after loader
      setTimeout(checkReveal, 100);
    }, 900);
  });

  // Safety fallback
  setTimeout(() => {
    loader.classList.add('out');
    document.body.style.overflow = '';
  }, 3500);
}

/* ══════════════════════════════════════════════════════════════
   2. THEME TOGGLE (Light / Dark)
══════════════════════════════════════════════════════════════ */
function initTheme() {
  const btn = document.getElementById('btnTheme');
  const html = document.documentElement;

  // Load saved theme
  const saved = localStorage.getItem('dht-theme') || 'light';
  currentTheme = saved;
  html.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', currentTheme);
    localStorage.setItem('dht-theme', currentTheme);
  });
}

/* ══════════════════════════════════════════════════════════════
   3. BILINGUAL TOGGLE (FR / AR)
══════════════════════════════════════════════════════════════ */
function initLang() {
  const btn  = document.getElementById('btnLang');
  const html = document.documentElement;

  const saved = localStorage.getItem('dht-lang') || 'fr';
  currentLang = saved;
  applyLang(saved);

  btn.addEventListener('click', () => {
    currentLang = currentLang === 'fr' ? 'ar' : 'fr';
    applyLang(currentLang);
    localStorage.setItem('dht-lang', currentLang);
  });
}

function applyLang(lang) {
  const html = document.documentElement;
  html.setAttribute('lang', lang);
  html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  html.setAttribute('data-lang', lang);

  // Translate all elements with data-fr / data-ar
  document.querySelectorAll('[data-fr],[data-ar]').forEach(el => {
    const txt = lang === 'ar' ? el.dataset.ar : el.dataset.fr;
    if (txt !== undefined) el.textContent = txt;
  });

  // Translate placeholders
  document.querySelectorAll('[data-pfr],[data-par]').forEach(el => {
    const ph = lang === 'ar' ? el.dataset.par : el.dataset.pfr;
    if (ph !== undefined) el.placeholder = ph;
  });

  // Translate select options
  document.querySelectorAll('select option[data-fr]').forEach(opt => {
    const txt = lang === 'ar' ? opt.dataset.ar : opt.dataset.fr;
    if (txt !== undefined) opt.textContent = txt;
  });

  // Update active lang button highlight
  const btnFR = document.querySelector('.lang-fr');
  const btnAR = document.querySelector('.lang-ar');
  if (btnFR && btnAR) {
    btnFR.style.color = lang === 'fr' ? 'var(--blue)' : '';
    btnAR.style.color = lang === 'ar' ? 'var(--blue)' : '';
    btnFR.style.fontWeight = lang === 'fr' ? '700' : '';
    btnAR.style.fontWeight = lang === 'ar' ? '700' : '';
  }
}

/* ══════════════════════════════════════════════════════════════
   4. NAVBAR
══════════════════════════════════════════════════════════════ */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const burger  = document.getElementById('hamburger');
  const menu    = document.getElementById('navMenu');
  const links   = document.querySelectorAll('.nlink');

  // Sticky on scroll
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Hamburger toggle
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    menu.classList.toggle('open');
  });

  // Close on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      menu.classList.remove('open');
    });
  });

  // Active link on scroll using IntersectionObserver
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nlink[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => navObs.observe(s));

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   5. SCROLL PROGRESS BAR
══════════════════════════════════════════════════════════════ */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'progressBar';
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? scrolled / total : 0;
    bar.style.transform = `scaleX(${progress})`;
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════
   6. REVEAL ON SCROLL + COUNTER ANIMATION
══════════════════════════════════════════════════════════════ */
function initReveal() {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // Stats counter
  const statsObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      animateCounters();
    }
  }, { threshold: 0.5 });

  const statsEl = document.querySelector('.hero-stats');
  if (statsEl) statsObs.observe(statsEl);
}

function checkReveal() {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('visible');
    }
  });
}

function animateCounters() {
  document.querySelectorAll('.hstat-n[data-count]').forEach(el => {
    const target   = parseInt(el.dataset.count);
    const duration = 2000;
    const start    = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quad
      const eased    = 1 - (1 - progress) * (1 - progress);
      const current  = Math.round(eased * target);

      el.textContent = target >= 1000
        ? current.toLocaleString()
        : current.toString();

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
}

/* ══════════════════════════════════════════════════════════════
   7. CUSTOM CURSOR
══════════════════════════════════════════════════════════════ */
function initCursor() {
  // Only on desktop with fine pointer
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  if (!cursor || !cursorDot) return;

  let mx = 0, my = 0, cx = 0, cy = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursorDot.style.left = mx + 'px';
    cursorDot.style.top  = my + 'px';
  });

  const animCursor = () => {
    cx += (mx - cx) * 0.1;
    cy += (my - cy) * 0.1;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
    requestAnimationFrame(animCursor);
  };
  requestAnimationFrame(animCursor);

  // Scale on interactive elements
  const interactable = 'a, button, .srv-card, .testi-card, .gal-item, input, textarea, select';
  document.querySelectorAll(interactable).forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(1.6)';
      cursor.style.borderColor = 'var(--blue)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(1)';
      cursor.style.borderColor = '';
    });
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; cursorDot.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; cursorDot.style.opacity = '1'; });
}

/* ══════════════════════════════════════════════════════════════
   8. BACK TO TOP
══════════════════════════════════════════════════════════════ */
function initBackToTop() {
  const btn = document.getElementById('backTop');

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ══════════════════════════════════════════════════════════════
   9. CONTACT FORM
══════════════════════════════════════════════════════════════ */
function initForm() {
  const form    = document.getElementById('cForm');
  const success = document.getElementById('fSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const fname   = form.querySelector('[name="fname"]')?.value.trim();
    const message = form.querySelector('[name="message"]')?.value.trim();

    if (!fname || !message) {
      shakeEl(form);
      return;
    }

    const btn  = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.innerHTML = currentLang === 'ar'
      ? '<span>جاري الإرسال...</span>'
      : '<span>Envoi en cours...</span>';
    btn.disabled = true;

    setTimeout(() => {
      form.reset();
      success.classList.add('show');
      btn.innerHTML = orig;
      btn.disabled  = false;

      // Update success message in current lang
      const span = success.querySelector('span');
      if (span) {
        span.textContent = currentLang === 'ar'
          ? 'تم الإرسال! سنرد عليك في أقرب وقت.'
          : 'Message envoyé ! Nous vous répondrons rapidement.';
      }

      setTimeout(() => success.classList.remove('show'), 6000);
    }, 1400);
  });

  // Input focus label color
  form.querySelectorAll('input, textarea, select').forEach(input => {
    const label = input.closest('.fg')?.querySelector('label');
    input.addEventListener('focus', () => {
      if (label) label.style.color = 'var(--blue)';
    });
    input.addEventListener('blur', () => {
      if (label) label.style.color = '';
    });
  });
}

function shakeEl(el) {
  el.style.animation = 'none';
  void el.offsetHeight; // reflow
  el.style.animation = 'shakeForm .5s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

// Inject shake keyframe
(function injectShake() {
  const s = document.createElement('style');
  s.textContent = `
    @keyframes shakeForm {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-8px)}
      40%{transform:translateX(8px)}
      60%{transform:translateX(-6px)}
      80%{transform:translateX(6px)}
    }
  `;
  document.head.appendChild(s);
})();

/* ══════════════════════════════════════════════════════════════
   10. GALLERY LIGHTBOX
══════════════════════════════════════════════════════════════ */
function initGalleryHover() {
  document.querySelectorAll('.gal-item').forEach(item => {
    item.addEventListener('click', () => {
      const label = item.querySelector('.gal-ov span')?.textContent || '';
      openLightbox(item, label);
    });
  });
}

function openLightbox(item, label) {
  const lb = document.createElement('div');
  lb.style.cssText = `
    position:fixed;inset:0;z-index:9990;background:rgba(0,0,10,.85);
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;animation:fadeIn .3s ease;backdrop-filter:blur(8px);
  `;

  const inner = item.querySelector('.gal-img')?.cloneNode(true);
  if (inner) {
    inner.style.cssText = 'width:min(80vw,760px);height:auto;border-radius:16px;overflow:hidden;max-height:80vh;pointer-events:none;';
  }

  const caption = document.createElement('p');
  caption.style.cssText = 'position:absolute;bottom:24px;left:50%;transform:translateX(-50%);color:#fff;font-weight:600;font-size:1rem;background:rgba(0,0,0,.5);padding:8px 20px;border-radius:100px;white-space:nowrap;';
  caption.textContent = label;

  const close = document.createElement('button');
  close.style.cssText = 'position:absolute;top:20px;right:24px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.15);color:#fff;font-size:1.2rem;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;';
  close.innerHTML = '✕';

  lb.appendChild(inner || document.createElement('div'));
  lb.appendChild(caption);
  lb.appendChild(close);

  lb.addEventListener('click', () => document.body.removeChild(lb));
  close.addEventListener('click', e => { e.stopPropagation(); document.body.removeChild(lb); });

  document.body.appendChild(lb);
}

/* ══════════════════════════════════════════════════════════════
   11. NAV OVERLAY (mobile)
══════════════════════════════════════════════════════════════ */
function initNavOverlay() {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;background:transparent;pointer-events:none;
    z-index:998;transition:background .3s ease;
  `;
  document.body.appendChild(overlay);

  const menu   = document.getElementById('navMenu');
  const burger = document.getElementById('hamburger');

  const obs = new MutationObserver(() => {
    if (menu.classList.contains('open')) {
      overlay.style.background = 'rgba(0,0,0,.45)';
      overlay.style.pointerEvents = 'all';
    } else {
      overlay.style.background = 'transparent';
      overlay.style.pointerEvents = 'none';
    }
  });
  obs.observe(menu, { attributes: true, attributeFilter: ['class'] });

  overlay.addEventListener('click', () => {
    burger.classList.remove('open');
    menu.classList.remove('open');
  });
}

/* ══════════════════════════════════════════════════════════════
   12. FOOTER YEAR
══════════════════════════════════════════════════════════════ */
function renderYear() {
  document.querySelectorAll('[data-fr*="2025"], [data-ar*="2025"]').forEach(el => {
    const yr = new Date().getFullYear();
    if (el.dataset.fr) el.dataset.fr = el.dataset.fr.replace('2025', yr);
    if (el.dataset.ar) el.dataset.ar = el.dataset.ar.replace('2025', yr);
  });
}

/* ══════════════════════════════════════════════════════════════
   13. SERVICE CARDS — subtle 3D tilt
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.srv-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const x   = ((e.clientX - r.left) / r.width  - 0.5) * 10;
      const y   = ((e.clientY - r.top)  / r.height - 0.5) * -10;
      card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.transition = 'box-shadow var(--tr), border-color var(--tr)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = '';
    });
  });
});

/* ══════════════════════════════════════════════════════════════
   14. HERO PARTICLES (subtle floating dots)
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg || window.innerWidth < 768) return;

  const colors = ['#1a6fbb', '#c96090', '#d4a84b', '#a8c8f0'];
  const count  = 22;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFly {
      0%   { transform:translateY(0) rotate(0deg); opacity:0; }
      10%  { opacity:1; }
      90%  { opacity:.6; }
      100% { transform:translateY(-120vh) rotate(720deg); opacity:0; }
    }
    .hparticle {
      position:absolute; border-radius:50%; pointer-events:none;
      animation: particleFly linear infinite;
    }
  `;
  document.head.appendChild(style);

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'hparticle';
    const size  = Math.random() * 5 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left  = Math.random() * 100;
    const delay = Math.random() * 14;
    const dur   = Math.random() * 16 + 12;
    const bot   = Math.random() * 20;
    p.style.cssText = `
      width:${size}px; height:${size}px; background:${color};
      left:${left}%; bottom:${bot}%;
      opacity:${Math.random() * 0.4 + 0.1};
      animation-duration:${dur}s; animation-delay:${delay}s;
    `;
    heroBg.appendChild(p);
  }
});

console.log('%c✦ Dr Hind Tabiti — Site chargé avec succès ✦', 'color:#1a6fbb;font-weight:700;font-size:14px;');
