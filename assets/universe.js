(() => {
  'use strict';

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function getPalette() {
    const isLight = document.documentElement.dataset.theme === 'light';
    if (isLight) {
      return {
        bg: '#f5f6f5',
        primary: [20, 24, 23],
        muted: [104, 116, 114],
        accent: [14, 107, 80],
        lineAlpha: 0.16,
        accentLineAlpha: 0.34,
      };
    }
    return {
      bg: '#060809',
      primary: [238, 243, 241],
      muted: [122, 134, 132],
      accent: [77, 208, 161],
      lineAlpha: 0.13,
      accentLineAlpha: 0.32,
    };
  }

  /* =========================================================
     1. HERO INTERACTIVE DIGITAL UNIVERSE (5 FORMATIONS)
     ========================================================= */
  function initHeroUniverse() {
    const canvas = document.getElementById('universe-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const host = canvas.closest('.universe-hero') || canvas.parentElement;
    const statusLabel = document.getElementById('universe-mode-label');
    const modeButtons = Array.from(document.querySelectorAll('[data-formation]'));
    const exploreBtn = document.getElementById('universe-explore-toggle');
    const FORMATIONS = ['field', 'network', 'geometric', 'waves', 'signal'];
    const FORMATION_NAMES = {
      field: '01 · Dot Field',
      network: '02 · Digital Network',
      geometric: '03 · Geometric Universe',
      waves: '04 · Particle Waves',
      signal: '05 · Signal Field',
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let count = 0;
    let activeFormation = 'field';
    let formationIndex = 0;
    let autoTimer = 0;
    let userLocked = false;
    let visible = true;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let palette = getPalette();

    // Flat typed arrays for zero-GC-jitter 60fps simulation
    let x, y, z, tx, ty, tz, vx, vy, seed, layer, isHub;
    let hubIndices = [];
    let ripples = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      vx: 0,
      vy: 0,
    };

    function targetParticleCount(w) {
      if (w >= 1200) return 1550;
      if (w >= 768) return 960;
      return 460;
    }

    function allocate(n) {
      count = n;
      x = new Float32Array(n);
      y = new Float32Array(n);
      z = new Float32Array(n);
      tx = new Float32Array(n);
      ty = new Float32Array(n);
      tz = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      seed = new Float32Array(n);
      layer = new Uint8Array(n);
      isHub = new Uint8Array(n);
      hubIndices = [];

      const hubBudget = Math.min(115, Math.floor(n * 0.12));
      for (let i = 0; i < n; i++) {
        // Deterministic pseudo-random seed per particle
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        seed[i] = s - Math.floor(s);
        layer[i] = i % 3; // 0 = far, 1 = mid, 2 = near
        if (i < hubBudget) {
          isHub[i] = 1;
          hubIndices.push(i);
        }
      }
    }

    function computeTargets(mode, t) {
      const cx = width * (width >= 900 ? 0.66 : 0.5);
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      const scale = minDim * (width >= 900 ? 0.44 : 0.42);
      const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle

      if (mode === 'field') {
        // A. DOT FIELD: Organic layered topographic phyllotaxis field
        for (let i = 0; i < count; i++) {
          const frac = (i + 0.5) / count;
          const r = Math.sqrt(frac);
          const theta = i * phi + t * 0.05 * (layer[i] === 2 ? 1 : layer[i] === 1 ? 0.65 : 0.35);
          const wave = Math.sin(r * 7.5 - t * 0.75 + seed[i] * 2.4) * 0.08;
          const px = cx + Math.cos(theta) * (r + wave) * width * 0.56;
          const py = cy + Math.sin(theta) * (r + wave) * height * 0.58;
          tx[i] = px;
          ty[i] = py;
          tz[i] = (layer[i] - 1) * 0.55 + Math.sin(r * 5 - t * 0.6) * 0.35;
        }
      } else if (mode === 'network') {
        // B. DIGITAL NETWORK: Clustered concentric routing rings & relay topology
        const clusters = 7;
        for (let i = 0; i < count; i++) {
          const c = i % clusters;
          const angleC = (c / clusters) * Math.PI * 2 + t * 0.08;
          const ringR = c === 0 ? 0 : scale * (c % 2 === 0 ? 0.88 : 0.58);
          const nodeX = cx + Math.cos(angleC) * ringR * 1.18;
          const nodeY = cy + Math.sin(angleC) * ringR * 0.82;

          if (isHub[i]) {
            const subA = (i / hubIndices.length) * Math.PI * 2 + t * 0.12;
            const spread = (i % 3 === 0 ? 0.22 : 0.52) * scale * 0.42;
            tx[i] = nodeX + Math.cos(subA) * spread;
            ty[i] = nodeY + Math.sin(subA) * spread;
            tz[i] = 0.6 + Math.sin(subA + t) * 0.25;
          } else {
            const localR = (0.14 + Math.pow(seed[i], 0.7) * 0.86) * scale * 0.52;
            const localA = i * phi + t * 0.14 * (c % 2 ? 1 : -1);
            tx[i] = nodeX + Math.cos(localA) * localR;
            ty[i] = nodeY + Math.sin(localA) * localR * 0.78;
            tz[i] = Math.cos(localA * 2 + t * 0.5) * 0.5;
          }
        }
      } else if (mode === 'geometric') {
        // C. GEOMETRIC UNIVERSE: Dual-axis projected mathematical torus & geodesic shells
        const rotY = t * 0.26;
        const rotX = 0.52 + Math.sin(t * 0.17) * 0.18;
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
        const majorR = scale * 0.78;
        const minorR = scale * 0.34;

        for (let i = 0; i < count; i++) {
          let x3, y3, z3;
          if (i < count * 0.72) {
            // Toroidal mathematical lattice
            const u = (i / (count * 0.72)) * Math.PI * 2 * 13;
            const v = (i / (count * 0.72)) * Math.PI * 2;
            const mod = 1 + 0.12 * Math.sin(u * 3 - t * 0.9);
            const r = majorR + minorR * mod * Math.cos(u);
            x3 = r * Math.cos(v);
            y3 = minorR * mod * Math.sin(u);
            z3 = r * Math.sin(v);
          } else {
            // Inner Fibonacci sphere core
            const j = i - Math.floor(count * 0.72);
            const m = count - Math.floor(count * 0.72);
            const yy = 1 - (j / (m - 1)) * 2;
            const radius = Math.sqrt(Math.max(0, 1 - yy * yy));
            const th = j * phi;
            const coreR = scale * 0.36;
            x3 = Math.cos(th) * radius * coreR;
            y3 = yy * coreR;
            z3 = Math.sin(th) * radius * coreR;
          }

          // Rotate Y then X
          const rx = x3 * cosY - z3 * sinY;
          const rz1 = x3 * sinY + z3 * cosY;
          const ry = y3 * cosX - rz1 * sinX;
          const rz = y3 * sinX + rz1 * cosX;

          const persp = 680 / (680 + rz);
          tx[i] = cx + rx * persp;
          ty[i] = cy + ry * persp;
          tz[i] = clamp(rz / scale, -1, 1);
        }
      } else if (mode === 'waves') {
        // D. PARTICLE WAVES: Flowing 3D perspective interference grid
        const cols = Math.max(24, Math.round(Math.sqrt(count * (width / Math.max(height, 1))) * 1.15));
        const rows = Math.max(14, Math.ceil(count / cols));
        const spanX = width * 1.12;
        const spanZ = height * 1.05;

        for (let i = 0; i < count; i++) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const u = col / Math.max(1, cols - 1) - 0.5;
          const v = row / Math.max(1, rows - 1) - 0.5;
          const gx = u * spanX;
          const gz = v * spanZ;
          const h =
            Math.sin(u * 9.0 + t * 1.15) * 34 +
            Math.cos(v * 7.5 - t * 0.85) * 26 +
            Math.sin((u + v) * 11.0 + t * 0.65) * 14;
          const persp = 560 / (560 + gz * 0.55 + 220);
          tx[i] = width * 0.5 + gx * persp;
          ty[i] = height * 0.54 + (h + gz * 0.34) * persp;
          tz[i] = clamp(-v * 1.4 + h / 90, -1, 1);
        }
      } else {
        // E. SIGNAL FIELD: Electronic carrier bands & quantized data transmission waves
        const bands = 11;
        const perBand = Math.ceil(count / bands);
        for (let i = 0; i < count; i++) {
          const b = Math.floor(i / perBand);
          const k = i % perBand;
          const u = k / Math.max(1, perBand - 1);
          const baseY = height * (0.14 + (b / Math.max(1, bands - 1)) * 0.72);
          const freq = 4 + (b % 4) * 2.2;
          const speed = (b % 2 === 0 ? 1 : -1) * (0.9 + (b % 3) * 0.35);
          const envelope = Math.sin(u * Math.PI);
          const amp = (14 + (b % 3) * 11) * envelope;
          const pulse = Math.exp(-Math.pow(((u - ((t * 0.16 + b * 0.17) % 1)) * 9), 2)) * 24;
          const offsetY = Math.sin(u * Math.PI * freq + t * speed) * amp + (b % 2 === 0 ? -pulse : pulse);
          tx[i] = width * (0.04 + u * 0.92);
          ty[i] = baseY + offsetY;
          tz[i] = clamp((pulse / 24) * 0.8 + (layer[i] - 1) * 0.35, -1, 1);
        }
      }
    }

    function setFormation(mode, fromUser) {
      if (!FORMATION_NAMES[mode]) return;
      activeFormation = mode;
      formationIndex = FORMATIONS.indexOf(mode);
      if (fromUser) {
        userLocked = true;
        autoTimer = 0;
      }
      modeButtons.forEach(btn => {
        const active = btn.dataset.formation === mode;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
      });
      if (statusLabel) statusLabel.textContent = FORMATION_NAMES[mode];
      if (REDUCED_MOTION) {
        computeTargets(activeFormation, 0.8);
        for (let i = 0; i < count; i++) {
          x[i] = tx[i];
          y[i] = ty[i];
          z[i] = tz[i];
        }
        render();
      }
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(460, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = targetParticleCount(width);
      if (desired !== count) {
        allocate(desired);
        computeTargets(activeFormation, elapsed);
        for (let i = 0; i < count; i++) {
          x[i] = tx[i];
          y[i] = ty[i];
          z[i] = tz[i];
        }
      } else {
        computeTargets(activeFormation, elapsed);
      }
      if (REDUCED_MOTION) render();
    }

    function step(dt) {
      elapsed += dt;
      autoTimer += dt;
      if (!userLocked && autoTimer > 11.5) {
        autoTimer = 0;
        formationIndex = (formationIndex + 1) % FORMATIONS.length;
        setFormation(FORMATIONS[formationIndex], false);
      }

      computeTargets(activeFormation, elapsed);

      const ease = 1 - Math.exp(-dt * 4.4);
      const damp = Math.pow(0.86, dt * 60);
      const pRadius = width >= 900 ? 155 : 110;
      const pRadiusSq = pRadius * pRadius;

      // Update click ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].radius += dt * 360;
        ripples[r].alpha -= dt * 0.72;
        if (ripples[r].alpha <= 0) ripples.splice(r, 1);
      }

      for (let i = 0; i < count; i++) {
        // Spring toward mathematical target
        x[i] += (tx[i] - x[i]) * ease + vx[i] * dt * 60;
        y[i] += (ty[i] - y[i]) * ease + vy[i] * dt * 60;
        z[i] += (tz[i] - z[i]) * ease;
        vx[i] *= damp;
        vy[i] *= damp;

        // Subtle cursor wave & deflection
        if (pointer.active) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pRadiusSq && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const force = (1 - dist / pRadius);
            const push = force * force * (layer[i] === 2 ? 1.55 : 0.95);
            vx[i] += (dx / dist) * push + pointer.vx * force * 0.045;
            vy[i] += (dy / dist) * push + pointer.vy * force * 0.045;
          }
        }

        // Subtle signal ripple response
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const dx = x[i] - rp.x;
          const dy = y[i] - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const band = Math.abs(dist - rp.radius);
          if (band < 28 && dist > 1) {
            const wave = (1 - band / 28) * rp.alpha * 1.1;
            vx[i] += (dx / dist) * wave;
            vy[i] += (dy / dist) * wave;
          }
        }
      }

      pointer.vx *= 0.82;
      pointer.vy *= 0.82;
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      const [pr, pg, pb] = palette.primary;
      const [mr, mg, mb] = palette.muted;
      const [ar, ag, ab] = palette.accent;

      // 1. Subtle structural connections (Network & Geometric formations + hub mesh)
      if (activeFormation === 'network' || activeFormation === 'geometric') {
        const maxDist = activeFormation === 'network' ? 118 : 74;
        const maxDistSq = maxDist * maxDist;
        ctx.lineWidth = 0.7;
        for (let a = 0; a < hubIndices.length; a++) {
          const ia = hubIndices[a];
          let links = 0;
          for (let b = a + 1; b < hubIndices.length && links < 3; b++) {
            const ib = hubIndices[b];
            const dx = x[ia] - x[ib];
            const dy = y[ia] - y[ib];
            const d2 = dx * dx + dy * dy;
            if (d2 < maxDistSq) {
              const alpha = (1 - Math.sqrt(d2) / maxDist) * palette.lineAlpha * (activeFormation === 'network' ? 1.45 : 0.95);
              ctx.strokeStyle = (a + b) % 7 === 0
                ? `rgba(${ar},${ag},${ab},${(alpha * 1.5).toFixed(3)})`
                : `rgba(${pr},${pg},${pb},${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(x[ia], y[ia]);
              ctx.lineTo(x[ib], y[ib]);
              ctx.stroke();
              links++;
            }
          }
        }
      }

      // 2. Temporary cursor-proximity micro-connections (bounded for speed)
      if (pointer.active) {
        const cDist = 115;
        const cDistSq = cDist * cDist;
        const nearby = [];
        for (let i = 0; i < count && nearby.length < 26; i += 2) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < cDistSq) nearby.push(i);
        }
        ctx.lineWidth = 0.65;
        for (let a = 0; a < nearby.length; a++) {
          const ia = nearby[a];
          const dCursor = Math.hypot(x[ia] - pointer.x, y[ia] - pointer.y);
          const ca = (1 - dCursor / cDist) * palette.accentLineAlpha;
          ctx.strokeStyle = `rgba(${ar},${ag},${ab},${ca.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(x[ia], y[ia]);
          ctx.stroke();

          for (let b = a + 1; b < nearby.length; b++) {
            const ib = nearby[b];
            const d2 = (x[ia] - x[ib]) ** 2 + (y[ia] - y[ib]) ** 2;
            if (d2 < 3600) {
              const alpha = (1 - Math.sqrt(d2) / 60) * palette.lineAlpha * 1.3;
              ctx.strokeStyle = `rgba(${pr},${pg},${pb},${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(x[ia], y[ia]);
              ctx.lineTo(x[ib], y[ib]);
              ctx.stroke();
            }
          }
        }
      }

      // 3. Subtle expanding ripple rings
      for (let r = 0; r < ripples.length; r++) {
        const rp = ripples[r];
        ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(rp.alpha * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Layered dot rendering with depth perception
      for (let i = 0; i < count; i++) {
        const px = x[i];
        const py = y[i];
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const depth = clamp((z[i] + 1) * 0.5, 0, 1);
        const radius = (0.7 + depth * 1.15) * (isHub[i] && activeFormation === 'network' ? 1.45 : 1);
        let alpha = 0.16 + depth * 0.64;

        let rCol = mr, gCol = mg, bCol = mb;
        if (layer[i] === 2) {
          rCol = pr; gCol = pg; bCol = pb;
        }
        if ((isHub[i] && i % 4 === 0) || (activeFormation === 'signal' && depth > 0.78)) {
          rCol = ar; gCol = ag; bCol = ab;
          alpha = Math.min(0.95, alpha + 0.18);
        }

        if (pointer.active) {
          const d2 = (px - pointer.x) ** 2 + (py - pointer.y) ** 2;
          if (d2 < 14400) {
            const boost = 1 - Math.sqrt(d2) / 120;
            alpha = Math.min(1, alpha + boost * 0.35);
          }
        }

        ctx.fillStyle = `rgba(${rCol},${gCol},${bCol},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(now) {
      if (!visible || document.hidden || REDUCED_MOTION) {
        rafId = 0;
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      step(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (REDUCED_MOTION) {
        render();
        return;
      }
      if (!rafId && visible && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    // Pointer listeners on hero container
    host.addEventListener('pointermove', e => {
      const rect = host.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active) {
        pointer.vx = clamp(nx - pointer.x, -25, 25);
        pointer.vy = clamp(ny - pointer.y, -25, 25);
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    });

    host.addEventListener('pointerleave', () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    });

    host.addEventListener('click', e => {
      if (e.target.closest('a, button')) return;
      const rect = host.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 6,
        alpha: 0.9,
      });
      if (ripples.length > 4) ripples.shift();
    });

    modeButtons.forEach(btn => {
      btn.addEventListener('click', () => setFormation(btn.dataset.formation, true));
    });

    // Separate immersive "Enter Universe" focus mode inside portfolio
    if (exploreBtn) {
      const setImmersive = on => {
        host.classList.toggle('universe-immersive', on);
        exploreBtn.setAttribute('aria-pressed', String(on));
        exploreBtn.textContent = on ? 'Exit Universe' : 'Explore Universe';
      };
      exploreBtn.addEventListener('click', () => setImmersive(!host.classList.contains('universe-immersive')));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && host.classList.contains('universe-immersive')) setImmersive(false);
        if (host.classList.contains('universe-immersive') && ['1', '2', '3', '4', '5'].includes(e.key)) {
          setFormation(FORMATIONS[Number(e.key) - 1], true);
        }
      });
    }

    // Pause when scrolled out of view
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }, { threshold: 0.02 });
      io.observe(host);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    window.addEventListener('theme-changed', () => {
      palette = getPalette();
      if (REDUCED_MOTION || !rafId) render();
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    setFormation('field', false);
    start();
  }

  /* =========================================================
     2. SUBTLE SECTION CANVASES (About, Skills, Contact)
     ========================================================= */
  function initMiniCanvases() {
    const minis = Array.from(document.querySelectorAll('canvas[data-mini-universe]'));
    if (!minis.length) return;

    minis.forEach(canvas => {
      const kind = canvas.dataset.miniUniverse;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      let w = 0, h = 0, dpr = 1, raf = 0, visible = false, t = 0, last = 0;
      let palette = getPalette();
      const ptr = { x: -999, y: -999, active: false };

      function size() {
        const rect = canvas.getBoundingClientRect();
        w = Math.max(180, Math.floor(rect.width));
        h = Math.max(40, Math.floor(rect.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      }

      function draw() {
        ctx.clearRect(0, 0, w, h);
        const [pr, pg, pb] = palette.primary;
        const [mr, mg, mb] = palette.muted;
        const [ar, ag, ab] = palette.accent;

        if (kind === 'about-geometry') {
          // Subtle rotating mathematical geodesic dot lattice
          const cx = w * 0.5, cy = h * 0.5, rad = Math.min(w, h) * 0.38;
          const rings = 4;
          const pts = [];
          for (let r = 1; r <= rings; r++) {
            const rr = (r / rings) * rad;
            const n = r * 10;
            for (let k = 0; k < n; k++) {
              const a = (k / n) * Math.PI * 2 + t * (r % 2 ? 0.18 : -0.12);
              const px = cx + Math.cos(a) * rr * 1.18;
              const py = cy + Math.sin(a) * rr * 0.72 + Math.sin(a * 3 + t * 0.8) * 3;
              pts.push([px, py, r]);
            }
          }
          ctx.lineWidth = 0.6;
          for (let i = 0; i < pts.length; i += 3) {
            const [ax, ay, aring] = pts[i];
            const next = pts[(i + 7) % pts.length];
            const dist = Math.hypot(ax - next[0], ay - next[1]);
            if (dist < 62) {
              ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(palette.lineAlpha * 0.85).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(next[0], next[1]);
              ctx.stroke();
            }
            ctx.fillStyle = aring === rings
              ? `rgba(${ar},${ag},${ab},0.72)`
              : `rgba(${pr},${pg},${pb},${(0.28 + aring * 0.14).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(ax, ay, aring === rings ? 1.5 : 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let i = 0; i < pts.length; i++) {
            if (i % 3 === 0) continue;
            const [ax, ay, aring] = pts[i];
            ctx.fillStyle = `rgba(${mr},${mg},${mb},${(0.24 + aring * 0.1).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(ax, ay, 1.0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (kind === 'skills-network') {
          // Minimal horizontal network signal ribbon
          const nodes = Math.max(16, Math.floor(w / 46));
          const pts = [];
          for (let i = 0; i < nodes; i++) {
            const u = i / Math.max(1, nodes - 1);
            const px = 14 + u * (w - 28);
            const py = h * 0.5 + Math.sin(u * Math.PI * 3 + t * 0.8) * (h * 0.24);
            pts.push([px, py]);
          }
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(palette.lineAlpha * 1.1).toFixed(3)})`;
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
          ctx.stroke();

          const pulsePos = (t * 0.22) % 1;
          pts.forEach(([px, py], i) => {
            const u = i / Math.max(1, nodes - 1);
            const nearPulse = Math.max(0, 1 - Math.abs(u - pulsePos) * 7);
            ctx.fillStyle = nearPulse > 0.2
              ? `rgba(${ar},${ag},${ab},${(0.4 + nearPulse * 0.6).toFixed(3)})`
              : `rgba(${mr},${mg},${mb},0.65)`;
            ctx.beginPath();
            ctx.arc(px, py, 1.5 + nearPulse * 1.3, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (kind === 'contact-horizon') {
          // Subtle particle horizon transition
          const cols = Math.max(24, Math.floor(w / 24));
          const rows = 4;
          for (let r = 0; r < rows; r++) {
            const rf = r / (rows - 1);
            for (let c = 0; c < cols; c++) {
              const u = c / Math.max(1, cols - 1);
              let px = u * w;
              let py = h * (0.24 + rf * 0.62) + Math.sin(u * 8 + t * 0.7 + r) * (3 + rf * 3);
              if (ptr.active) {
                const dist = Math.hypot(px - ptr.x, py - ptr.y);
                if (dist < 85) py -= (1 - dist / 85) * 9;
              }
              const isAcc = (c + r) % 9 === 0;
              ctx.fillStyle = isAcc
                ? `rgba(${ar},${ag},${ab},${(0.28 + rf * 0.4).toFixed(3)})`
                : `rgba(${pr},${pg},${pb},${(0.12 + rf * 0.36).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(px, py, 0.9 + rf * 0.65, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      function tick(now) {
        if (!visible || document.hidden || REDUCED_MOTION) {
          raf = 0;
          return;
        }
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
        last = now;
        t += dt;
        draw();
        raf = requestAnimationFrame(tick);
      }

      function run() {
        if (REDUCED_MOTION) {
          draw();
          return;
        }
        if (!raf && visible && !document.hidden) {
          last = 0;
          raf = requestAnimationFrame(tick);
        }
      }

      function halt() {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }

      canvas.addEventListener('pointermove', e => {
        const rect = canvas.getBoundingClientRect();
        ptr.x = e.clientX - rect.left;
        ptr.y = e.clientY - rect.top;
        ptr.active = true;
      });
      canvas.addEventListener('pointerleave', () => { ptr.active = false; });

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting;
          if (visible) run();
          else halt();
        }, { threshold: 0.05 });
        io.observe(canvas);
      } else {
        visible = true;
        run();
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) halt();
        else run();
      });

      window.addEventListener('theme-changed', () => {
        palette = getPalette();
        draw();
      });

      let timer = 0;
      window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(size, 140);
      });

      size();
    });
  }

  initHeroUniverse();
  initMiniCanvases();
})();
