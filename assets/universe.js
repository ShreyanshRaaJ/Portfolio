(() => {
  'use strict';

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function getPalette() {
    const isLight = document.documentElement.dataset.theme === 'light';
    if (isLight) {
      return {
        primary: [20, 23, 22],
        muted: [108, 114, 110],
        accent: [14, 107, 80],
        warm: [140, 104, 62],
        lineAlpha: 0.16,
        accentLineAlpha: 0.34,
      };
    }
    return {
      primary: [245, 243, 238],
      muted: [132, 136, 134],
      accent: [78, 217, 166],
      warm: [214, 195, 165],
      lineAlpha: 0.15,
      accentLineAlpha: 0.36,
    };
  }

  /* =========================================================
     1. HERO LUXURY INTERACTIVE DIGITAL UNIVERSE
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
    const FORMATIONS = ['geometric', 'network', 'field', 'waves', 'signal'];
    const FORMATION_NAMES = {
      field: '01 · Dot Field',
      network: '02 · Digital Network',
      geometric: '03 · Geometric Universe',
      waves: '04 · Particle Waves',
      signal: '05 · Signal Field',
    };

    let width = 0, height = 0, dpr = 1, count = 0;
    let activeFormation = 'geometric';
    let formationIndex = 0;
    let autoTimer = 0;
    let userLocked = false;
    let visible = true;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let palette = getPalette();

    let x, y, z, tx, ty, tz, vx, vy, seed, layer, isHub;
    let hubIndices = [];
    let ripples = [];

    const pointer = { x: -9999, y: -9999, active: false, vx: 0, vy: 0 };

    function targetParticleCount(w) {
      if (w >= 1200) return 1850;
      if (w >= 768) return 1100;
      return 500;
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

      const hubBudget = Math.min(130, Math.floor(n * 0.12));
      for (let i = 0; i < n; i++) {
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        seed[i] = s - Math.floor(s);
        layer[i] = i % 3;
        if (i < hubBudget) {
          isHub[i] = 1;
          hubIndices.push(i);
        }
      }
    }

    function computeTargets(mode, t) {
      const cx = width * (width >= 960 ? 0.69 : 0.5);
      const cy = height * (width >= 960 ? 0.48 : 0.52);
      const minDim = Math.min(width, height);
      const scale = minDim * (width >= 960 ? 0.48 : 0.44);
      const phi = Math.PI * (3 - Math.sqrt(5));

      if (mode === 'field') {
        for (let i = 0; i < count; i++) {
          const frac = (i + 0.5) / count;
          const r = Math.sqrt(frac);
          const theta = i * phi + t * 0.045 * (layer[i] === 2 ? 1 : layer[i] === 1 ? 0.65 : 0.35);
          const wave = Math.sin(r * 8.0 - t * 0.7 + seed[i] * 2.5) * 0.075;
          tx[i] = cx + Math.cos(theta) * (r + wave) * width * 0.54;
          ty[i] = cy + Math.sin(theta) * (r + wave) * height * 0.56;
          tz[i] = (layer[i] - 1) * 0.55 + Math.sin(r * 5.2 - t * 0.6) * 0.38;
        }
      } else if (mode === 'network') {
        const clusters = 7;
        for (let i = 0; i < count; i++) {
          const c = i % clusters;
          const angleC = (c / clusters) * Math.PI * 2 + t * 0.07;
          const ringR = c === 0 ? 0 : scale * (c % 2 === 0 ? 0.92 : 0.56);
          const nodeX = cx + Math.cos(angleC) * ringR * 1.16;
          const nodeY = cy + Math.sin(angleC) * ringR * 0.84;

          if (isHub[i]) {
            const subA = (i / hubIndices.length) * Math.PI * 2 + t * 0.11;
            const spread = (i % 3 === 0 ? 0.2 : 0.52) * scale * 0.42;
            tx[i] = nodeX + Math.cos(subA) * spread;
            ty[i] = nodeY + Math.sin(subA) * spread;
            tz[i] = 0.65 + Math.sin(subA + t) * 0.25;
          } else {
            const localR = (0.12 + Math.pow(seed[i], 0.72) * 0.88) * scale * 0.54;
            const localA = i * phi + t * 0.13 * (c % 2 ? 1 : -1);
            tx[i] = nodeX + Math.cos(localA) * localR;
            ty[i] = nodeY + Math.sin(localA) * localR * 0.8;
            tz[i] = Math.cos(localA * 2 + t * 0.5) * 0.52;
          }
        }
      } else if (mode === 'geometric') {
        // Sculptural dual-axis mathematical torus + nested geodesic Fibonacci sphere
        const rotY = t * 0.22;
        const rotX = 0.48 + Math.sin(t * 0.15) * 0.16;
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
        const majorR = scale * 0.82;
        const minorR = scale * 0.35;

        for (let i = 0; i < count; i++) {
          let x3, y3, z3;
          if (i < count * 0.68) {
            const nT = Math.floor(count * 0.68);
            const u = (i / nT) * Math.PI * 2 * 15;
            const v = (i / nT) * Math.PI * 2;
            const mod = 1 + 0.14 * Math.sin(u * 2 - t * 0.8);
            const r = majorR + minorR * mod * Math.cos(u);
            x3 = r * Math.cos(v);
            y3 = minorR * mod * Math.sin(u);
            z3 = r * Math.sin(v);
          } else {
            const start = Math.floor(count * 0.68);
            const j = i - start;
            const m = count - start;
            const yy = 1 - (j / Math.max(1, m - 1)) * 2;
            const radius = Math.sqrt(Math.max(0, 1 - yy * yy));
            const th = j * phi;
            const coreR = scale * 0.39;
            x3 = Math.cos(th) * radius * coreR;
            y3 = yy * coreR;
            z3 = Math.sin(th) * radius * coreR;
          }

          const rx = x3 * cosY - z3 * sinY;
          const rz1 = x3 * sinY + z3 * cosY;
          const ry = y3 * cosX - rz1 * sinX;
          const rz = y3 * sinX + rz1 * cosX;

          const persp = 700 / (700 + rz);
          tx[i] = cx + rx * persp;
          ty[i] = cy + ry * persp;
          tz[i] = clamp(rz / scale, -1, 1);
        }
      } else if (mode === 'waves') {
        const cols = Math.max(26, Math.round(Math.sqrt(count * (width / Math.max(height, 1))) * 1.18));
        const rows = Math.max(14, Math.ceil(count / cols));
        const spanX = width * 1.14;
        const spanZ = height * 1.04;

        for (let i = 0; i < count; i++) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const u = col / Math.max(1, cols - 1) - 0.5;
          const v = row / Math.max(1, rows - 1) - 0.5;
          const gx = u * spanX;
          const gz = v * spanZ;
          const h =
            Math.sin(u * 9.0 + t * 1.05) * 36 +
            Math.cos(v * 7.2 - t * 0.8) * 28 +
            Math.sin((u + v) * 10.5 + t * 0.6) * 14;
          const persp = 560 / (560 + gz * 0.52 + 210);
          tx[i] = width * 0.5 + gx * persp;
          ty[i] = height * 0.55 + (h + gz * 0.34) * persp;
          tz[i] = clamp(-v * 1.45 + h / 85, -1, 1);
        }
      } else {
        const bands = 12;
        const perBand = Math.ceil(count / bands);
        for (let i = 0; i < count; i++) {
          const b = Math.floor(i / perBand);
          const k = i % perBand;
          const u = k / Math.max(1, perBand - 1);
          const baseY = height * (0.14 + (b / Math.max(1, bands - 1)) * 0.72);
          const freq = 4 + (b % 4) * 2.2;
          const speed = (b % 2 === 0 ? 1 : -1) * (0.85 + (b % 3) * 0.3);
          const envelope = Math.sin(u * Math.PI);
          const amp = (14 + (b % 3) * 11) * envelope;
          const pulse = Math.exp(-Math.pow(((u - ((t * 0.15 + b * 0.16) % 1)) * 9), 2)) * 26;
          tx[i] = width * (0.04 + u * 0.92);
          ty[i] = baseY + Math.sin(u * Math.PI * freq + t * speed) * amp + (b % 2 === 0 ? -pulse : pulse);
          tz[i] = clamp((pulse / 26) * 0.85 + (layer[i] - 1) * 0.35, -1, 1);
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
        computeTargets(activeFormation, 1.1);
        for (let i = 0; i < count; i++) {
          x[i] = tx[i]; y[i] = ty[i]; z[i] = tz[i];
        }
        render();
      }
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(480, Math.floor(rect.height));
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
          x[i] = tx[i]; y[i] = ty[i]; z[i] = tz[i];
        }
      } else {
        computeTargets(activeFormation, elapsed);
      }
      if (REDUCED_MOTION) render();
    }

    function step(dt) {
      elapsed += dt;
      autoTimer += dt;
      if (!userLocked && autoTimer > 12.5) {
        autoTimer = 0;
        formationIndex = (formationIndex + 1) % FORMATIONS.length;
        setFormation(FORMATIONS[formationIndex], false);
      }

      computeTargets(activeFormation, elapsed);

      const ease = 1 - Math.exp(-dt * 4.2);
      const damp = Math.pow(0.86, dt * 60);
      const pRadius = width >= 900 ? 165 : 115;
      const pRadiusSq = pRadius * pRadius;

      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].radius += dt * 380;
        ripples[r].alpha -= dt * 0.7;
        if (ripples[r].alpha <= 0) ripples.splice(r, 1);
      }

      for (let i = 0; i < count; i++) {
        x[i] += (tx[i] - x[i]) * ease + vx[i] * dt * 60;
        y[i] += (ty[i] - y[i]) * ease + vy[i] * dt * 60;
        z[i] += (tz[i] - z[i]) * ease;
        vx[i] *= damp;
        vy[i] *= damp;

        if (pointer.active) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pRadiusSq && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const force = 1 - dist / pRadius;
            const push = force * force * (layer[i] === 2 ? 1.65 : 1.0);
            vx[i] += (dx / dist) * push + pointer.vx * force * 0.05;
            vy[i] += (dy / dist) * push + pointer.vy * force * 0.05;
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const dx = x[i] - rp.x;
          const dy = y[i] - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const band = Math.abs(dist - rp.radius);
          if (band < 30 && dist > 1) {
            const wave = (1 - band / 30) * rp.alpha * 1.15;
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
      const [wr, wg, wb] = palette.warm;

      if (activeFormation === 'network' || activeFormation === 'geometric') {
        const maxDist = activeFormation === 'network' ? 122 : 76;
        const maxDistSq = maxDist * maxDist;
        ctx.lineWidth = 0.72;
        for (let a = 0; a < hubIndices.length; a++) {
          const ia = hubIndices[a];
          let links = 0;
          for (let b = a + 1; b < hubIndices.length && links < 3; b++) {
            const ib = hubIndices[b];
            const dx = x[ia] - x[ib];
            const dy = y[ia] - y[ib];
            const d2 = dx * dx + dy * dy;
            if (d2 < maxDistSq) {
              const alpha = (1 - Math.sqrt(d2) / maxDist) * palette.lineAlpha * (activeFormation === 'network' ? 1.55 : 1.0);
              ctx.strokeStyle = (a + b) % 7 === 0
                ? `rgba(${ar},${ag},${ab},${(alpha * 1.55).toFixed(3)})`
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

      if (pointer.active) {
        const cDist = 122;
        const cDistSq = cDist * cDist;
        const nearby = [];
        for (let i = 0; i < count && nearby.length < 28; i += 2) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          if (dx * dx + dy * dy < cDistSq) nearby.push(i);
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
        }
      }

      for (let r = 0; r < ripples.length; r++) {
        const rp = ripples[r];
        ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(rp.alpha * 0.3).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = 0; i < count; i++) {
        const px = x[i], py = y[i];
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const depth = clamp((z[i] + 1) * 0.5, 0, 1);
        const radius = (0.75 + depth * 1.28) * (isHub[i] && activeFormation === 'network' ? 1.45 : 1);
        let alpha = 0.2 + depth * 0.72;

        let rCol = mr, gCol = mg, bCol = mb;
        if (layer[i] === 2) {
          rCol = pr; gCol = pg; bCol = pb;
        } else if (i % 13 === 0) {
          rCol = wr; gCol = wg; bCol = wb;
          alpha = Math.min(0.92, alpha + 0.14);
        }
        if ((isHub[i] && i % 4 === 0) || (activeFormation === 'signal' && depth > 0.76)) {
          rCol = ar; gCol = ag; bCol = ab;
          alpha = Math.min(0.98, alpha + 0.2);
        }

        if (pointer.active) {
          const d2 = (px - pointer.x) ** 2 + (py - pointer.y) ** 2;
          if (d2 < 16900) {
            const boost = 1 - Math.sqrt(d2) / 130;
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
      if (!visible || document.hidden || REDUCED_MOTION) { rafId = 0; return; }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      step(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (REDUCED_MOTION) { render(); return; }
      if (!rafId && visible && !document.hidden) { lastTime = 0; rafId = requestAnimationFrame(loop); }
    }
    function stop() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }

    host.addEventListener('pointermove', e => {
      const rect = host.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active) {
        pointer.vx = clamp(nx - pointer.x, -25, 25);
        pointer.vy = clamp(ny - pointer.y, -25, 25);
      }
      pointer.x = nx; pointer.y = ny; pointer.active = true;
    });
    host.addEventListener('pointerleave', () => { pointer.active = false; pointer.vx = 0; pointer.vy = 0; });
    host.addEventListener('click', e => {
      if (e.target.closest('a, button')) return;
      const rect = host.getBoundingClientRect();
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, radius: 6, alpha: 0.92 });
      if (ripples.length > 4) ripples.shift();
    });

    modeButtons.forEach(btn => btn.addEventListener('click', () => setFormation(btn.dataset.formation, true)));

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
          const map = ['field', 'network', 'geometric', 'waves', 'signal'];
          setFormation(map[Number(e.key) - 1], true);
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.02 });
      io.observe(host);
    }

    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    window.addEventListener('theme-changed', () => { palette = getPalette(); if (REDUCED_MOTION || !rafId) render(); });

    let resizeTimer = 0;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); });

    resize();
    setFormation('geometric', false);
    start();
  }

  /* =========================================================
     2. SUBTLE SECTION & PROJECT STAGE CANVASES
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
        const [wr, wg, wb] = palette.warm;

        if (kind === 'netscope-radar') {
          // Flagship NETSCOPE live packet-topology & telemetry radar
          const cx = w * 0.5, cy = h * 0.52;
          const R = Math.min(w * 0.42, h * 0.4);
          // Concentric dashed protocol rings
          ctx.lineWidth = 0.8;
          for (let r = 1; r <= 3; r++) {
            ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(0.08 + r * 0.03).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, (R * r) / 3, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Subtle radar sweep
          const sweepA = t * 0.55;
          ctx.strokeStyle = `rgba(${ar},${ag},${ab},0.42)`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(sweepA) * R, cy + Math.sin(sweepA) * R);
          ctx.stroke();

          // Orbiting host nodes + packet links
          const nodes = 12;
          const nPts = [];
          for (let i = 0; i < nodes; i++) {
            const ring = (i % 3) + 1;
            const a = (i / nodes) * Math.PI * 2 + t * (ring % 2 ? 0.1 : -0.08);
            const rr = (R * ring) / 3;
            nPts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i]);
          }
          ctx.lineWidth = 0.7;
          for (let i = 0; i < nPts.length; i++) {
            const [nx, ny] = nPts[i];
            const [tx2, ty2] = nPts[(i + 5) % nPts.length];
            ctx.strokeStyle = i % 3 === 0 ? `rgba(${ar},${ag},${ab},0.22)` : `rgba(${pr},${pg},${pb},0.1)`;
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(tx2, ty2);
            ctx.stroke();

            // Traveling packet dot along edge
            const prog = (t * 0.32 + i * 0.19) % 1;
            const px = nx + (tx2 - nx) * prog;
            const py = ny + (ty2 - ny) * prog;
            ctx.fillStyle = i % 2 === 0 ? `rgba(${ar},${ag},${ab},0.85)` : `rgba(${wr},${wg},${wb},0.75)`;
            ctx.beginPath();
            ctx.arc(px, py, 1.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(${pr},${pg},${pb},0.82)`;
            ctx.beginPath();
            ctx.arc(nx, ny, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
          // Core localhost hub
          ctx.fillStyle = `rgba(${ar},${ag},${ab},0.95)`;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'portfolio-matrix') {
          // Bespoke dot-matrix wave stage for Portfolio Case Study
          const cols = Math.max(18, Math.floor(w / 18));
          const rows = Math.max(8, Math.floor(h / 18));
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const u = c / Math.max(1, cols - 1);
              const v = r / Math.max(1, rows - 1);
              const px = 18 + u * (w - 36);
              const py = 18 + v * (h - 36) + Math.sin(u * 6 + t * 0.9 + v * 3) * 6;
              const highlight = Math.sin(u * 5 - t + v * 4) > 0.72;
              ctx.fillStyle = highlight
                ? `rgba(${ar},${ag},${ab},0.82)`
                : `rgba(${pr},${pg},${pb},${(0.18 + v * 0.38).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(px, py, highlight ? 1.8 : 1.15, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (kind === 'about-geometry') {
          const cx = w * 0.5, cy = h * 0.5, rad = Math.min(w, h) * 0.39;
          const rings = 4;
          const pts = [];
          for (let r = 1; r <= rings; r++) {
            const rr = (r / rings) * rad;
            const n = r * 10;
            for (let k = 0; k < n; k++) {
              const a = (k / n) * Math.PI * 2 + t * (r % 2 ? 0.16 : -0.11);
              pts.push([cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr * 0.74 + Math.sin(a * 3 + t * 0.7) * 3, r]);
            }
          }
          ctx.lineWidth = 0.6;
          for (let i = 0; i < pts.length; i += 3) {
            const [ax, ay, aring] = pts[i];
            const next = pts[(i + 7) % pts.length];
            if (Math.hypot(ax - next[0], ay - next[1]) < 64) {
              ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(palette.lineAlpha * 0.9).toFixed(3)})`;
              ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(next[0], next[1]); ctx.stroke();
            }
            ctx.fillStyle = aring === rings ? `rgba(${ar},${ag},${ab},0.78)` : `rgba(${pr},${pg},${pb},${(0.28 + aring * 0.15).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(ax, ay, aring === rings ? 1.6 : 1.15, 0, Math.PI * 2); ctx.fill();
          }
          for (let i = 0; i < pts.length; i++) {
            if (i % 3 === 0) continue;
            const [ax, ay, aring] = pts[i];
            ctx.fillStyle = `rgba(${mr},${mg},${mb},${(0.24 + aring * 0.12).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(ax, ay, 1.0, 0, Math.PI * 2); ctx.fill();
          }
        } else if (kind === 'skills-network') {
          const nodes = Math.max(16, Math.floor(w / 46));
          const pts = [];
          for (let i = 0; i < nodes; i++) {
            const u = i / Math.max(1, nodes - 1);
            pts.push([14 + u * (w - 28), h * 0.5 + Math.sin(u * Math.PI * 3 + t * 0.8) * (h * 0.24)]);
          }
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = `rgba(${pr},${pg},${pb},${(palette.lineAlpha * 1.15).toFixed(3)})`;
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
          ctx.stroke();

          const pulsePos = (t * 0.22) % 1;
          pts.forEach(([px, py], i) => {
            const u = i / Math.max(1, nodes - 1);
            const nearPulse = Math.max(0, 1 - Math.abs(u - pulsePos) * 7);
            ctx.fillStyle = nearPulse > 0.2 ? `rgba(${ar},${ag},${ab},${(0.42 + nearPulse * 0.58).toFixed(3)})` : `rgba(${mr},${mg},${mb},0.65)`;
            ctx.beginPath(); ctx.arc(px, py, 1.5 + nearPulse * 1.4, 0, Math.PI * 2); ctx.fill();
          });
        } else if (kind === 'contact-horizon') {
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
              ctx.fillStyle = isAcc ? `rgba(${ar},${ag},${ab},${(0.32 + rf * 0.42).toFixed(3)})` : `rgba(${pr},${pg},${pb},${(0.14 + rf * 0.36).toFixed(3)})`;
              ctx.beginPath(); ctx.arc(px, py, 0.95 + rf * 0.65, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }

      function tick(now) {
        if (!visible || document.hidden || REDUCED_MOTION) { raf = 0; return; }
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
        last = now; t += dt; draw();
        raf = requestAnimationFrame(tick);
      }
      function run() { if (REDUCED_MOTION) { draw(); return; } if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
      function halt() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

      canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.active = true; });
      canvas.addEventListener('pointerleave', () => { ptr.active = false; });

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) run(); else halt(); }, { threshold: 0.05 });
        io.observe(canvas);
      } else { visible = true; run(); }

      document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else run(); });
      window.addEventListener('theme-changed', () => { palette = getPalette(); draw(); });

      let timer = 0;
      window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(size, 140); });
      size();
    });
  }

  initHeroUniverse();
  initMiniCanvases();
})();
