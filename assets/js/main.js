/* ══════════════════════════════════════════════════════════════
   Mohammad Almashtooli — Portfolio JS
   Smooth scrolling, active nav, dark/light toggle, carousels,
   modals, lightbox, scroll animations, contact form, back-to-top
   ══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── DOM REFS ─── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const navbar      = $('#navbar');
  const navToggle   = $('#navToggle');
  const navLinks    = $('#navLinks');
  const themeToggle = $('#themeToggle');
  const themeIcon   = $('#themeIcon');
  const backToTop   = $('#backToTop');
  const footerYear  = $('#footerYear');

  /* ─── FOOTER YEAR ─── */
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  /* ═══════════════ THEME TOGGLE ═══════════════ */
  const THEME_KEY = 'ma-portfolio-theme';

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    if (themeIcon) {
      themeIcon.className = theme === 'dark' ? 'ph ph-moon' : 'ph ph-sun';
    }
  }

  // Init theme
  const savedTheme = localStorage.getItem(THEME_KEY)
    || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  setTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ═══════════════ MOBILE NAV ═══════════════ */
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    $$('a', navLinks).forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ═══════════════ ACTIVE NAV ON SCROLL ═══════════════ */
  const sections = $$('section[id]');
  const navItems = $$('.nav-links a');

  function highlightNav() {
    const scrollY = window.scrollY + 120;
    let currentId = '';

    sections.forEach(section => {
      if (section.offsetTop <= scrollY) {
        currentId = section.id;
      }
    });

    navItems.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
    });
  }

  /* ═══════════════ BACK TO TOP ═══════════════ */
  function handleScroll() {
    if (backToTop) {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }
    highlightNav();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ═══════════════ SCROLL REVEAL (IntersectionObserver) ═══════════════ */
  const revealEls = $$('.anim-reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show all
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ═══════════════ CAROUSELS ═══════════════ */
  $$('[data-carousel]').forEach(carousel => {
    const track = $('.carousel-track', carousel);
    const images = $$('img', track);
    const prevBtn = $('.carousel-prev', carousel);
    const nextBtn = $('.carousel-next', carousel);
    const dotsContainer = $('.carousel-dots', carousel);

    if (images.length <= 1) {
      // Hide controls for single image
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (dotsContainer) dotsContainer.style.display = 'none';
      return;
    }

    let current = 0;

    // Create dots
    if (dotsContainer) {
      images.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      });
    }

    function goTo(index) {
      current = ((index % images.length) + images.length) % images.length;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      if (dotsContainer) {
        $$('.carousel-dot', dotsContainer).forEach((d, i) => {
          d.classList.toggle('active', i === current);
        });
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  });

  /* ═══════════════ PROJECT MODALS ═══════════════ */
  $$('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modal = $('#' + trigger.dataset.modal);
      if (modal) {
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        // Focus close button
        const closeBtn = $('.modal-close', modal);
        if (closeBtn) closeBtn.focus();
      }
    });
  });

  function closeModal(modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  $$('.modal-overlay').forEach(modal => {
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
    // Close button
    const closeBtn = $('.modal-close', modal);
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(modal));
    }
  });

  /* ═══════════════ ESC KEY HANDLER ═══════════════ */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModal = $('.modal-overlay.open');
      if (openModal) {
        closeModal(openModal);
      }
    }
  });

})();
