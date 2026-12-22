(() => {
  'use strict';

  const THEME_KEY = 'portfolio-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE_POINTER = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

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
    if (meta) meta.setAttribute('content', isLight ? '#f5f6f5' : '#050607');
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

  // Animated sliding navigation indicator + clean top-of-page Home scrollspy
  const nav = document.querySelector('.nav');
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const observedSections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  let indicator = null;

  if (nav) {
    indicator = document.createElement('span');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    nav.appendChild(indicator);
  }

  function moveIndicator(targetEl) {
    if (!indicator || !nav || !targetEl) return;
    const navRect = nav.getBoundingClientRect();
    const rect = targetEl.getBoundingClientRect();
    if (!rect.width) return;
    indicator.style.width = rect.width + 'px';
    indicator.style.transform = 'translateX(' + Math.round(rect.left - navRect.left) + 'px)';
    indicator.style.opacity = '1';
  }

  if (observedSections.length) {
    let activeLink = navLinks[0];
    const setActive = id => {
      navLinks.forEach(a => {
        const match = a.getAttribute('href') === '#' + id;
        if (match) {
          a.setAttribute('aria-current', 'location');
          activeLink = a;
        } else {
          a.removeAttribute('aria-current');
        }
      });
      moveIndicator(activeLink);
    };
    const updateActive = () => {
      if (window.scrollY < 160) {
        setActive('home');
        return;
      }
      const marker = window.scrollY + 150;
      let current = observedSections[0].id;
      for (const sec of observedSections) {
        if (sec.offsetTop <= marker) current = sec.id;
      }
      setActive(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', () => moveIndicator(activeLink));
    if (nav) {
      nav.querySelectorAll('a').forEach(a => a.addEventListener('mouseenter', () => moveIndicator(a)));
      nav.addEventListener('mouseleave', () => moveIndicator(activeLink));
    }
  } else if (nav) {
    const current = nav.querySelector('a[aria-current="page"]');
    if (current) {
      moveIndicator(current);
      window.addEventListener('resize', () => moveIndicator(current));
    }
  }

  // Graceful scroll-triggered editorial reveals
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(el => revealObserver.observe(el));
    }
  }

  // Subtle magnetic pull on pill buttons (desktop fine pointer only)
  if (!REDUCED_MOTION && FINE_POINTER) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 6;
        const dy = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 4;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Subtle luxury cursor reticle
    const reticle = document.createElement('div');
    reticle.className = 'cursor-reticle';
    reticle.setAttribute('aria-hidden', 'true');
    document.body.appendChild(reticle);

    let rx = -100, ry = -100, tx = -100, ty = -100, active = false, raf = 0;
    function tickReticle() {
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      const offset = reticle.classList.contains('is-hover') ? 22 : 14;
      reticle.style.transform = `translate3d(${(rx - offset).toFixed(1)}px, ${(ry - offset).toFixed(1)}px, 0)`;
      if (active && (Math.abs(tx - rx) > 0.2 || Math.abs(ty - ry) > 0.2)) {
        raf = requestAnimationFrame(tickReticle);
      } else {
        raf = 0;
      }
    }
    document.addEventListener('pointermove', e => {
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        rx = tx; ry = ty; active = true;
        reticle.classList.add('is-visible');
      }
      if (!raf) raf = requestAnimationFrame(tickReticle);
      const interactive = e.target && e.target.closest('a, button');
      reticle.classList.toggle('is-hover', Boolean(interactive));
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      active = false;
      reticle.classList.remove('is-visible');
    });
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
      window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'instant' : 'smooth' });
    });
  }
})();
