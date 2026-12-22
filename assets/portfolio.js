(() => {
  'use strict';

  const THEME_KEY = 'portfolio-theme';
  const themeToggle = document.getElementById('theme-toggle');

  function getStoredTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme, instant) {
    const isLight = theme === 'light';
    if (instant) document.documentElement.classList.add('theme-switching');
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isLight ? '#f5f6f5' : '#060809');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(!isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      themeToggle.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
    window.dispatchEvent(new Event('theme-changed'));
    if (instant) {
      void document.documentElement.offsetHeight;
      requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching'));
    }
  }

  // Default to the deep-obsidian dark universe unless the user explicitly selected light mode
  applyTheme(getStoredTheme() || 'dark', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next, true);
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
      if (window.innerWidth > 800) closeMenu();
    });
  }

  // Active nav section tracking on homepage (clean top-of-page Home priority)
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const observedSections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (observedSections.length) {
    const setActive = id => navLinks.forEach(a => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    const updateActive = () => {
      if (window.scrollY < 160) {
        setActive('home');
        return;
      }
      const marker = window.scrollY + 140;
      let current = observedSections[0].id;
      for (const sec of observedSections) {
        if (sec.offsetTop <= marker) current = sec.id;
      }
      setActive(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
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
})();
