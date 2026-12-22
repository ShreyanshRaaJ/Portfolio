(() => {
  'use strict';

  const THEME_KEY = 'site-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getStoredTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme, instant) {
    const isDark = theme === 'dark';
    if (instant) document.documentElement.classList.add('theme-switching');
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#111613' : '#f4f1e8');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (instant) {
      void document.documentElement.offsetHeight;
      requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching'));
    }
  }

  applyTheme(getStoredTheme() || (themeMedia && themeMedia.matches ? 'dark' : 'light'), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next, true);
    });
  }

  if (themeMedia && themeMedia.addEventListener) {
    themeMedia.addEventListener('change', event => {
      if (!getStoredTheme()) applyTheme(event.matches ? 'dark' : 'light', true);
    });
  }

  // Mobile navigation
  const menuButton = document.getElementById('menu-button');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuButton && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation menu');
    };
    menuButton.addEventListener('click', () => {
      const opening = mobileNav.hidden;
      mobileNav.hidden = !opening;
      menuButton.setAttribute('aria-expanded', String(opening));
      menuButton.setAttribute('aria-label', opening ? 'Close navigation menu' : 'Open navigation menu');
    });
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
        menuButton.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  // Expandable project architecture drawers
  document.querySelectorAll('.details-button').forEach(button => {
    button.addEventListener('click', () => {
      const panelId = button.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const opening = panel.hidden;
      panel.hidden = !opening;
      button.setAttribute('aria-expanded', String(opening));
    });
  });

  // Active nav section tracking
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const observedSections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && observedSections.length) {
    const setActive = id => navLinks.forEach(a => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(en => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-96px 0px -60% 0px', threshold: 0 });
    observedSections.forEach(sec => observer.observe(sec));
  }

  // Copy email helper
  const copyBtn = document.getElementById('copy-email');
  const feedback = document.getElementById('contact-feedback');
  if (copyBtn && feedback) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'shreyanshrjj@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        feedback.textContent = 'Email copied to clipboard: ' + email;
      } catch {
        feedback.textContent = 'Direct email: ' + email;
      }
      setTimeout(() => { feedback.textContent = ''; }, 4000);
    });
  }

  // Back to top
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    });
  }

  // Hairline pointer-reactive isometric figures
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-hairline]').forEach(stage => {
      const container = stage.closest('figure, .lab-card, article, section') || stage;
      container.addEventListener('pointermove', event => {
        const rect = container.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2));
        stage.style.setProperty('--hx', nx.toFixed(3));
        stage.style.setProperty('--hy', ny.toFixed(3));
      });
      container.addEventListener('pointerleave', () => {
        stage.style.setProperty('--hx', '0');
        stage.style.setProperty('--hy', '0');
      });
    });
  }
})();
