/* ==========================================================================
   HIMANI PRABHU PORTFOLIO — SPATIAL 3D EXHIBITION ENGINE (ACT 03: WORK)
   Distinct, factual 3D & interactive visual worlds for each of the 7 projects
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let threeModulePromise = null;

  function loadThreeOnce() {
    if (window.navigator.webdriver || prefersReducedMotion.matches || window.innerWidth <= 768) {
      return Promise.resolve(null);
    }
    if (!threeModulePromise) {
      threeModulePromise = import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
        .catch(() => null);
    }
    return threeModulePromise;
  }

  let activeUnmount = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createSession(container) {
    let disposed = false;
    let rafId = null;
    let visible = true;
    const cleanups = [];

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          visible = entries.some((e) => e.isIntersecting);
        }, { threshold: 0.05 })
      : null;

    if (io && container) io.observe(container);

    return {
      isDisposed: () => disposed,
      isVisible: () => visible,
      onCleanup: (fn) => {
        if (typeof fn === 'function') cleanups.push(fn);
      },
      startLoop: (tickFn) => {
        let last = performance.now();
        const frame = (now) => {
          if (disposed) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (visible && !prefersReducedMotion.matches) {
            tickFn(dt, now * 0.001);
          }
          rafId = requestAnimationFrame(frame);
        };
        tickFn(0.016, last * 0.001);
        if (!prefersReducedMotion.matches) {
          rafId = requestAnimationFrame(frame);
        }
      },
      dispose: () => {
        disposed = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (io) io.disconnect();
        while (cleanups.length) {
          const fn = cleanups.pop();
          try {
            fn();
          } catch (_) {
            /* ignore cleanup errors */
          }
        }
      }
    };
  }

  function setupHiDpiCanvas(canvas, session, onResize) {
    if (!canvas || !canvas.parentElement) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let dpr = 1;

    function measure() {
      if (session.isDisposed() || !canvas || !canvas.parentElement) return null;
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (typeof onResize === 'function') onResize(width, height, ctx);
      return { width, height, ctx };
    }

    measure();
    const handleResize = () => measure();
    window.addEventListener('resize', handleResize);
    session.onCleanup(() => window.removeEventListener('resize', handleResize));

    return {
      getSize: () => ({ width, height, ctx }),
      measure,
      detach: () => window.removeEventListener('resize', handleResize)
    };
  }

  function attachDragOrbit(el, session, state, onDraw) {
    if (!el) return;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    const onDown = (e) => {
      dragging = true;
      state.dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add('is-dragging');
      if (typeof el.setPointerCapture === 'function') {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    const onMove = (e) => {
      if (!dragging) {
        const rect = el.getBoundingClientRect();
        state.px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        state.py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        return;
      }
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      state.rotY += dx * 0.0085;
      state.rotX = Math.max(-0.95, Math.min(0.95, state.rotX + dy * 0.0065));
      if (prefersReducedMotion.matches && typeof onDraw === 'function') {
        onDraw();
      }
    };

    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      state.dragging = false;
      el.classList.remove('is-dragging');
      if (typeof el.releasePointerCapture === 'function') {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    session.onCleanup(() => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    });
  }

  function attachSpatialParallax(stageEl, targetEl, session) {
    if (!stageEl || !targetEl || prefersReducedMotion.matches) return;
    const onMove = (e) => {
      if (window.innerWidth <= 768) return;
      const rect = stageEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) - 0.5;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) - 0.5;
      targetEl.style.transform = `perspective(1200px) rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg)`;
    };
    const onLeave = () => {
      targetEl.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    };
    stageEl.addEventListener('pointermove', onMove);
    stageEl.addEventListener('pointerleave', onLeave);
    session.onCleanup(() => {
      stageEl.removeEventListener('pointermove', onMove);
      stageEl.removeEventListener('pointerleave', onLeave);
    });
  }

  function project3D(x, y, z, rotX, rotY, cx, cy, scale, fov) {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const dist = fov || 4.2;
    const perspective = dist / Math.max(0.8, dist - z2);
    return {
      x: cx + x1 * scale * perspective,
      y: cy + y2 * scale * perspective,
      z: z2,
      scale: perspective
    };
  }

  /* ========================================================================
     01 — PICTOURNIC: Interactive 3D Rotating Earth Globe + Live Portal Stage
     ======================================================================== */
  function mountPictournicVisual(container, project, session) {
    container.innerHTML = `
      <div class="exhibit-world exhibit-pictournic" data-world="pictournic">
        <div class="exhibit-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D destination globe for Pictournic"></canvas>
        </div>
        <div class="pictournic-glass-stage">
          <div class="pictournic-portal-card" id="pictournic-tilt-card">
            <div class="pictournic-portal-bar">
              <span class="portal-pill-live">PRODUCTION · INTERNSHIP</span>
              <span class="portal-url-label">pictournic.com</span>
            </div>
            <div class="pictournic-shot-wrap">
              <img
                src="${escapeHtml(project.screenshot || 'assets/pictournic-preview.jpg')}"
                alt="Pictournic live travel and creative portal preview"
                loading="lazy"
              >
              <div class="pictournic-shot-tint"></div>
            </div>
            <div class="pictournic-portal-foot">
              <span>Interactive India Map</span>
              <span>Destination Globe</span>
              <span>Live Inquiry Flow</span>
            </div>
          </div>
          <div class="exhibit-hint-bar">
            <span class="exhibit-hint-chip">Drag globe to orbit · HTML · CSS · JS · MERN-related</span>
          </div>
        </div>
      </div>
    `;

    const wrap = container.querySelector('.exhibit-canvas-wrap');
    const canvas = container.querySelector('.exhibit-3d-canvas');
    const card = container.querySelector('#pictournic-tilt-card');
    attachSpatialParallax(container, card, session);

    const state = { rotX: 0.24, rotY: -1.15, px: 0, py: 0, dragging: false };

    const cities = [
      { label: 'India Hub', lat: 20.6, lon: 78.9, color: '#fb7185', primary: true },
      { label: 'Bengaluru', lat: 12.97, lon: 77.59, color: '#22d3ee', primary: true },
      { label: 'Tokyo', lat: 35.67, lon: 139.65, color: '#a78bfa' },
      { label: 'London', lat: 51.5, lon: -0.12, color: '#a78bfa' },
      { label: 'Reykjavik', lat: 64.14, lon: -21.94, color: '#38bdf8' },
      { label: 'Cape Town', lat: -33.92, lon: 18.42, color: '#a78bfa' },
      { label: 'Sydney', lat: -33.86, lon: 151.2, color: '#22d3ee' }
    ];

    function latLonToVec(latDeg, lonDeg) {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180;
      return {
        x: Math.cos(lat) * Math.cos(lon),
        y: -Math.sin(lat),
        z: Math.cos(lat) * Math.sin(lon)
      };
    }

    const canvasCtrl = setupHiDpiCanvas(canvas, session);

    function drawFrame(t) {
      if (!canvasCtrl) return;
      const { width, height, ctx } = canvasCtrl.getSize();
      ctx.clearRect(0, 0, width, height);

      const cx = width > 780 ? width * 0.68 : width * 0.52;
      const cy = height * 0.50;
      const radius = Math.min(width, height) * (width > 780 ? 0.34 : 0.30);

      // Subtle atmospheric aura
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.25, cx, cy, radius * 1.5);
      aura.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      aura.addColorStop(0.55, 'rgba(244, 114, 182, 0.08)');
      aura.addColorStop(1, 'rgba(7, 10, 18, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Core dark glass sphere
      const sphereGrad = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.35, radius * 0.1, cx, cy, radius);
      sphereGrad.addColorStop(0, 'rgba(26, 38, 66, 0.92)');
      sphereGrad.addColorStop(0.7, 'rgba(11, 17, 32, 0.94)');
      sphereGrad.addColorStop(1, 'rgba(6, 9, 17, 0.98)');
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Latitude rings
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 10) {
          const v = latLonToVec(lat, lon);
          const p = project3D(v.x, v.y, v.z, state.rotX, state.rotY, cx, cy, radius, 5.2);
          if (p.z > -0.15) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = lat === 0 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = lat === 0 ? 1.2 : 0.8;
        ctx.stroke();
      }

      // Longitude meridians
      for (let lon = 0; lon < 360; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 8) {
          const v = latLonToVec(lat, lon);
          const p = project3D(v.x, v.y, v.z, state.rotX, state.rotY, cx, cy, radius, 5.2);
          if (p.z > -0.1) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Orbital tilted halo ring
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const ang = (i / 72) * Math.PI * 2;
        const p = project3D(Math.cos(ang) * 1.24, Math.sin(ang) * 0.22, Math.sin(ang) * 1.24, state.rotX + 0.3, state.rotY * 0.4, cx, cy, radius, 5.2);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Travel route arcs radiating from India hub
      const hubVec = latLonToVec(cities[0].lat, cities[0].lon);
      const hubP = project3D(hubVec.x, hubVec.y, hubVec.z, state.rotX, state.rotY, cx, cy, radius, 5.2);

      cities.slice(1).forEach((dest, idx) => {
        const dVec = latLonToVec(dest.lat, dest.lon);
        const mid = {
          x: (hubVec.x + dVec.x) * 0.72,
          y: (hubVec.y + dVec.y) * 0.72,
          z: (hubVec.z + dVec.z) * 0.72
        };
        const dP = project3D(dVec.x, dVec.y, dVec.z, state.rotX, state.rotY, cx, cy, radius, 5.2);
        const mP = project3D(mid.x, mid.y, mid.z, state.rotX, state.rotY, cx, cy, radius, 5.2);
        if (hubP.z > -0.2 || dP.z > -0.2) {
          ctx.beginPath();
          ctx.moveTo(hubP.x, hubP.y);
          ctx.quadraticCurveTo(mP.x, mP.y, dP.x, dP.y);
          ctx.strokeStyle = idx % 2 === 0 ? 'rgba(34, 211, 238, 0.42)' : 'rgba(251, 113, 133, 0.36)';
          ctx.lineWidth = 1.3;
          ctx.setLineDash([4, 4]);
          ctx.lineDashOffset = -(t * 16 + idx * 9);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // Render front-facing destination beacons
      cities.forEach((city, idx) => {
        const v = latLonToVec(city.lat, city.lon);
        const p = project3D(v.x, v.y, v.z, state.rotX, state.rotY, cx, cy, radius, 5.2);
        if (p.z < -0.05) return;

        const pulse = 1 + 0.25 * Math.sin(t * 2.8 + idx);
        ctx.fillStyle = city.primary ? 'rgba(251, 113, 133, 0.28)' : 'rgba(34, 211, 238, 0.24)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, (city.primary ? 9 : 6) * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = city.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, city.primary ? 4 : 3, 0, Math.PI * 2);
        ctx.fill();

        if (p.z > 0.25) {
          ctx.font = '600 10px "Space Grotesk", sans-serif';
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(city.label, p.x + 8, p.y + 3);
        }
      });
    }

    attachDragOrbit(wrap, session, state, () => drawFrame(0));
    session.startLoop((dt, t) => {
      if (!state.dragging) {
        state.rotY += dt * 0.22;
      }
      drawFrame(t);
    });
  }

  /* ========================================================================
     02 — RUVIEW: Interactive 3D Wi-Fi CSI Wavefield Propagation Chamber
     ======================================================================== */
  function mountRuViewVisual(container, project, session) {
    let mode = 'field';
    container.innerHTML = `
      <div class="exhibit-world exhibit-ruview" data-world="ruview">
        <div class="exhibit-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D Wi-Fi CSI wavefield chamber"></canvas>
        </div>
        <div class="exhibit-overlay-hud">
          <div class="exhibit-hud-controls" role="group" aria-label="RuView visualization view">
            <button type="button" class="stage-toggle-btn is-active" data-ruview-mode="field" aria-pressed="true">3D CSI Field</button>
            <button type="button" class="stage-toggle-btn" data-ruview-mode="pipeline" aria-pressed="false">Firmware → Docker Pipeline</button>
          </div>
          <div class="ruview-pipeline-overlay" hidden>
            <div class="pipe-3d-node">
              <span class="pipe-tag">TX / RX FIRMWARE</span>
              <strong>ESP32-S3 CSI</strong>
              <p>Flashed custom CSI extraction firmware streaming live frame bursts</p>
            </div>
            <div class="pipe-3d-link">→ UDP / CSI STREAM →</div>
            <div class="pipe-3d-node is-accent">
              <span class="pipe-tag">CONTAINERIZED SERVER</span>
              <strong>Docker Sensing Engine</strong>
              <p>Verified live packet reception into containerized Python DSP pipeline</p>
            </div>
            <div class="pipe-3d-link">→ SUBCARRIER DSP →</div>
            <div class="pipe-3d-node">
              <span class="pipe-tag">SIGNAL ANALYSIS</span>
              <strong>Python Processing</strong>
              <p>Amplitude &amp; phase extraction across multi-subcarrier Wi-Fi frames</p>
            </div>
          </div>
          <div class="exhibit-hint-bar">
            <span class="exhibit-hint-chip">Illustrative 3D CSI wavefield · Move cursor to perturb subcarriers</span>
          </div>
        </div>
      </div>
    `;

    const wrap = container.querySelector('.exhibit-canvas-wrap');
    const canvas = container.querySelector('.exhibit-3d-canvas');
    const pipeOverlay = container.querySelector('.ruview-pipeline-overlay');
    const modeButtons = container.querySelectorAll('[data-ruview-mode]');

    const pointer = { x: 0.25, y: 0, energy: 0.45 };
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointer.energy = 1.0;
    };
    container.addEventListener('pointermove', onMove);
    session.onCleanup(() => container.removeEventListener('pointermove', onMove));

    const canvasCtrl = setupHiDpiCanvas(canvas, session);

    function drawWavefield(t) {
      if (!canvasCtrl) return;
      const { width, height, ctx } = canvasCtrl.getSize();
      ctx.clearRect(0, 0, width, height);

      const cols = 28;
      const rows = 18;
      const cx = width > 780 ? width * 0.62 : width * 0.5;
      const cy = height * 0.56;
      const scale = Math.min(width, height) * 0.36;
      const rotX = 0.62 + pointer.y * 0.08;
      const rotY = -0.42 + pointer.x * 0.14;

      // Emitter beacon in background
      ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.beginPath();
      ctx.arc(cx, cy - height * 0.08, scale * 1.05, 0, Math.PI * 2);
      ctx.fill();

      const grid = [];
      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        for (let c = 0; c < cols; c++) {
          const nx = (c / (cols - 1)) * 2.2 - 1.1;
          const nz = (r / (rows - 1)) * 1.8 - 0.9;
          const distCursor = Math.hypot(nx - pointer.x * 0.7, nz - pointer.y * 0.6);
          const wave =
            Math.sin(nx * 4.2 - t * 2.2) * 0.09 +
            Math.cos(nz * 3.8 + t * 1.6) * 0.07 +
            Math.exp(-distCursor * 2.4) * Math.sin(distCursor * 9.0 - t * 5.0) * 0.14 * pointer.energy;

          const p = project3D(nx, wave, nz, rotX, rotY, cx, cy, scale, 4.8);
          p.amp = wave;
          rowPts.push(p);
        }
        grid.push(rowPts);
      }

      // Draw transverse subcarrier ribbons
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = grid[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        const alpha = 0.18 + (r / rows) * 0.34;
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
        ctx.lineWidth = r % 3 === 0 ? 1.45 : 0.85;
        ctx.stroke();
      }

      // Draw longitudinal wireframe lines & bright nodes
      for (let c = 0; c < cols; c += 2) {
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = grid[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.22)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // ESP32-S3 TX node & Docker RX node projected into 3D space
      const tx = project3D(-1.05, -0.22, -0.65, rotX, rotY, cx, cy, scale, 4.8);
      const rx = project3D(1.05, -0.22, 0.65, rotX, rotY, cx, cy, scale, 4.8);

      [
        { pt: tx, label: 'ESP32-S3 TX', color: '#22d3ee' },
        { pt: rx, label: 'DOCKER SERVER RX', color: '#a78bfa' }
      ].forEach((node) => {
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(node.pt.x, node.pt.y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = node.color;
        ctx.beginPath();
        ctx.arc(node.pt.x, node.pt.y, 11 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = '700 10px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(node.label, node.pt.x + 12, node.pt.y + 4);
      });
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.ruviewMode;
        modeButtons.forEach((b) => {
          const active = b.dataset.ruviewMode === mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        pipeOverlay.hidden = mode !== 'pipeline';
        wrap.classList.toggle('is-dimmed', mode === 'pipeline');
      });
    });

    session.startLoop((dt, t) => {
      pointer.energy = Math.max(0.45, pointer.energy - dt * 0.15);
      drawWavefield(t);
    });
  }

  /* ========================================================================
     03 — AEROFRESH: Spatial 3D Hardware Constellation + MQTT Telemetry Bus
     ======================================================================== */
  function mountAeroFreshVisual(container, project, session) {
    const hardwareNodes = {
      dht22: {
        title: 'DHT22 Sensor',
        badge: 'TEMPERATURE & HUMIDITY',
        detail: 'Digital ambient temperature and relative humidity acquisition wired directly to ESP32 DevKit GPIO.'
      },
      mq135: {
        title: 'MQ-135 Gas Sensor',
        badge: 'VOLATILE / AIR QUALITY',
        detail: 'Analog gas/volatile compound sensing stage reading enclosure air changes via ESP32 ADC.'
      },
      ldr: {
        title: 'LDR Photoresistor',
        badge: 'AMBIENT LIGHT',
        detail: 'Detects storage enclosure light exposure shifts during handling or lid opening.'
      },
      alerts: {
        title: 'LEDs & Buzzer',
        badge: 'LOCAL HARDWARE ALERTS',
        detail: 'Immediate visual status LEDs and audible buzzer feedback mounted alongside the ESP32 prototype.'
      },
      mqtt: {
        title: 'ESP32 DevKit + MQTT',
        badge: 'GROUP HARDWARE INTEGRATION',
        detail: 'Wi-Fi telemetry transport publishing synchronized sensor payloads cleanly over MQTT.'
      }
    };

    container.innerHTML = `
      <div class="exhibit-world exhibit-aerofresh" data-world="aerofresh">
        <div class="aerofresh-spatial-stage" id="aerofresh-stage-3d">
          <svg class="aerofresh-bus-svg" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
            <path class="aero-trace" d="M 140 95 Q 230 140 300 200" />
            <path class="aero-trace" d="M 465 95 Q 375 140 300 200" />
            <path class="aero-trace" d="M 135 305 Q 220 250 300 200" />
            <path class="aero-trace" d="M 465 305 Q 380 250 300 200" />
          </svg>

          <button type="button" class="aero-hub-core is-selected" data-aero-node="mqtt" aria-pressed="true">
            <span class="aero-node-kicker">CORE CONTROLLER</span>
            <strong>ESP32 DevKit</strong>
            <span class="aero-node-sub">MQTT Transport Active</span>
          </button>

          <button type="button" class="aero-sat-node aero-pos-tl" data-aero-node="dht22" aria-pressed="false">
            <span class="aero-node-kicker">GPIO</span>
            <strong>DHT22</strong>
            <span class="aero-node-sub">Temp · Humidity</span>
          </button>

          <button type="button" class="aero-sat-node aero-pos-tr" data-aero-node="mq135" aria-pressed="false">
            <span class="aero-node-kicker">ADC</span>
            <strong>MQ-135</strong>
            <span class="aero-node-sub">Gas / Volatile</span>
          </button>

          <button type="button" class="aero-sat-node aero-pos-bl" data-aero-node="ldr" aria-pressed="false">
            <span class="aero-node-kicker">OPTICAL</span>
            <strong>LDR</strong>
            <span class="aero-node-sub">Ambient Light</span>
          </button>

          <button type="button" class="aero-sat-node aero-pos-br" data-aero-node="alerts" aria-pressed="false">
            <span class="aero-node-kicker">OUTPUT</span>
            <strong>LEDs &amp; Buzzer</strong>
            <span class="aero-node-sub">Hardware Alert</span>
          </button>
        </div>

        <div class="aero-inspector-card" id="aero-inspector-card">
          <span class="aero-insp-badge" id="aero-insp-badge">${hardwareNodes.mqtt.badge}</span>
          <h4 id="aero-insp-title">${hardwareNodes.mqtt.title}</h4>
          <p id="aero-insp-detail">${hardwareNodes.mqtt.detail}</p>
        </div>

        <div class="exhibit-hint-bar">
          <span class="exhibit-hint-chip">Select any hardware module to inspect ESP32 + MQTT integration</span>
        </div>
      </div>
    `;

    const stage3d = container.querySelector('#aerofresh-stage-3d');
    attachSpatialParallax(container, stage3d, session);

    const nodeButtons = container.querySelectorAll('[data-aero-node]');
    const badgeEl = container.querySelector('#aero-insp-badge');
    const titleEl = container.querySelector('#aero-insp-title');
    const detailEl = container.querySelector('#aero-insp-detail');

    nodeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.aeroNode;
        const info = hardwareNodes[key];
        if (!info) return;
        nodeButtons.forEach((b) => {
          const active = b.dataset.aeroNode === key;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        badgeEl.textContent = info.badge;
        titleEl.textContent = info.title;
        detailEl.textContent = info.detail;
      });
    });
  }

  /* ========================================================================
     04 — PATHSNAP: Elevated 3D Road Grid + Raw GPS -> HMM/Viterbi Snap
     ======================================================================== */
  function mountPathSnapVisual(container, project, session) {
    let viewMode = 'hmm';

    container.innerHTML = `
      <div class="exhibit-world exhibit-pathsnap" data-world="pathsnap">
        <div class="exhibit-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="3D road network map showing noisy GPS points snapping onto HMM Viterbi path"></canvas>
        </div>
        <div class="exhibit-overlay-hud">
          <div class="exhibit-hud-controls" role="group" aria-label="PathSnap route decoding mode">
            <button type="button" class="stage-toggle-btn is-active" data-path-mode="hmm" aria-pressed="true">HMM Matched Path</button>
            <button type="button" class="stage-toggle-btn" data-path-mode="raw" aria-pressed="false">Raw Noisy GPS</button>
          </div>
          <div class="exhibit-hint-bar">
            <span class="exhibit-hint-chip">Toggle Raw GPS vs. Viterbi Decoded Road Network · Move cursor to tilt terrain</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('.exhibit-3d-canvas');
    const modeBtns = container.querySelectorAll('[data-path-mode]');
    const tilt = { px: 0, py: 0 };

    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      tilt.px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      tilt.py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    };
    container.addEventListener('pointermove', onMove);
    session.onCleanup(() => container.removeEventListener('pointermove', onMove));

    const canvasCtrl = setupHiDpiCanvas(canvas, session);

    // Normalized road segments in X/Z plane [-1, 1]
    const roads = [
      [[-1.0, -0.75], [1.0, -0.75]],
      [[-1.0, -0.20], [1.0, -0.20]],
      [[-1.0, 0.35], [1.0, 0.35]],
      [[-1.0, 0.80], [1.0, 0.80]],
      [[-0.75, -1.0], [-0.75, 1.0]],
      [[-0.15, -1.0], [-0.15, 1.0]],
      [[0.45, -1.0], [0.45, 1.0]],
      [[0.88, -1.0], [0.88, 1.0]]
    ];

    const matchedRoute = [
      [-0.75, 0.80],
      [-0.75, 0.35],
      [-0.15, 0.35],
      [-0.15, -0.20],
      [0.45, -0.20],
      [0.45, -0.75],
      [0.88, -0.75]
    ];

    const noisyOffsets = [
      [-0.22, 0.14],
      [-0.18, -0.15],
      [0.16, 0.22],
      [-0.24, 0.18],
      [0.19, -0.16],
      [-0.16, 0.18],
      [0.21, 0.14]
    ];

    function drawMap(t) {
      if (!canvasCtrl) return;
      const { width, height, ctx } = canvasCtrl.getSize();
      ctx.clearRect(0, 0, width, height);

      const cx = width > 780 ? width * 0.62 : width * 0.5;
      const cy = height * 0.52;
      const scale = Math.min(width, height) * 0.38;
      const rotX = 0.76 + tilt.py * 0.08;
      const rotY = -0.45 + tilt.px * 0.15;

      // Ground plane road grid
      roads.forEach((seg) => {
        const p1 = project3D(seg[0][0], 0.06, seg[0][1], rotX, rotY, cx, cy, scale, 5.0);
        const p2 = project3D(seg[1][0], 0.06, seg[1][1], rotX, rotY, cx, cy, scale, 5.0);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.20)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      });

      const snappedPts = matchedRoute.map((pt) => project3D(pt[0], 0.03, pt[1], rotX, rotY, cx, cy, scale, 5.0));
      const rawPts = matchedRoute.map((pt, i) =>
        project3D(pt[0] + noisyOffsets[i][0], -0.28, pt[1] + noisyOffsets[i][1], rotX, rotY, cx, cy, scale, 5.0)
      );

      // Vertical projection drop lines from elevated noisy GPS to road plane
      matchedRoute.forEach((_, i) => {
        ctx.beginPath();
        ctx.moveTo(rawPts[i].x, rawPts[i].y);
        ctx.lineTo(snappedPts[i].x, snappedPts[i].y);
        ctx.strokeStyle = viewMode === 'hmm' ? 'rgba(56, 189, 248, 0.38)' : 'rgba(248, 113, 113, 0.35)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Raw noisy polyline
      ctx.beginPath();
      rawPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = viewMode === 'raw' ? 'rgba(248, 113, 113, 0.85)' : 'rgba(248, 113, 113, 0.35)';
      ctx.lineWidth = viewMode === 'raw' ? 2.6 : 1.3;
      ctx.stroke();

      rawPts.forEach((p) => {
        ctx.fillStyle = viewMode === 'raw' ? '#f87171' : 'rgba(248, 113, 113, 0.65)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, viewMode === 'raw' ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      if (viewMode === 'hmm') {
        // Illuminated Viterbi matched trajectory along road edges
        ctx.beginPath();
        snappedPts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
        ctx.lineWidth = 9;
        ctx.stroke();

        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.stroke();

        snappedPts.forEach((p) => {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Traveling Viterbi solver token
        const progress = (t * 0.28) % (snappedPts.length - 1);
        const segIdx = Math.floor(progress);
        const frac = progress - segIdx;
        const a = snappedPts[segIdx];
        const b = snappedPts[Math.min(snappedPts.length - 1, segIdx + 1)];
        const vx = a.x + (b.x - a.x) * frac;
        const vy = a.y + (b.y - a.y) * frac;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.pathMode;
        modeBtns.forEach((b) => {
          const active = b.dataset.pathMode === viewMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (prefersReducedMotion.matches) drawMap(0.6);
      });
    });

    session.startLoop((_, t) => drawMap(t));
  }

  /* ========================================================================
     05 — STUDENT RECORD SYSTEM: Layered 3D C/C++ Terminal + Index Stack
     ======================================================================== */
  function mountStudentRecordsVisual(container, project, session) {
    const layers = {
      auth: {
        cmd: './srs_cli --auth admin',
        title: 'Admin Authentication',
        lines: [
          '[AUTH] Verifying administrator credentials...',
          '[ROLE] Session granted: Role-based C/C++ CLI menu',
          '[LOG]  Audit pointer initialized for student store'
        ]
      },
      create: {
        cmd: './srs_cli --create-record',
        title: 'Create & Validate Record',
        lines: [
          'struct StudentRecord { char id[16]; char name[64]; float gpa; };',
          '[WRITE] Structured binary / file stream commit ready',
          '[CHECK] Input sanitization & duplicate ID guard active'
        ]
      },
      view: {
        cmd: './srs_cli --list-records',
        title: 'Structured Directory View',
        lines: [
          'ID          DEPARTMENT     SEM   STATUS',
          'PES2UG24CS  CSE            04    ENROLLED',
          '[PAGE] Formatted tabular memory buffer rendered'
        ]
      },
      search: {
        cmd: './srs_cli --find PES2UG24CS194',
        title: 'Indexed Search Lookup',
        lines: [
          '[SCAN] Scanning indexed student record key...',
          '[HIT]  Exact record matched in O(log n) sorted pass',
          '[OUT]  Student academic summary loaded cleanly'
        ]
      },
      docs: {
        cmd: 'open docs/SRS_and_SADS_Architecture.md',
        title: 'SRS & SADS Documentation',
        lines: [
          'SRS: System Overview · User Roles · Functional Specs',
          'SADS: Layered UX Flows · Open Issues · Appendices',
          'Repo: Himani-PES2UG24CS194/Software-engineering-'
        ]
      }
    };

    container.innerHTML = `
      <div class="exhibit-world exhibit-srs" data-world="student-records">
        <div class="srs-3d-deck" id="srs-deck-3d">
          <div class="srs-layer-stack" role="tablist" aria-label="Student Record System modules">
            <button type="button" class="srs-tab-pill is-active" role="tab" aria-selected="true" data-srs-tab="auth">01 · AUTH</button>
            <button type="button" class="srs-tab-pill" role="tab" aria-selected="false" data-srs-tab="create">02 · CREATE</button>
            <button type="button" class="srs-tab-pill" role="tab" aria-selected="false" data-srs-tab="view">03 · VIEW</button>
            <button type="button" class="srs-tab-pill" role="tab" aria-selected="false" data-srs-tab="search">04 · SEARCH</button>
            <button type="button" class="srs-tab-pill" role="tab" aria-selected="false" data-srs-tab="docs">05 · SRS &amp; SADS</button>
          </div>

          <div class="srs-terminal-chassis">
            <div class="srs-term-header">
              <span class="srs-term-prompt">$</span>
              <code id="srs-term-cmd">${layers.auth.cmd}</code>
              <span class="srs-term-badge" id="srs-term-badge">${layers.auth.title}</span>
            </div>
            <pre class="srs-term-output" id="srs-term-output">${escapeHtml(layers.auth.lines.join('\n'))}</pre>
          </div>

          <div class="srs-depth-card-back" aria-hidden="true"></div>
          <div class="srs-depth-card-mid" aria-hidden="true"></div>
        </div>
        <div class="exhibit-hint-bar">
          <span class="exhibit-hint-chip">Select module layers to inspect C/C++ records &amp; SRS/SADS docs</span>
        </div>
      </div>
    `;

    const deck = container.querySelector('#srs-deck-3d');
    attachSpatialParallax(container, deck, session);

    const tabs = container.querySelectorAll('[data-srs-tab]');
    const cmdEl = container.querySelector('#srs-term-cmd');
    const badgeEl = container.querySelector('#srs-term-badge');
    const outEl = container.querySelector('#srs-term-output');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.srsTab;
        const data = layers[key];
        if (!data) return;
        tabs.forEach((t) => {
          const active = t.dataset.srsTab === key;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        cmdEl.textContent = data.cmd;
        badgeEl.textContent = data.title;
        outEl.textContent = data.lines.join('\n');
      });
    });
  }

  /* ========================================================================
     06 — CAMPUSTRADE: Spatial Dual-DBMS Polyglot Marketplace Architecture
     ======================================================================== */
  function mountCampusTradeVisual(container, project, session) {
    const dbFocus = {
      all: 'Joint Next.js + React + TypeScript storefront routing transactional integrity to PostgreSQL and rich listing catalogs to MongoDB.',
      postgres: 'PostgreSQL Vault: Normalized users, verified campus listings, order state machines, and ACID-safe marketplace transactions.',
      mongo: 'MongoDB Vault: Flexible schema documents for rich item attributes, multi-image metadata, category tags, and peer seller reviews.'
    };

    container.innerHTML = `
      <div class="exhibit-world exhibit-campustrade" data-world="campustrade">
        <div class="campus-3d-architecture" id="campus-arch-3d">
          <div class="campus-app-layer">
            <span class="campus-tier-label">COLLABORATIVE FRONTEND &amp; API TIER</span>
            <strong>Next.js · React · TypeScript</strong>
            <p>Campus marketplace interface co-built by a two-person team</p>
          </div>

          <div class="campus-bridges" aria-hidden="true">
            <span class="campus-bridge-line left">ACID SQL QUERIES</span>
            <span class="campus-bridge-line right">FLEXIBLE DOCS</span>
          </div>

          <div class="campus-vault-row">
            <button type="button" class="campus-vault-card pg-vault" data-campus-db="postgres" aria-pressed="false">
              <span class="campus-db-pill">RELATIONAL ENGINE</span>
              <strong>PostgreSQL</strong>
              <ul>
                <li>Users &amp; Campus Auth</li>
                <li>Listings Core Index</li>
                <li>Transactional Ledgers</li>
              </ul>
            </button>

            <button type="button" class="campus-vault-card mongo-vault" data-campus-db="mongo" aria-pressed="false">
              <span class="campus-db-pill">DOCUMENT ENGINE</span>
              <strong>MongoDB</strong>
              <ul>
                <li>Flexible Item Specs</li>
                <li>Seller Reviews &amp; Tags</li>
                <li>Rich Media Metadata</li>
              </ul>
            </button>
          </div>

          <div class="campus-focus-caption" id="campus-focus-caption">
            ${escapeHtml(dbFocus.all)}
          </div>
        </div>
        <div class="exhibit-hint-bar">
          <span class="exhibit-hint-chip">Click PostgreSQL or MongoDB vault to inspect dual-DBMS split</span>
        </div>
      </div>
    `;

    const arch = container.querySelector('#campus-arch-3d');
    attachSpatialParallax(container, arch, session);

    const vaultBtns = container.querySelectorAll('[data-campus-db]');
    const captionEl = container.querySelector('#campus-focus-caption');
    let selected = 'all';

    vaultBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.campusDb;
        selected = selected === target ? 'all' : target;
        vaultBtns.forEach((b) => {
          const active = b.dataset.campusDb === selected;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        captionEl.textContent = dbFocus[selected];
      });
    });
  }

  /* ========================================================================
     07 — TiO₂ NANOPARTICLE RESEARCH: Interactive 3D Anatase Crystal Chamber
     ======================================================================== */
  function mountTiO2Visual(container, project, session) {
    let layerFocus = 'lattice';

    container.innerHTML = `
      <div class="exhibit-world exhibit-tio2" data-world="tio2">
        <div class="exhibit-canvas-wrap" id="tio2-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D Anatase TiO2 crystal lattice chamber"></canvas>
        </div>

        <div class="exhibit-overlay-hud">
          <div class="exhibit-hud-controls" role="group" aria-label="TiO2 research focus">
            <button type="button" class="stage-toggle-btn is-active" data-tio2-mode="lattice" aria-pressed="true">3D Anatase Lattice</button>
            <button type="button" class="stage-toggle-btn" data-tio2-mode="synthesis" aria-pressed="false">Synthesis &amp; Metrics</button>
          </div>

          <div class="tio2-synthesis-strip" id="tio2-synthesis-strip" hidden>
            <div class="tio2-stat-tile"><span>SYNTHESIS ROUTE</span><strong>Tulsi Leaf Green Combustion</strong></div>
            <div class="tio2-stat-tile"><span>CRYSTALLITE SIZE</span><strong>~18 nm Anatase TiO₂</strong></div>
            <div class="tio2-stat-tile"><span>HUMIDITY SENSING</span><strong>13–97% RH Reversible</strong></div>
            <div class="tio2-stat-tile"><span>EMI ATTENUATION</span><strong>S-Band · 2–3 GHz</strong></div>
            <div class="tio2-stat-tile"><span>LOADING MATRIX</span><strong>2–10 wt% in Ag/PPy</strong></div>
            <div class="tio2-stat-tile"><span>PRESENTATION</span><strong>NCQTAM-2026 · REVA Univ.</strong></div>
          </div>

          <div class="exhibit-hint-bar">
            <span class="exhibit-hint-chip">Drag 3D TiO₂ + Ag/PPy lattice to orbit · NCQTAM-2026</span>
          </div>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#tio2-canvas-wrap');
    const canvas = container.querySelector('.exhibit-3d-canvas');
    const strip = container.querySelector('#tio2-synthesis-strip');
    const modeBtns = container.querySelectorAll('[data-tio2-mode]');
    const state = { rotX: 0.34, rotY: 0.48, px: 0, py: 0, dragging: false };

    // Anatase + Ag/PPy unit structure atoms
    const atoms = [
      { x: 0, y: 0, z: 0, r: 11, color: '#22d3ee', label: 'Ti⁴⁺' },
      { x: -0.75, y: -0.45, z: 0.45, r: 8, color: '#38bdf8', label: 'O²⁻' },
      { x: 0.75, y: -0.45, z: -0.45, r: 8, color: '#38bdf8', label: 'O²⁻' },
      { x: -0.45, y: 0.65, z: -0.55, r: 8, color: '#38bdf8', label: 'O²⁻' },
      { x: 0.45, y: 0.65, z: 0.55, r: 8, color: '#38bdf8', label: 'O²⁻' },
      { x: 0, y: -0.92, z: 0, r: 10, color: '#22d3ee', label: 'Ti⁴⁺' },
      { x: 0, y: 0.92, z: 0, r: 10, color: '#22d3ee', label: 'Ti⁴⁺' },
      { x: -1.05, y: 0.08, z: -0.65, r: 12, color: '#e2e8f0', label: 'Ag' },
      { x: 1.05, y: -0.12, z: 0.65, r: 12, color: '#e2e8f0', label: 'Ag' },
      { x: -0.55, y: -0.95, z: -0.75, r: 7, color: '#a78bfa', label: 'PPy' },
      { x: 0.55, y: 0.95, z: 0.75, r: 7, color: '#a78bfa', label: 'PPy' }
    ];

    const bonds = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
      [1, 5], [2, 5], [3, 6], [4, 6],
      [1, 7], [2, 8], [5, 9], [6, 10]
    ];

    const canvasCtrl = setupHiDpiCanvas(canvas, session);
    let usingWebGL = false;

    function drawCanvasLattice(t) {
      if (usingWebGL || !canvasCtrl) return;
      const { width, height, ctx } = canvasCtrl.getSize();
      ctx.clearRect(0, 0, width, height);

      const cx = width > 780 ? width * 0.65 : width * 0.50;
      const cy = height * 0.50;
      const scale = Math.min(width, height) * 0.30;

      // Clean orbital glow
      const glow = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.45);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
      glow.addColorStop(0.55, 'rgba(139, 92, 246, 0.09)');
      glow.addColorStop(1, 'rgba(7, 10, 18, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Polymer matrix rings
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const ang = (i / 72) * Math.PI * 2;
        const p = project3D(Math.cos(ang) * 1.38, Math.sin(ang) * 0.15, Math.sin(ang) * 1.38, state.rotX + 0.25, state.rotY, cx, cy, scale, 4.8);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      const projected = atoms.map((a, idx) => {
        const p = project3D(a.x, a.y, a.z, state.rotX, state.rotY, cx, cy, scale, 4.6);
        return { ...p, ...a, idx };
      });

      // Bonds first
      bonds.forEach(([i, j]) => {
        const a = projected[i];
        const b = projected[j];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });

      // Depth-sorted spheres
      projected.sort((a, b) => a.z - b.z).forEach((a) => {
        const rad = a.r * a.scale;
        const grad = ctx.createRadialGradient(a.x - rad * 0.3, a.y - rad * 0.3, rad * 0.12, a.x, a.y, rad);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, a.color);
        grad.addColorStop(1, '#0b1120');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(a.x, a.y, rad, 0, Math.PI * 2);
        ctx.fill();

        if (a.z > -0.25) {
          ctx.font = '600 10px "Space Grotesk", sans-serif';
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.fillText(a.label, a.x + rad + 5, a.y + 3);
        }
      });

      // Subtle floating characterization ring badge
      ctx.font = '600 10px "Space Grotesk", sans-serif';
      ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.fillText('Ag/PPy–TiO₂ ANATASE UNIT · 18nm', cx - 88, cy + scale * 1.24 + Math.sin(t * 1.4) * 2);
    }

    attachDragOrbit(wrap, session, state, () => drawCanvasLattice(0));
    session.startLoop((dt, t) => {
      if (!state.dragging) state.rotY += dt * 0.28;
      drawCanvasLattice(t);
    });

    // Optional Three.js WebGL upgrade on real desktop hardware
    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed()) return;
      try {
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        const rect = wrap.getBoundingClientRect();
        renderer.setSize(Math.max(300, rect.width), Math.max(260, rect.height));
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D Three.js Anatase TiO2 lattice');

        if (canvasCtrl) canvasCtrl.detach();
        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);
        usingWebGL = true;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, Math.max(300, rect.width) / Math.max(260, rect.height), 0.1, 100);
        camera.position.set(rect.width > 780 ? -0.9 : 0, 0.2, 5.1);

        const group = new THREE.Group();
        scene.add(group);
        scene.add(new THREE.AmbientLight(0xcbd5e1, 0.85));
        const keyLight = new THREE.DirectionalLight(0x22d3ee, 1.8);
        keyLight.position.set(3, 4, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xa78bfa, 1.3);
        rimLight.position.set(-3, -2, 2);
        scene.add(rimLight);

        const atomMeshes = [];
        atoms.forEach((a) => {
          const mat = new THREE.MeshStandardMaterial({
            color: a.color,
            roughness: 0.25,
            metalness: 0.55,
            emissive: a.color,
            emissiveIntensity: 0.18
          });
          const mesh = new THREE.Mesh(new THREE.SphereGeometry(a.r * 0.017, 24, 24), mat);
          mesh.position.set(a.x, a.y, a.z);
          group.add(mesh);
          atomMeshes.push(mesh);
        });

        const bondMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 });
        bonds.forEach(([i, j]) => {
          const pA = new THREE.Vector3(atoms[i].x, atoms[i].y, atoms[i].z);
          const pB = new THREE.Vector3(atoms[j].x, atoms[j].y, atoms[j].z);
          const dir = new THREE.Vector3().subVectors(pB, pA);
          const len = dir.length();
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 10), bondMat);
          cyl.position.copy(pA).add(dir.multiplyScalar(0.5));
          cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(pB, pA).normalize());
          group.add(cyl);
        });

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.42, 0.014, 12, 80),
          new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.35 })
        );
        ring.rotation.x = Math.PI * 0.42;
        group.add(ring);

        const onGlResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const w = Math.max(300, r2.width);
          const h = Math.max(260, r2.height);
          camera.aspect = w / h;
          camera.position.x = w > 780 ? -0.9 : 0;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener('resize', onGlResize);
        session.onCleanup(() => {
          window.removeEventListener('resize', onGlResize);
          renderer.dispose();
        });

        session.startLoop(() => {
          group.rotation.x = state.rotX;
          group.rotation.y = state.rotY;
          renderer.render(scene, camera);
        });
      } catch (_) {
        usingWebGL = false;
      }
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        layerFocus = btn.dataset.tio2Mode;
        modeBtns.forEach((b) => {
          const active = b.dataset.tio2Mode === layerFocus;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        strip.hidden = layerFocus !== 'synthesis';
        wrap.classList.toggle('is-dimmed', layerFocus === 'synthesis');
      });
    });
  }

  /* ========================================================================
     DISPATCHER + SLIDE-OVER DRAWER TECHNICAL SUMMARY MARKUP
     ======================================================================== */
  const renderers = {
    pictournic: mountPictournicVisual,
    ruview: mountRuViewVisual,
    aerofresh: mountAeroFreshVisual,
    pathsnap: mountPathSnapVisual,
    'student-records': mountStudentRecordsVisual,
    campustrade: mountCampusTradeVisual,
    tio2: mountTiO2Visual
  };

  function getModalMarkup(projectId) {
    const summaries = {
      pictournic: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">LIVE CLIENT PRODUCTION</div>
          <h4>Internship Deliverables (June 1 – July 31, 2026)</h4>
          <ul>
            <li>Built production-facing UI flows with HTML, CSS, JavaScript, and MERN-related web technologies.</li>
            <li>Interactive India travel map, 3D destination globe exploration, and live user inquiry workflow at pictournic.com.</li>
          </ul>
        </div>
      `,
      ruview: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">INDIVIDUAL SYSTEM PIPELINE</div>
          <h4>ESP32-S3 CSI → Docker → Python DSP</h4>
          <ul>
            <li>Configured and flashed ESP32-S3 firmware to extract Wi-Fi Channel State Information (CSI) frames.</li>
            <li>Verified live CSI packet streaming into the Docker sensing server and Python signal processing pipeline.</li>
          </ul>
        </div>
      `,
      aerofresh: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">GROUP HARDWARE PROTOTYPE</div>
          <h4>Sensor Constellation &amp; MQTT Link</h4>
          <ul>
            <li>Integrated ESP32 DevKit with DHT22 temperature/humidity, MQ-135 gas sensor, LDR photoresistor, LEDs, and buzzer.</li>
            <li>Validated reliable MQTT broker communication and physical sensor acquisition across the group build.</li>
          </ul>
        </div>
      `,
      pathsnap: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">COLLABORATIVE HACKATHON BUILD</div>
          <h4>Noisy GPS → HMM / Viterbi Road Matching</h4>
          <ul>
            <li>Backend FastAPI + Python pipeline snapping raw GPS sequences onto connected road networks using ML &amp; Viterbi decoding.</li>
            <li>Evaluated across a two-laptop deployment setup with an interactive React/Vite inspection interface and docs.</li>
          </ul>
        </div>
      `,
      'student-records': `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">C/C++ &amp; SOFTWARE ENGINEERING</div>
          <h4>Role-Based Record Operations &amp; Specs</h4>
          <ul>
            <li>Contributed admin authentication, role-based menu routing, and student record create/view/search workflows.</li>
            <li>Authored structured SRS &amp; SADS documentation covering system overview, UX design, open issues, and appendices.</li>
          </ul>
        </div>
      `,
      campustrade: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">TWO-PERSON POLYGLOT ARCHITECTURE</div>
          <h4>Next.js + PostgreSQL + MongoDB</h4>
          <ul>
            <li>PostgreSQL manages structured relational users, listings, and marketplace transactions.</li>
            <li>MongoDB handles flexible item metadata, rich attributes, category tags, and peer reviews.</li>
          </ul>
        </div>
      `,
      tio2: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">MATERIAL SYNTHESIS &amp; CHARACTERIZATION</div>
          <h4>Ag/PPy–TiO₂ Nanocomposite (NCQTAM-2026)</h4>
          <ul>
            <li>Green combustion synthesis using Tulsi leaf extract (2–10 wt% loading) achieving ~18 nm Anatase crystallites.</li>
            <li>Confirmed via XRD, SEM, EDS, FTIR with reversible 13–97% RH humidity response and S-band (2–3 GHz) EMI shielding.</li>
          </ul>
        </div>
      `
    };
    return summaries[projectId] || '';
  }

  window.LabVisuals = {
    mount(container, project) {
      this.unmount();
      if (!container || !project) return;
      const fn = renderers[project.id];
      if (!fn) return;
      const session = createSession(container);
      activeUnmount = () => session.dispose();
      fn(container, project, session);
    },
    unmount() {
      if (typeof activeUnmount === 'function') {
        activeUnmount();
        activeUnmount = null;
      }
    },
    getModalMarkup
  };
})();
