/**
 * Engineering Laboratory — 7 Distinctive Interactive Specimen Visualizers
 * Provides domain-specific visual worlds for Pictournic, RuView, AeroFresh,
 * PathSnap, Student Record System, CampusTrade, and TiO2 Nanoparticle Research.
 */
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const labSection = document.getElementById('act-03');

  let activeContainer = null;
  let activeProjectId = null;
  let activeCleanup = null;
  let activeRafId = null;
  let isSectionVisible = true;
  let isManuallyPaused = false;
  let observer = null;

  function isPaused() {
    return isManuallyPaused || document.hidden || !isSectionVisible;
  }

  function clearActive() {
    if (activeRafId) {
      cancelAnimationFrame(activeRafId);
      activeRafId = null;
    }
    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (err) {}
      activeCleanup = null;
    }
    if (activeContainer) {
      activeContainer.innerHTML = '';
    }
  }

  // Track #act-03 visibility so offscreen loops pause cleanly
  if (labSection && 'IntersectionObserver' in window) {
    const scroller = document.getElementById('scroll-container');
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisible = entry.isIntersecting;
        });
      },
      {
        root: window.innerWidth > 1024 && scroller ? scroller : null,
        threshold: 0.08
      }
    );
    observer.observe(labSection);
  }

  // Attach subtle CSS 3D pointer tilt on desktop framed visuals
  function attachPointerTilt(container, targetEl) {
    if (!targetEl || prefersReducedMotion.matches || window.innerWidth <= 768) {
      return () => {};
    }
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const rx = (-ny * 4.2).toFixed(2);
      const ry = (nx * 4.5).toFixed(2);
      targetEl.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.01)`;
    };
    const onLeave = () => {
      targetEl.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    };
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerleave', onLeave);
    return () => {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
    };
  }

  function setupHiDpiCanvas(canvas) {
    if (!canvas || !canvas.parentElement) return null;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(160, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function bindActivate(el, fn) {
    if (!el) return;
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    });
  }

  /* ------------------------------------------------------------------------
     01 — PICTOURNIC: Interactive Digital Portal Frame
     ------------------------------------------------------------------------ */
  function mountPictournic(container) {
    container.innerHTML = `
      <div class="specimen-pictournic" data-specimen="pictournic">
        <div class="portal-3d-frame">
          <div class="portal-browser-bar">
            <span class="portal-live-beacon"><span class="beacon-dot"></span>LIVE · PICTOURNIC.COM</span>
            <div class="portal-layer-chips" role="group" aria-label="Portal highlights">
              <button type="button" class="portal-layer-chip active" data-focus="globe" aria-pressed="true">3D Globe</button>
              <button type="button" class="portal-layer-chip" data-focus="india" aria-pressed="false">India Map</button>
              <button type="button" class="portal-layer-chip" data-focus="inquiry" aria-pressed="false">Inquiry Flow</button>
            </div>
          </div>
          <div class="portal-viewport">
            <img src="assets/pictournic-preview.jpg"
                 alt="Pictournic interactive travel platform preview"
                 class="portal-preview-img"
                 width="1024"
                 height="539"
                 decoding="async">
            <div class="portal-reticle" id="portal-reticle" aria-hidden="true">
              <span class="reticle-ring"></span>
              <span class="reticle-label" id="portal-reticle-label">SPATIAL GLOBE VIEW</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const frame = container.querySelector('.portal-3d-frame');
    const cleanTilt = attachPointerTilt(container, frame);
    const reticle = container.querySelector('#portal-reticle');
    const reticleLabel = container.querySelector('#portal-reticle-label');
    const chips = container.querySelectorAll('.portal-layer-chip');

    const focusPositions = {
      globe: { left: '54%', top: '46%', label: 'SPATIAL GLOBE VIEW' },
      india: { left: '34%', top: '58%', label: 'INTERACTIVE INDIA MAP' },
      inquiry: { left: '72%', top: '68%', label: 'CLIENT INQUIRY FLOW' }
    };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.focus;
        const pos = focusPositions[key] || focusPositions.globe;
        chips.forEach((c) => {
          const isMatch = c === chip;
          c.classList.toggle('active', isMatch);
          c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        if (reticle && reticleLabel) {
          reticle.style.left = pos.left;
          reticle.style.top = pos.top;
          reticleLabel.textContent = pos.label;
        }
      });
    });

    return () => {
      cleanTilt();
    };
  }

  /* ------------------------------------------------------------------------
     02 — RUVIEW: Live RF Signal & WiFi CSI Oscilloscope
     ------------------------------------------------------------------------ */
  function mountRuView(container) {
    container.innerHTML = `
      <div class="specimen-ruview" data-specimen="ruview">
        <div class="rf-hud-top">
          <span class="rf-pill"><span class="beacon-dot cyan"></span>ESP32-S3 · CSI STREAM ACTIVE</span>
          <span class="rf-telemetry" id="rf-bin-readout">SUBCARRIER BIN 24 · PHASE SYNC</span>
        </div>
        <canvas class="rf-canvas" id="ruview-oscilloscope" aria-label="WiFi CSI subcarrier waveform visualization"></canvas>
        <div class="rf-hud-bottom">
          <span>ESP32-S3 FIRMWARE</span>
          <span>WiFi CSI STREAM → DOCKER SENSING SERVER</span>
          <span>PYTHON SIGNAL PROCESSING</span>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#ruview-oscilloscope');
    const readout = container.querySelector('#rf-bin-readout');
    let metrics = setupHiDpiCanvas(canvas);
    let pointerNormX = 0.45;
    let pointerActive = false;
    let phase = 0;

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      pointerNormX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
      pointerActive = true;
      const bin = Math.round(pointerNormX * 52) + 1;
      if (readout) {
        readout.textContent = `SUBCARRIER BIN ${String(bin).padStart(2, '0')} · AMPLITUDE TRACKED`;
      }
    };
    const onLeave = () => {
      pointerActive = false;
      if (readout) {
        readout.textContent = 'SUBCARRIER MATRIX · LIVE CSI STREAM';
      }
    };
    const onResize = () => {
      const next = setupHiDpiCanvas(canvas);
      if (!next) return;
      metrics = next;
      if (prefersReducedMotion.matches) drawFrame(0);
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    function drawFrame(t) {
      if (!metrics) return;
      const { ctx, w, h } = metrics;
      ctx.clearRect(0, 0, w, h);

      // Subtle oscilloscope graticule
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Draw 3 layered WiFi CSI amplitude traces
      const layers = [
        { amp: 24, freq: 0.022, speed: 1, color: 'rgba(0, 229, 255, 0.85)', lw: 2 },
        { amp: 17, freq: 0.036, speed: 1.4, color: 'rgba(56, 189, 248, 0.45)', lw: 1.4 },
        { amp: 12, freq: 0.05, speed: 0.7, color: 'rgba(168, 85, 247, 0.42)', lw: 1.2 }
      ];

      layers.forEach((layer, idx) => {
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.lw;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const normX = x / w;
          const dist = Math.abs(normX - pointerNormX);
          const perturb = pointerActive ? Math.exp(-dist * dist * 55) * 14 * Math.sin(t * 2.5 + idx) : Math.exp(-dist * dist * 20) * 5;
          const carrier = Math.sin(x * layer.freq + t * layer.speed + idx * 1.3) * layer.amp;
          const envelope = 0.65 + 0.35 * Math.sin(normX * Math.PI * 3 + t * 0.45);
          const y = h * 0.5 + carrier * envelope + perturb;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Vertical frequency-bin crosshair
      const markerX = pointerNormX * w;
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(markerX, 16);
      ctx.lineTo(markerX, h - 18);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(markerX, h * 0.5, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawFrame(0);

    function tick() {
      if (!isPaused() && !prefersReducedMotion.matches) {
        phase += 0.035;
        drawFrame(phase);
      }
      activeRafId = requestAnimationFrame(tick);
    }
    if (!prefersReducedMotion.matches) {
      activeRafId = requestAnimationFrame(tick);
    }

    return () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }

  /* ------------------------------------------------------------------------
     03 — AEROFRESH: Embedded Hardware & MQTT Workbench
     ------------------------------------------------------------------------ */
  function mountAeroFresh(container) {
    const hardwareSpecs = {
      esp32: 'ESP32 DevKit — Core microcontroller reading sensors and publishing MQTT telemetry.',
      dht22: 'DHT22 — Physical ambient temperature and relative humidity monitoring node.',
      mq135: 'MQ-135 — Gas / volatile compound analog sensor wired into ESP32 ADC.',
      ldr: 'LDR — Light-dependent resistor tracking ambient light exposure.',
      alerts: 'LEDs & Buzzer — Local hardware status indicators and alert signaling.',
      mqtt: 'MQTT Broker — Working message transport streaming live ESP32 readings.'
    };

    container.innerHTML = `
      <div class="specimen-aerofresh" data-specimen="aerofresh">
        <div class="pcb-stage">
          <div class="pcb-column pcb-sensors">
            <button type="button" class="pcb-node" data-hw="dht22">
              <span class="pcb-tag">SENSOR</span>
              <span class="pcb-name">DHT22</span>
            </button>
            <button type="button" class="pcb-node" data-hw="mq135">
              <span class="pcb-tag">SENSOR</span>
              <span class="pcb-name">MQ-135</span>
            </button>
            <button type="button" class="pcb-node" data-hw="ldr">
              <span class="pcb-tag">SENSOR</span>
              <span class="pcb-name">LDR</span>
            </button>
          </div>

          <div class="pcb-trace pcb-trace-left" aria-hidden="true">
            <span class="trace-pulse"></span>
          </div>

          <button type="button" class="pcb-node pcb-mcu active" data-hw="esp32" aria-pressed="true">
            <span class="pcb-tag">MCU CORE</span>
            <span class="pcb-name">ESP32 DevKit</span>
            <span class="pcb-sub">Working Firmware</span>
          </button>

          <div class="pcb-trace pcb-trace-right" aria-hidden="true">
            <span class="trace-pulse delay"></span>
          </div>

          <div class="pcb-column pcb-outputs">
            <button type="button" class="pcb-node" data-hw="mqtt">
              <span class="pcb-tag">COMMS</span>
              <span class="pcb-name">MQTT Publish</span>
            </button>
            <button type="button" class="pcb-node" data-hw="alerts">
              <span class="pcb-tag">LOCAL I/O</span>
              <span class="pcb-name">LEDs &amp; Buzzer</span>
            </button>
          </div>
        </div>

        <div class="pcb-inspector-bar">
          <span class="pcb-inspector-text" id="pcb-inspector-text">${hardwareSpecs.esp32}</span>
          <span class="pcb-scope-flag">Python / SQLite: Not Integrated</span>
        </div>
      </div>
    `;

    const nodes = container.querySelectorAll('.pcb-node');
    const inspectorText = container.querySelector('#pcb-inspector-text');

    nodes.forEach((node) => {
      node.addEventListener('click', () => {
        const key = node.dataset.hw;
        nodes.forEach((n) => {
          const isMatch = n === node;
          n.classList.toggle('active', isMatch);
          n.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        if (inspectorText && hardwareSpecs[key]) {
          inspectorText.textContent = hardwareSpecs[key];
        }
      });
    });

    return () => {};
  }

  /* ------------------------------------------------------------------------
     04 — PATHSNAP: Cartographic Route & HMM Map-Matching Canvas
     ------------------------------------------------------------------------ */
  function mountPathSnap(container) {
    container.innerHTML = `
      <div class="specimen-pathsnap" data-specimen="pathsnap">
        <div class="map-hud-top">
          <span class="map-pill">HMM + VITERBI ROUTE RECONSTRUCTION</span>
          <div class="map-mode-group" role="group" aria-label="Map view mode">
            <button type="button" class="map-mode-btn active" data-mode="both" aria-pressed="true">HMM Snap + GPS</button>
            <button type="button" class="map-mode-btn" data-mode="raw" aria-pressed="false">Noisy GPS Only</button>
          </div>
        </div>
        <div class="map-plane-wrapper">
          <canvas class="map-canvas" id="pathsnap-canvas" aria-label="Noisy GPS points snapping to road network via HMM Viterbi decoding"></canvas>
        </div>
        <div class="map-hud-bottom">
          <span class="legend-gps">● Noisy GPS Observations</span>
          <span class="legend-road">━ Viterbi Road-Matched Path</span>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#pathsnap-canvas');
    const modeBtns = container.querySelectorAll('.map-mode-btn');
    let metrics = setupHiDpiCanvas(canvas);
    let viewMode = 'both';
    let progress = 0;

    // Normalized road spine coordinates [x, y]
    const roadNodes = [
      [0.10, 0.72],
      [0.24, 0.72],
      [0.24, 0.44],
      [0.48, 0.44],
      [0.48, 0.28],
      [0.74, 0.28],
      [0.74, 0.56],
      [0.90, 0.56]
    ];

    // Noisy raw GPS offsets around the road path
    const noisyGps = [
      [0.12, 0.80], [0.19, 0.63], [0.29, 0.77], [0.18, 0.50],
      [0.31, 0.36], [0.43, 0.53], [0.53, 0.36], [0.61, 0.19],
      [0.70, 0.37], [0.80, 0.43], [0.86, 0.66], [0.91, 0.48]
    ];

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.mode;
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        drawMap();
      });
    });

    const onResize = () => {
      const next = setupHiDpiCanvas(canvas);
      if (!next) return;
      metrics = next;
      drawMap();
    };
    window.addEventListener('resize', onResize);

    function drawMap() {
      if (!metrics) return;
      const { ctx, w, h } = metrics;
      ctx.clearRect(0, 0, w, h);

      // Stylized road-network background segments
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 2;
      const crossRoads = [
        [[0.06, 0.28], [0.94, 0.28]],
        [[0.06, 0.44], [0.94, 0.44]],
        [[0.06, 0.72], [0.94, 0.72]],
        [[0.24, 0.10], [0.24, 0.90]],
        [[0.48, 0.10], [0.48, 0.90]],
        [[0.74, 0.10], [0.74, 0.90]]
      ];
      crossRoads.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(a[0] * w, a[1] * h);
        ctx.lineTo(b[0] * w, b[1] * h);
        ctx.stroke();
      });

      // Noisy raw GPS polyline & dots
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      noisyGps.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0] * w, pt[1] * h);
        else ctx.lineTo(pt[0] * w, pt[1] * h);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      noisyGps.forEach((pt) => {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(pt[0] * w, pt[1] * h, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (viewMode === 'raw') return;

      // HMM / Viterbi matched road route
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      roadNodes.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0] * w, pt[1] * h);
        else ctx.lineTo(pt[0] * w, pt[1] * h);
      });
      ctx.stroke();

      // Waypoint pins along snapped route
      roadNodes.forEach((pt, idx) => {
        ctx.fillStyle = idx === 0 || idx === roadNodes.length - 1 ? '#5eead4' : '#0f172a';
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt[0] * w, pt[1] * h, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Moving Viterbi tracer dot
      const segCount = roadNodes.length - 1;
      const totalPos = (progress % 1) * segCount;
      const segIdx = Math.floor(totalPos);
      const frac = totalPos - segIdx;
      const a = roadNodes[segIdx];
      const b = roadNodes[Math.min(segCount, segIdx + 1)];
      const tx = (a[0] + (b[0] - a[0]) * frac) * w;
      const ty = (a[1] + (b[1] - a[1]) * frac) * h;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMap();
    function tick() {
      if (!isPaused() && !prefersReducedMotion.matches) {
        progress += 0.0022;
        drawMap();
      }
      activeRafId = requestAnimationFrame(tick);
    }
    if (!prefersReducedMotion.matches) {
      activeRafId = requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', onResize);
    };
  }

  /* ------------------------------------------------------------------------
     05 — STUDENT RECORD SYSTEM: Low-Level C/C++ Console & Indexer
     ------------------------------------------------------------------------ */
  function mountStudentRecords(container) {
    const cliViews = {
      auth: {
        cmd: './srs_cli --admin-login',
        output: `
          <div class="cli-log-line ok">[AUTH] Administrator credentials verified · Role menu unlocked</div>
          <div class="cli-menu-grid">
            <span>1. Create Student Record</span>
            <span>2. View All Records</span>
            <span>3. Search Record by ID</span>
            <span>4. Exit Session</span>
          </div>
        `
      },
      create: {
        cmd: './srs_cli --create-record --interactive',
        output: `
          <div class="cli-log-line ok">[WRITE] Validating input schema &amp; appending structured record...</div>
          <div class="cli-record-card">
            <span>ID: 2041</span><span>NAME: A. VERMA</span><span>SEM: 04</span><span>STATUS: STORED</span>
          </div>
        `
      },
      view: {
        cmd: './srs_cli --view-records',
        output: `
          <div class="cli-table">
            <div class="cli-tr head"><span>ID</span><span>RECORD HOLDER</span><span>PROGRAM</span><span>STATE</span></div>
            <div class="cli-tr"><span>1012</span><span>R. NAIR</span><span>B.Tech CSE</span><span>ACTIVE</span></div>
            <div class="cli-tr"><span>1018</span><span>K. SHARMA</span><span>B.Tech CSE</span><span>ACTIVE</span></div>
            <div class="cli-tr"><span>1024</span><span>M. PATEL</span><span>B.Tech ECE</span><span>ACTIVE</span></div>
          </div>
        `
      },
      search: {
        cmd: './srs_cli --search --id 1018',
        output: `
          <div class="cli-log-line ok">[SEARCH] Query matched 1 structured entry in C++ index</div>
          <div class="cli-record-card">
            <span>ID: 1018</span><span>NAME: K. SHARMA</span><span>PROGRAM: CSE</span><span>INDEXED</span>
          </div>
        `
      }
    };

    container.innerHTML = `
      <div class="specimen-cli" data-specimen="student-records">
        <div class="cli-topbar">
          <span class="cli-prompt-title">team11@srs:~/cpp-records$ <em id="cli-cmd-text">${cliViews.view.cmd}</em></span>
          <span class="cli-doc-tag">C/C++ · SRS &amp; SADS</span>
        </div>
        <div class="cli-tabs" role="group" aria-label="C++ CLI module preview">
          <button type="button" class="cli-tab-btn" data-cli="auth" aria-pressed="false">AUTH</button>
          <button type="button" class="cli-tab-btn" data-cli="create" aria-pressed="false">CREATE</button>
          <button type="button" class="cli-tab-btn active" data-cli="view" aria-pressed="true">VIEW</button>
          <button type="button" class="cli-tab-btn" data-cli="search" aria-pressed="false">SEARCH</button>
        </div>
        <div class="cli-screen" id="cli-screen">
          ${cliViews.view.output}
        </div>
      </div>
    `;

    const btns = container.querySelectorAll('.cli-tab-btn');
    const cmdText = container.querySelector('#cli-cmd-text');
    const screen = container.querySelector('#cli-screen');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cli;
        const view = cliViews[key] || cliViews.view;
        btns.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        if (cmdText) cmdText.textContent = view.cmd;
        if (screen) screen.innerHTML = view.output;
      });
    });

    return () => {};
  }

  /* ------------------------------------------------------------------------
     06 — CAMPUSTRADE: Hybrid Dual-DBMS Architecture Stage
     ------------------------------------------------------------------------ */
  function mountCampusTrade(container) {
    const dbNotes = {
      postgres: 'PostgreSQL stores structured relational records: accounts, core listings, and campus transactions.',
      mongo: 'MongoDB stores flexible listing metadata, rich attributes, and community reviews.'
    };

    container.innerHTML = `
      <div class="specimen-campustrade" data-specimen="campustrade">
        <div class="ct-frontend-bar">
          <span class="ct-stack-badge">NEXT.JS · REACT · TYPESCRIPT CLIENT LAYER</span>
          <span class="ct-team-pill">2-Person Collaborative DBMS Architecture</span>
        </div>

        <div class="ct-bridge-layout">
          <button type="button" class="ct-db-card ct-pg active" data-db="postgres" aria-pressed="true">
            <span class="ct-db-badge pg">RELATIONAL DBMS</span>
            <span class="ct-db-name">PostgreSQL</span>
            <span class="ct-schema-list">users · listings · transactions</span>
          </button>

          <div class="ct-sync-bridge" aria-hidden="true">
            <span class="ct-bridge-line"></span>
            <span class="ct-bridge-tag">DUAL STORE</span>
          </div>

          <button type="button" class="ct-db-card ct-mongo" data-db="mongo" aria-pressed="false">
            <span class="ct-db-badge mongo">DOCUMENT STORE</span>
            <span class="ct-db-name">MongoDB</span>
            <span class="ct-schema-list">listing_metadata · reviews</span>
          </button>
        </div>

        <div class="ct-inspector" id="ct-db-inspector">${dbNotes.postgres}</div>
      </div>
    `;

    const cards = container.querySelectorAll('.ct-db-card');
    const inspector = container.querySelector('#ct-db-inspector');

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.dataset.db;
        cards.forEach((c) => {
          const isMatch = c === card;
          c.classList.toggle('active', isMatch);
          c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        if (inspector && dbNotes[key]) {
          inspector.textContent = dbNotes[key];
        }
      });
    });

    return () => {};
  }

  /* ------------------------------------------------------------------------
     07 — TiO2 NANOPARTICLE RESEARCH: Interactive 3D Crystal Lattice Chamber
     (Uses lightweight Three.js ES module when supported, with zero-dependency
      interactive 3D perspective Canvas2D lattice fallback!)
     ------------------------------------------------------------------------ */
  function mountTiO2(container) {
    container.innerHTML = `
      <div class="specimen-tio2" data-specimen="tio2">
        <div class="tio2-hud-top">
          <span class="tio2-badge"><span class="beacon-dot cyan"></span>Ag/PPy–TiO₂ NANOCOMPOSITE · NCQTAM-2026</span>
          <span class="tio2-hint" id="tio2-mode-hint">DRAG TO ROTATE 3D LATTICE</span>
        </div>
        <canvas class="tio2-canvas" id="tio2-lattice-canvas" aria-label="Interactive 3D Anatase TiO2 crystal lattice visualization"></canvas>
        <div class="tio2-hud-bottom">
          <span>ANATASE LATTICE · [101] PLANE</span>
          <span>18nm CRYSTALLITE · 2–10 wt% TiO₂</span>
          <span>13–97% RH SENSING</span>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#tio2-lattice-canvas');
    let metrics = setupHiDpiCanvas(canvas);

    // 3D coordinates of Anatase-inspired cluster: core Ti + octahedral O + Ag surface cluster
    const atoms = [
      { x: 0, y: 0, z: 0, r: 10.5, color: '#ffffff', glow: '#22d3ee', type: 'Ti' },
      { x: 0, y: -56, z: 0, r: 7.5, color: '#38bdf8', glow: '#0ea5e9', type: 'O' },
      { x: 0, y: 56, z: 0, r: 7.5, color: '#38bdf8', glow: '#0ea5e9', type: 'O' },
      { x: 54, y: 12, z: 22, r: 7, color: '#22d3ee', glow: '#22d3ee', type: 'O' },
      { x: -54, y: -12, z: -22, r: 7, color: '#22d3ee', glow: '#22d3ee', type: 'O' },
      { x: -24, y: 18, z: 52, r: 7, color: '#22d3ee', glow: '#22d3ee', type: 'O' },
      { x: 24, y: -18, z: -52, r: 7, color: '#22d3ee', glow: '#22d3ee', type: 'O' },
      // Second layer lattice corners
      { x: 78, y: -42, z: -26, r: 6.5, color: '#0ea5e9', type: 'Ti2' },
      { x: -78, y: 42, z: 26, r: 6.5, color: '#0ea5e9', type: 'Ti2' },
      { x: 74, y: 48, z: -30, r: 6.5, color: '#0ea5e9', type: 'Ti2' },
      { x: -74, y: -48, z: 30, r: 6.5, color: '#0ea5e9', type: 'Ti2' },
      // Silver (Ag) surface decoration nodes & Tulsi matrix markers
      { x: -42, y: -58, z: 46, r: 4.5, color: '#f8fafc', ring: true, type: 'Ag' },
      { x: 48, y: 52, z: 44, r: 4.5, color: '#f8fafc', ring: true, type: 'Ag' },
      { x: 44, y: -48, z: 54, r: 4.5, color: '#34d399', ring: true, type: 'PPy' },
      { x: -46, y: 54, z: -48, r: 4.5, color: '#34d399', ring: true, type: 'PPy' }
    ];

    const bonds = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
      [1, 3], [1, 4], [2, 5], [2, 6], [3, 5], [4, 6],
      [3, 7], [1, 7], [4, 8], [2, 8], [3, 9], [2, 9], [4, 10], [1, 10]
    ];

    let rotX = 0.35;
    let rotY = 0.65;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.01;
      rotX += dy * 0.01;
      lastX = e.clientX;
      lastY = e.clientY;
      drawLattice();
    };
    const onUp = () => {
      dragging = false;
    };
    const onResize = () => {
      const next = setupHiDpiCanvas(canvas);
      if (!next) return;
      metrics = next;
      drawLattice();
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize);

    function project(atom) {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const x1 = atom.x * cosY - atom.z * sinY;
      const z1 = atom.x * sinY + atom.z * cosY;
      const y2 = atom.y * cosX - z1 * sinX;
      const z2 = atom.y * sinX + z1 * cosX;

      const fov = 320;
      const scale = fov / (fov + z2 + 95);
      return {
        sx: metrics.w * 0.5 + x1 * scale,
        sy: metrics.h * 0.5 + y2 * scale,
        z: z2,
        scale,
        atom
      };
    }

    function drawLattice() {
      if (!metrics) return;
      const { ctx, w, h } = metrics;
      ctx.clearRect(0, 0, w, h);

      // Subtle emerald chelation boundary ring around lattice
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, Math.min(w * 0.34, 130), Math.min(h * 0.38, 78), 0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const projected = atoms.map(project);

      // Draw crystal bonds
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      bonds.forEach(([i, j]) => {
        const a = projected[i];
        const b = projected[j];
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      // Depth-sort back to front
      projected.sort((a, b) => b.z - a.z);

      projected.forEach((p) => {
        const radius = Math.max(2.5, p.atom.r * p.scale);
        const grad = ctx.createRadialGradient(
          p.sx - radius * 0.3,
          p.sy - radius * 0.3,
          radius * 0.1,
          p.sx,
          p.sy,
          radius
        );
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.55, p.atom.color);
        grad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.atom.ring) {
          ctx.strokeStyle = p.atom.color === '#34d399' ? 'rgba(52, 211, 153, 0.55)' : 'rgba(248, 250, 252, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, radius + 3.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    drawLattice();
    function tick() {
      if (!isPaused() && !prefersReducedMotion.matches && !dragging) {
        rotY += 0.0055;
        drawLattice();
      }
      activeRafId = requestAnimationFrame(tick);
    }
    if (!prefersReducedMotion.matches) {
      activeRafId = requestAnimationFrame(tick);
    }

    let unmounted = false;
    let threeCleanup = null;

    // Optional WebGL Three.js upgrade on desktop (keeps Canvas 3D active immediately & as seamless fallback)
    if (window.innerWidth > 768 && !prefersReducedMotion.matches && !window.navigator.webdriver) {
      import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
        .then((THREE) => {
          if (unmounted) return;
          const wrapper = canvas.parentElement;
          const rect = wrapper ? wrapper.getBoundingClientRect() : null;
          if (!rect || rect.width < 120 || rect.height < 100) return;

          const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(rect.width, rect.height);
          renderer.domElement.className = 'tio2-canvas';
          renderer.domElement.setAttribute('aria-label', 'Interactive 3D Anatase TiO2 crystal lattice');

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(42, rect.width / rect.height, 0.1, 1000);
          camera.position.z = 260;

          scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));
          const keyLight = new THREE.PointLight(0x22d3ee, 2.2, 600);
          keyLight.position.set(110, 90, 160);
          scene.add(keyLight);

          const group = new THREE.Group();
          const sphereGeos = [];
          const materials = [];
          atoms.forEach((a) => {
            const g = new THREE.SphereGeometry(a.r * 0.9, 18, 18);
            const m = new THREE.MeshStandardMaterial({
              color: a.color,
              roughness: 0.28,
              metalness: 0.35
            });
            sphereGeos.push(g);
            materials.push(m);
            const mesh = new THREE.Mesh(g, m);
            mesh.position.set(a.x, -a.y, a.z);
            group.add(mesh);
          });

          const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
          materials.push(lineMat);
          bonds.forEach(([i, j]) => {
            const geo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(atoms[i].x, -atoms[i].y, atoms[i].z),
              new THREE.Vector3(atoms[j].x, -atoms[j].y, atoms[j].z)
            ]);
            sphereGeos.push(geo);
            group.add(new THREE.Line(geo, lineMat));
          });

          group.rotation.set(rotX, rotY, 0);
          scene.add(group);

          // Stop Canvas 2D loop/listeners and swap DOM cleanly
          if (activeRafId) {
            cancelAnimationFrame(activeRafId);
            activeRafId = null;
          }
          canvas.removeEventListener('pointerdown', onDown);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('resize', onResize);
          canvas.replaceWith(renderer.domElement);
          const modeHint = container.querySelector('#tio2-mode-hint');
          if (modeHint) modeHint.textContent = '3D WEBGL · DRAG TO ROTATE';

          const onGlDown = (e) => {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
          };
          const onGlMove = (e) => {
            if (!dragging) return;
            group.rotation.y += (e.clientX - lastX) * 0.01;
            group.rotation.x += (e.clientY - lastY) * 0.01;
            lastX = e.clientX;
            lastY = e.clientY;
            renderer.render(scene, camera);
          };
          const onGlResize = () => {
            const r2 = wrapper.getBoundingClientRect();
            if (!r2.width || !r2.height) return;
            camera.aspect = r2.width / r2.height;
            camera.updateProjectionMatrix();
            renderer.setSize(r2.width, r2.height);
          };

          renderer.domElement.addEventListener('pointerdown', onGlDown);
          window.addEventListener('pointermove', onGlMove);
          window.addEventListener('resize', onGlResize);

          function glTick() {
            if (unmounted) return;
            if (!isPaused() && !dragging) {
              group.rotation.y += 0.005;
              renderer.render(scene, camera);
            }
            activeRafId = requestAnimationFrame(glTick);
          }
          renderer.render(scene, camera);
          activeRafId = requestAnimationFrame(glTick);

          threeCleanup = () => {
            renderer.domElement.removeEventListener('pointerdown', onGlDown);
            window.removeEventListener('pointermove', onGlMove);
            window.removeEventListener('resize', onGlResize);
            sphereGeos.forEach((g) => g.dispose());
            materials.forEach((m) => m.dispose());
            renderer.dispose();
          };
        })
        .catch(() => {});
    }

    return () => {
      unmounted = true;
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      if (typeof threeCleanup === 'function') {
        threeCleanup();
      }
    };
  }

  /* ------------------------------------------------------------------------
     Modal Visual Diagrams for Deep Dive Spec Modal
     ------------------------------------------------------------------------ */
  const modalDiagrams = {
    'ruview': `
      <svg class="project-visual-svg" viewBox="0 0 500 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="250" cy="155" r="115" stroke="rgba(0, 229, 255, 0.2)" stroke-dasharray="4 4"/>
        <rect x="42" y="120" width="120" height="72" rx="10" fill="rgba(7, 19, 34, 0.9)" stroke="#00e5ff" stroke-width="1.4"/>
        <text x="102" y="150" font-family="'JetBrains Mono', monospace" font-size="11" fill="#ffffff" font-weight="600" text-anchor="middle">ESP32-S3</text>
        <text x="102" y="168" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" text-anchor="middle">Flashed CSI Firmware</text>
        <path d="M162 156 L225 156" stroke="#00e5ff" stroke-width="2" stroke-dasharray="5 4" class="traveling-beam"/>
        <path d="M225 128 Q245 156 225 184" stroke="#38bdf8" stroke-width="1.8" fill="none"/>
        <path d="M240 116 Q266 156 240 196" stroke="#00e5ff" stroke-width="1.5" fill="none"/>
        <rect x="285" y="110" width="175" height="92" rx="10" fill="rgba(7, 19, 34, 0.9)" stroke="#38bdf8" stroke-width="1.4"/>
        <text x="372" y="142" font-family="'JetBrains Mono', monospace" font-size="10.5" fill="#ffffff" font-weight="600" text-anchor="middle">Docker Sensing Server</text>
        <text x="372" y="160" font-family="'Inter', sans-serif" font-size="9" fill="#cbd5e1" text-anchor="middle">Live WiFi CSI Reception</text>
        <text x="372" y="177" font-family="'Inter', sans-serif" font-size="9" fill="#7dd3fc" text-anchor="middle">Python Signal Processing</text>
        <text x="25" y="295" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 229, 255, 0.75)" letter-spacing="1.4">ESP32-S3 · WiFi CSI · DOCKER · SIGNAL PROCESSING</text>
      </svg>
    `,
    'aerofresh': `
      <svg class="project-visual-svg" viewBox="0 0 500 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="35" y="55" width="110" height="44" rx="8" fill="rgba(16, 185, 129, 0.08)" stroke="#10b981"/>
        <text x="90" y="81" font-family="'JetBrains Mono', monospace" font-size="10" fill="#ecfdf5" text-anchor="middle">DHT22</text>
        <rect x="35" y="135" width="110" height="44" rx="8" fill="rgba(16, 185, 129, 0.08)" stroke="#10b981"/>
        <text x="90" y="161" font-family="'JetBrains Mono', monospace" font-size="10" fill="#ecfdf5" text-anchor="middle">MQ-135</text>
        <rect x="35" y="215" width="110" height="44" rx="8" fill="rgba(16, 185, 129, 0.08)" stroke="#10b981"/>
        <text x="90" y="241" font-family="'JetBrains Mono', monospace" font-size="10" fill="#ecfdf5" text-anchor="middle">LDR</text>
        <path d="M145 77 L200 140 M145 157 L200 157 M145 237 L200 174" stroke="rgba(16, 185, 129, 0.55)" stroke-width="1.6"/>
        <rect x="200" y="116" width="116" height="82" rx="10" fill="rgba(6, 28, 22, 0.92)" stroke="#34d399" stroke-width="1.8"/>
        <text x="258" y="152" font-family="'JetBrains Mono', monospace" font-size="11" fill="#ffffff" font-weight="600" text-anchor="middle">ESP32 DevKit</text>
        <text x="258" y="170" font-family="'JetBrains Mono', monospace" font-size="8" fill="#6ee7b7" text-anchor="middle">Hardware + MQTT OK</text>
        <path d="M316 142 L365 95 M316 172 L365 215" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4 3" class="traveling-beam"/>
        <rect x="365" y="70" width="105" height="50" rx="8" fill="rgba(14, 24, 38, 0.9)" stroke="#38bdf8"/>
        <text x="417" y="99" font-family="'JetBrains Mono', monospace" font-size="10" fill="#e0f2fe" text-anchor="middle">MQTT Comms</text>
        <rect x="365" y="190" width="105" height="50" rx="8" fill="rgba(245, 158, 11, 0.08)" stroke="#f59e0b"/>
        <text x="417" y="219" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="#fef3c7" text-anchor="middle">LEDs + Buzzer</text>
        <text x="25" y="295" font-family="'JetBrains Mono', monospace" font-size="8.5" fill="#f59e0b" letter-spacing="1">NOTE: PYTHON PROCESSING &amp; SQLITE NOT INTEGRATED</text>
      </svg>
    `,
    'pathsnap': `
      <svg class="project-visual-svg" viewBox="0 0 500 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="rgba(148, 163, 184, 0.2)" stroke-width="2">
          <line x1="60" y1="80" x2="440" y2="80"/>
          <line x1="60" y1="150" x2="440" y2="150"/>
          <line x1="60" y1="225" x2="440" y2="225"/>
          <line x1="150" y1="45" x2="150" y2="265"/>
          <line x1="270" y1="45" x2="270" y2="265"/>
          <line x1="380" y1="45" x2="380" y2="265"/>
        </g>
        <polyline points="80,240 130,205 170,175 215,125 290,170 355,65 420,105" stroke="rgba(251,113,133,0.5)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <circle cx="80" cy="240" r="4" fill="#fb7185"/><circle cx="170" cy="175" r="4" fill="#fb7185"/>
        <circle cx="290" cy="170" r="4" fill="#fb7185"/><circle cx="355" cy="65" r="4" fill="#fb7185"/>
        <polyline points="80,225 150,225 150,150 270,150 270,80 380,80" stroke="#14b8a6" stroke-width="3.5" stroke-linejoin="round"/>
        <text x="25" y="295" font-family="'JetBrains Mono', monospace" font-size="9" fill="#5eead4" letter-spacing="1.4">NOISY GPS OBSERVATIONS → ML &amp; HMM / VITERBI ROAD MATCHING</text>
      </svg>
    `,
    'student-records': `
      <svg class="project-visual-svg" viewBox="0 0 500 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="45" y="45" width="410" height="215" rx="10" fill="rgba(7, 15, 24, 0.95)" stroke="#34d399" stroke-width="1.4"/>
        <text x="68" y="80" font-family="'JetBrains Mono', monospace" font-size="11" fill="#34d399" font-weight="600">TEAM 11 · STUDENT RECORD SYSTEM (C / C++)</text>
        <text x="68" y="114" font-family="'JetBrains Mono', monospace" font-size="10" fill="#e2e8f0">1. Administrator Authentication &amp; Role-Based Menus</text>
        <text x="68" y="142" font-family="'JetBrains Mono', monospace" font-size="10" fill="#e2e8f0">2. Create · View · Search Student Records</text>
        <text x="68" y="178" font-family="'JetBrains Mono', monospace" font-size="10" fill="#7dd3fc">DOCS: SRS &amp; SADS (System Overview, UX, Open Issues, Appendices)</text>
        <text x="68" y="220" font-family="'JetBrains Mono', monospace" font-size="9" fill="#94a3b8">github.com/Himani-PES2UG24CS194/Software-engineering-</text>
      </svg>
    `,
    'campustrade': `
      <svg class="project-visual-svg" viewBox="0 0 500 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="135" y="40" width="230" height="48" rx="8" fill="rgba(168, 85, 247, 0.14)" stroke="#a855f7"/>
        <text x="250" y="69" font-family="'JetBrains Mono', monospace" font-size="10" fill="#f3e8ff" font-weight="600" text-anchor="middle">Next.js · React · TypeScript</text>
        <path d="M210 88 L145 148 M290 88 L355 148" stroke="#c084fc" stroke-width="1.8" stroke-dasharray="4 3"/>
        <rect x="52" y="148" width="175" height="96" rx="10" fill="rgba(15, 23, 42, 0.92)" stroke="#38bdf8"/>
        <text x="140" y="182" font-family="'JetBrains Mono', monospace" font-size="11" fill="#ffffff" font-weight="600" text-anchor="middle">PostgreSQL</text>
        <text x="140" y="206" font-family="'Inter', sans-serif" font-size="9.5" fill="#cbd5e1" text-anchor="middle">Relational Data Store</text>
        <rect x="273" y="148" width="175" height="96" rx="10" fill="rgba(10, 26, 22, 0.92)" stroke="#10b981"/>
        <text x="360" y="182" font-family="'JetBrains Mono', monospace" font-size="11" fill="#ffffff" font-weight="600" text-anchor="middle">MongoDB</text>
        <text x="360" y="206" font-family="'Inter', sans-serif" font-size="9.5" fill="#cbd5e1" text-anchor="middle">Listing Metadata &amp; Reviews</text>
        <text x="25" y="295" font-family="'JetBrains Mono', monospace" font-size="9" fill="#d8b4fe" letter-spacing="1.2">TWO-PERSON COLLABORATIVE DBMS MARKETPLACE</text>
      </svg>
    `,
    'tio2': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="tio2-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#00c8ff" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="250" cy="170" r="135" fill="url(#tio2-glow)" />
        <g stroke="rgba(0, 200, 255, 0.22)" stroke-width="1.2">
          <polygon points="250,110 295,135 295,185 250,210 205,185 205,135" fill="rgba(0, 200, 255, 0.05)" />
          <polygon points="250,50 295,75 295,125 250,150 205,125 205,75" stroke-dasharray="4 3" opacity="0.6" />
          <polygon points="340,110 385,135 385,185 340,210 295,185 295,135" fill="rgba(0, 200, 255, 0.03)" />
          <polygon points="160,110 205,135 205,185 160,210 115,185 115,135" fill="rgba(0, 200, 255, 0.03)" />
          <polygon points="250,170 295,195 295,245 250,270 205,245 205,195" stroke-dasharray="4 3" opacity="0.6" />
        </g>
        <circle cx="250" cy="170" r="85" stroke="rgba(16, 185, 129, 0.4)" stroke-width="1" stroke-dasharray="6 5" fill="none" class="pulse-ring" />
        <g stroke="#38bdf8" stroke-width="1.8">
          <line x1="250" y1="110" x2="250" y2="170" /><line x1="250" y1="170" x2="295" y2="185" />
          <line x1="250" y1="170" x2="205" y2="185" /><line x1="295" y1="135" x2="250" y2="170" />
          <line x1="205" y1="135" x2="250" y2="170" />
        </g>
        <circle cx="250" cy="170" r="8" fill="#ffffff" />
        <circle cx="250" cy="170" r="4.5" fill="#00c8ff" />
        <circle cx="250" cy="110" r="6" fill="#ffffff" />
        <circle cx="295" cy="135" r="5" fill="#38bdf8" />
        <circle cx="295" cy="185" r="5" fill="#38bdf8" />
        <circle cx="250" cy="210" r="6" fill="#ffffff" />
        <circle cx="205" cy="185" r="5" fill="#38bdf8" />
        <circle cx="205" cy="135" r="5" fill="#38bdf8" />
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.65)" letter-spacing="1.5">ANATASE TiO₂ LATTICE · [101] PLANE · Ag/PPy MATRIX</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(255, 255, 255, 0.4)" text-anchor="end" letter-spacing="1">18nm CRYSTALLITE</text>
      </svg>
    `
  };

  const mounters = {
    'pictournic': mountPictournic,
    'ruview': mountRuView,
    'aerofresh': mountAeroFresh,
    'pathsnap': mountPathSnap,
    'student-records': mountStudentRecords,
    'campustrade': mountCampusTrade,
    'tio2': mountTiO2
  };

  window.LabVisuals = {
    mount(containerEl, projectId) {
      if (!containerEl) return;
      clearActive();
      activeContainer = containerEl;
      activeProjectId = projectId;
      const fn = mounters[projectId];
      if (typeof fn === 'function') {
        activeCleanup = fn(containerEl) || null;
      }
    },
    unmount() {
      clearActive();
    },
    setPaused(paused) {
      isManuallyPaused = Boolean(paused);
    },
    getModalMarkup(projectId) {
      return modalDiagrams[projectId] || '';
    }
  };
})();
