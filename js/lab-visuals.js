/* ==========================================================================
   HIMANI PRABHU PORTFOLIO — SPATIAL 3D EXHIBITION ENGINE (ACT 03: WORK)
   Design Iteration 2 (Stage 1): Real Three.js 3D Environments for Pictournic & RuView
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SCRIPT_DIR =
    document.currentScript && document.currentScript.src
      ? new URL('.', document.currentScript.src).href
      : new URL('./js/', window.location.href).href;
  const LOCAL_THREE_URL = new URL('./vendor/three.module.min.js', SCRIPT_DIR).href;

  let threeModulePromise = null;
  let activeUnmount = null;

  function loadThreeOnce() {
    if (!threeModulePromise) {
      threeModulePromise = import(LOCAL_THREE_URL).catch(() => null);
    }
    return threeModulePromise;
  }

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

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.04 }
          )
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

  function disposeThreeScene(scene, renderer) {
    if (scene) {
      scene.traverse((obj) => {
        if (obj.geometry && typeof obj.geometry.dispose === 'function') {
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
        mats.forEach((mat) => {
          if (!mat) return;
          ['map', 'bumpMap', 'roughnessMap', 'emissiveMap', 'alphaMap'].forEach((prop) => {
            if (mat[prop] && typeof mat[prop].dispose === 'function') {
              mat[prop].dispose();
            }
          });
          if (typeof mat.dispose === 'function') mat.dispose();
        });
      });
    }
    if (renderer && typeof renderer.dispose === 'function') {
      renderer.dispose();
    }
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
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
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
     01 — PICTOURNIC: Interactive Three.js 3D Globe, Destination Markers & Zoom
     ======================================================================== */
  function buildEarthTextures(THREE) {
    const W = 1024;
    const H = 512;

    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = W;
    diffCanvas.height = H;
    const dCtx = diffCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = W;
    bumpCanvas.height = H;
    const bCtx = bumpCanvas.getContext('2d');

    // Deep twilight ocean gradient
    const oceanGrad = dCtx.createLinearGradient(0, 0, 0, H);
    oceanGrad.addColorStop(0, '#071427');
    oceanGrad.addColorStop(0.5, '#091b33');
    oceanGrad.addColorStop(1, '#061121');
    dCtx.fillStyle = oceanGrad;
    dCtx.fillRect(0, 0, W, H);

    bCtx.fillStyle = '#181818';
    bCtx.fillRect(0, 0, W, H);

    // Subtle equirectangular graticule lines
    dCtx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    dCtx.lineWidth = 1;
    for (let lon = -150; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * W;
      dCtx.beginPath();
      dCtx.moveTo(x, 0);
      dCtx.lineTo(x, H);
      dCtx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = ((90 - lat) / 180) * H;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.lineTo(W, y);
      dCtx.stroke();
    }

    const lonLatToPx = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

    const continents = [
      // North America
      [[-166, 65], [-136, 70], [-95, 72], [-56, 52], [-66, 44], [-81, 25], [-96, 19], [-86, 11], [-105, 20], [-118, 32], [-125, 49], [-152, 60]],
      // Greenland
      [[-52, 60], [-42, 82], [-20, 81], [-22, 70], [-44, 60]],
      // South America
      [[-79, 10], [-62, 11], [-35, -6], [-40, -23], [-54, -36], [-68, -54], [-75, -45], [-81, -5]],
      // Europe
      [[-10, 37], [-9, 43], [-4, 49], [6, 54], [12, 63], [28, 71], [44, 68], [52, 55], [40, 44], [24, 38], [10, 44], [2, 41]],
      // Africa
      [[-17, 15], [-6, 36], [12, 37], [33, 31], [43, 12], [51, 11], [40, -10], [34, -26], [20, -35], [13, -18], [9, 4], [-8, 5]],
      // Eurasia / Asia
      [[42, 43], [52, 56], [70, 72], [115, 73], [168, 66], [162, 54], [142, 52], [131, 41], [122, 31], [108, 16], [103, 2], [96, 16], [89, 22], [79, 8], [72, 19], [66, 25], [56, 24], [48, 30], [35, 36]],
      // Japan arc
      [[130, 32], [137, 36], [142, 43], [145, 44], [140, 35]],
      // Maritime Southeast Asia
      [[96, 5], [105, -6], [118, -8], [117, 5], [104, 1]],
      // Australia & NZ
      [[114, -22], [131, -12], [142, -11], [153, -27], [147, -38], [132, -33], [115, -34]],
      [[167, -46], [178, -37], [174, -41]]
    ];

    continents.forEach((poly) => {
      dCtx.beginPath();
      bCtx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const [x, y] = lonLatToPx(lon, lat);
        if (idx === 0) {
          dCtx.moveTo(x, y);
          bCtx.moveTo(x, y);
        } else {
          dCtx.lineTo(x, y);
          bCtx.lineTo(x, y);
        }
      });
      dCtx.closePath();
      bCtx.closePath();

      dCtx.fillStyle = '#153252';
      dCtx.fill();
      dCtx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
      dCtx.lineWidth = 2;
      dCtx.stroke();

      bCtx.fillStyle = '#808080';
      bCtx.fill();
    });

    // Subtle warm emphasis over India region
    const indiaPoly = [[69, 23], [73, 33], [79, 34], [89, 27], [88, 22], [80, 14], [77, 8], [73, 18]];
    dCtx.beginPath();
    indiaPoly.forEach(([lon, lat], idx) => {
      const [x, y] = lonLatToPx(lon, lat);
      if (idx === 0) dCtx.moveTo(x, y);
      else dCtx.lineTo(x, y);
    });
    dCtx.closePath();
    dCtx.fillStyle = '#204b73';
    dCtx.fill();
    dCtx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
    dCtx.lineWidth = 2.4;
    dCtx.stroke();

    const mapTex = new THREE.CanvasTexture(diffCanvas);
    mapTex.colorSpace = THREE.SRGBColorSpace;
    mapTex.anisotropy = 4;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    return { mapTex, bumpTex };
  }

  function mountPictournicVisual(container, project, session) {
    const destinations = [
      { id: 'india', label: 'India Hub', lat: 21.1, lon: 79.0, color: '#fb7185', note: 'Core India travel discovery & regional mapping.' },
      { id: 'rajasthan', label: 'Rajasthan', lat: 26.9, lon: 73.8, color: '#38bdf8', note: 'Heritage circuit recommendations & desert trails.' },
      { id: 'kerala', label: 'Kerala', lat: 10.2, lon: 76.5, color: '#22d3ee', note: 'Backwater stays & southern route exploration.' },
      { id: 'himalayas', label: 'Himalayas', lat: 32.2, lon: 77.2, color: '#38bdf8', note: 'Alpine getaway itineraries & inquiry routing.' },
      { id: 'tokyo', label: 'Tokyo', lat: 35.67, lon: 139.65, color: '#a78bfa', note: 'East Asia destination recommendations & visual cards.' },
      { id: 'london', label: 'London', lat: 51.5, lon: -0.12, color: '#a78bfa', note: 'European cultural guide exploration.' },
      { id: 'reykjavik', label: 'Reykjavik', lat: 64.14, lon: -21.94, color: '#38bdf8', note: 'Nordic ring-route inspiration & inquiry flow.' }
    ];

    container.innerHTML = `
      <div class="exhibit-world exhibit-pictournic" data-world="pictournic">
        <div class="exhibit-canvas-wrap" id="pictournic-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D Earth destination globe for Pictournic"></canvas>
        </div>

        <div class="pictournic-ui-layer">
          <!-- Quiet Destination Marker Chips & Zoom Bar (Bottom Left) -->
          <div class="pictournic-controls-cluster">
            <div class="pictournic-dest-bar" role="group" aria-label="Destination markers on globe">
              ${destinations
                .map(
                  (d, idx) => `
                  <button type="button" class="dest-chip-btn ${idx === 0 ? 'is-active' : ''}" data-dest-id="${d.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
                    ${escapeHtml(d.label)}
                  </button>
                `
                )
                .join('')}
            </div>

            <div class="globe-zoom-controls" role="group" aria-label="Globe camera zoom controls">
              <button type="button" class="globe-zoom-btn" id="globe-zoom-in" aria-label="Zoom in globe">+</button>
              <button type="button" class="globe-zoom-btn" id="globe-zoom-out" aria-label="Zoom out globe">−</button>
              <button type="button" class="globe-zoom-btn is-text" id="globe-zoom-reset" aria-label="Reset globe view">Reset</button>
              <span class="globe-drag-caption">Drag to orbit · Ctrl + Scroll to zoom</span>
            </div>
          </div>

          <!-- Integrated Bottom-Right Live Portal Plate -->
          <a href="${escapeHtml(project.liveUrl || 'https://pictournic.com')}" target="_blank" rel="noopener noreferrer" class="pictournic-portal-plate" id="pictournic-portal-plate">
            <div class="portal-plate-thumb">
              <img
                src="${escapeHtml(project.screenshot || 'assets/pictournic-preview.jpg')}"
                alt="Pictournic live travel portal interface"
                loading="lazy"
              >
            </div>
            <div class="portal-plate-meta">
              <div class="portal-plate-top">
                <span class="portal-live-dot" aria-hidden="true"></span>
                <span>pictournic.com</span>
                <span class="portal-ext-arrow">↗</span>
              </div>
              <strong id="pictournic-active-dest">India Hub</strong>
              <p id="pictournic-dest-note">${escapeHtml(destinations[0].note)}</p>
            </div>
          </a>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#pictournic-canvas-wrap');
    const destBtns = container.querySelectorAll('[data-dest-id]');
    const activeDestTitle = container.querySelector('#pictournic-active-dest');
    const activeDestNote = container.querySelector('#pictournic-dest-note');
    const zoomInBtn = container.querySelector('#globe-zoom-in');
    const zoomOutBtn = container.querySelector('#globe-zoom-out');
    const zoomResetBtn = container.querySelector('#globe-zoom-reset');

    const RADIUS = 1.56;

    // Exact match to Three.js SphereGeometry equirectangular UV mapping
    function sphereVec(latDeg, lonDeg, r) {
      const phi = ((lonDeg + 180) / 180) * Math.PI;
      const theta = ((90 - latDeg) / 180) * Math.PI;
      return {
        x: -r * Math.cos(phi) * Math.sin(theta),
        y: r * Math.cos(theta),
        z: r * Math.sin(phi) * Math.sin(theta)
      };
    }

    function targetRotationFor(latDeg, lonDeg) {
      const v = sphereVec(latDeg, lonDeg, 1);
      return {
        rotY: Math.atan2(-v.x, v.z),
        rotX: Math.max(-0.78, Math.min(0.78, Math.asin(Math.max(-0.9, Math.min(0.9, v.y))) * 0.72))
      };
    }

    const initialRot = targetRotationFor(destinations[0].lat, destinations[0].lon);
    const camState = {
      rotX: initialRot.rotX,
      rotY: initialRot.rotY,
      targetRotX: initialRot.rotX,
      targetRotY: initialRot.rotY,
      velX: 0,
      velY: 0,
      zoomDist: 5.15,
      targetZoomDist: 5.15,
      autoSpin: true,
      dragging: false,
      activeId: destinations[0].id
    };

    function focusDestination(destId) {
      const dest = destinations.find((d) => d.id === destId);
      if (!dest) return;
      camState.activeId = dest.id;
      camState.autoSpin = false;
      const trg = targetRotationFor(dest.lat, dest.lon);
      // Shortest angular path on Y
      let dy = (trg.rotY - camState.rotY) % (Math.PI * 2);
      if (dy > Math.PI) dy -= Math.PI * 2;
      if (dy < -Math.PI) dy += Math.PI * 2;
      camState.targetRotY = camState.rotY + dy;
      camState.targetRotX = trg.rotX;
      camState.velX = 0;
      camState.velY = 0;

      destBtns.forEach((b) => {
        const active = b.dataset.destId === dest.id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (activeDestTitle) activeDestTitle.textContent = dest.label;
      if (activeDestNote) activeDestNote.textContent = dest.note;
    }

    destBtns.forEach((btn) => {
      btn.addEventListener('click', () => focusDestination(btn.dataset.destId));
    });

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        camState.targetZoomDist = Math.max(3.35, camState.targetZoomDist - 0.55);
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        camState.targetZoomDist = Math.min(7.2, camState.targetZoomDist + 0.55);
      });
    }
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener('click', () => {
        camState.targetZoomDist = 5.15;
        focusDestination('india');
        camState.autoSpin = true;
      });
    }

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(260, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D Earth destination globe for Pictournic');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
        camera.position.set(0, 0.1, camState.zoomDist);

        // Lighting
        scene.add(new THREE.AmbientLight(0x8fa8c8, 0.95));
        const sun = new THREE.DirectionalLight(0xe0f2fe, 2.2);
        sun.position.set(5, 3.5, 5);
        scene.add(sun);
        const rim = new THREE.DirectionalLight(0xfb7185, 0.9);
        rim.position.set(-5, -2, -3);
        scene.add(rim);

        const worldPivot = new THREE.Group();
        worldPivot.position.set(w > 960 ? 0.52 : 0, w > 960 ? 0.06 : 0.14, 0);
        scene.add(worldPivot);

        const globeGroup = new THREE.Group();
        globeGroup.rotation.order = 'XYZ';
        globeGroup.rotation.set(camState.rotX, camState.rotY, 0);
        worldPivot.add(globeGroup);

        // Textured PBR Earth sphere
        const { mapTex, bumpTex } = buildEarthTextures(THREE);
        const earthMat = new THREE.MeshStandardMaterial({
          map: mapTex,
          bumpMap: bumpTex,
          bumpScale: 0.035,
          roughness: 0.62,
          metalness: 0.16
        });
        const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 64, 64), earthMat);
        globeGroup.add(earthMesh);

        // Atmospheric Fresnel Glow Shell
        const atmoMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          uniforms: { glowColor: { value: new THREE.Color(0x38bdf8) } },
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vNormal;
            uniform vec3 glowColor;
            void main() {
              float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
              gl_FragColor = vec4(glowColor, max(0.0, intensity) * 0.62);
            }
          `
        });
        globeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(RADIUS * 1.08, 48, 48), atmoMat));

        // Tilted orbital ring
        const orbitRing = new THREE.Mesh(
          new THREE.TorusGeometry(RADIUS * 1.28, 0.008, 12, 128),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24 })
        );
        orbitRing.rotation.x = Math.PI * 0.43;
        orbitRing.rotation.y = 0.22;
        worldPivot.add(orbitRing);

        // Sparse ambient dust points
        const starCount = 160;
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
          const r = 2.6 + Math.random() * 2.8;
          const th = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
          starPos[i * 3 + 1] = r * Math.cos(ph);
          starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        const stars = new THREE.Points(
          starGeo,
          new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.024, transparent: true, opacity: 0.55 })
        );
        worldPivot.add(stars);

        // Destination Marker Beacons & Elevated Route Arcs
        const markerMeshes = [];
        const arcPulses = [];
        const hubPos = sphereVec(destinations[0].lat, destinations[0].lon, RADIUS + 0.02);
        const hubV3 = new THREE.Vector3(hubPos.x, hubPos.y, hubPos.z);

        destinations.forEach((dest, idx) => {
          const pos = sphereVec(dest.lat, dest.lon, RADIUS + 0.025);
          const v3 = new THREE.Vector3(pos.x, pos.y, pos.z);
          const col = new THREE.Color(dest.color);

          // Stem + glowing beacon sphere
          const beaconGroup = new THREE.Group();
          beaconGroup.position.copy(v3);
          beaconGroup.lookAt(v3.clone().multiplyScalar(2));

          const head = new THREE.Mesh(
            new THREE.SphereGeometry(dest.id === 'india' ? 0.055 : 0.042, 16, 16),
            new THREE.MeshBasicMaterial({ color: col })
          );
          head.position.z = 0.035;
          head.userData = { destId: dest.id };
          beaconGroup.add(head);

          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.052, 0.075, 24),
            new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
          );
          halo.position.z = 0.015;
          halo.userData = { destId: dest.id };
          beaconGroup.add(halo);

          // Invisible wider pick sphere for clean tapping/clicking
          const hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 12, 12),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
          );
          hitMesh.userData = { destId: dest.id };
          beaconGroup.add(hitMesh);

          globeGroup.add(beaconGroup);
          markerMeshes.push({ head, halo, hitMesh, destId: dest.id, baseScale: 1 });

          if (idx > 0) {
            const mid = hubV3.clone().add(v3).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS * 1.32);
            const curve = new THREE.QuadraticBezierCurve3(hubV3, mid, v3);
            const arcTube = new THREE.Mesh(
              new THREE.TubeGeometry(curve, 36, 0.006, 6, false),
              new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
            );
            globeGroup.add(arcTube);

            const pulseOrb = new THREE.Mesh(
              new THREE.SphereGeometry(0.026, 10, 10),
              new THREE.MeshBasicMaterial({ color: 0xffffff })
            );
            globeGroup.add(pulseOrb);
            arcPulses.push({ curve, mesh: pulseOrb, speed: 0.24 + idx * 0.04, offset: idx * 0.17 });
          }
        });

        // Raycaster + Inertial Drag Orbit + Non-intrusive Ctrl+Wheel Zoom
        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        const hitTargets = markerMeshes.map((m) => m.hitMesh);
        let hoveredDest = null;

        let isDragging = false;
        let movedDist = 0;
        let lastX = 0;
        let lastY = 0;

        const updateNdc = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
        };

        const onPointerDown = (e) => {
          isDragging = true;
          camState.dragging = true;
          camState.autoSpin = false;
          movedDist = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          wrap.classList.add('is-dragging');
          if (typeof renderer.domElement.setPointerCapture === 'function') {
            try {
              renderer.domElement.setPointerCapture(e.pointerId);
            } catch (_) {}
          }
        };

        const onPointerMove = (e) => {
          updateNdc(e);
          if (isDragging) {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            movedDist += Math.hypot(dx, dy);
            lastX = e.clientX;
            lastY = e.clientY;
            camState.targetRotY += dx * 0.0075;
            camState.targetRotX = Math.max(-0.95, Math.min(0.95, camState.targetRotX + dy * 0.0055));
            camState.velY = dx * 0.003;
            camState.velX = dy * 0.002;
            return;
          }

          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitTargets, false);
          hoveredDest = hits.length ? hits[0].object.userData.destId : null;
          renderer.domElement.style.cursor = hoveredDest ? 'pointer' : 'grab';
        };

        const onPointerUp = (e) => {
          if (!isDragging) return;
          isDragging = false;
          camState.dragging = false;
          wrap.classList.remove('is-dragging');
          if (typeof renderer.domElement.releasePointerCapture === 'function') {
            try {
              renderer.domElement.releasePointerCapture(e.pointerId);
            } catch (_) {}
          }

          if (movedDist < 6) {
            updateNdc(e);
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitTargets, false);
            if (hits.length) {
              focusDestination(hits[0].object.userData.destId);
            }
          }
        };

        const onWheel = (e) => {
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          camState.targetZoomDist = Math.max(3.35, Math.min(7.2, camState.targetZoomDist + e.deltaY * 0.0035));
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(260, r2.height);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
          worldPivot.position.set(nw > 960 ? 0.52 : 0, nw > 960 ? 0.06 : 0.14, 0);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          renderer.domElement.removeEventListener('wheel', onWheel);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          if (camState.autoSpin && !camState.dragging) {
            camState.targetRotY += dt * 0.16;
          } else if (!camState.dragging) {
            camState.targetRotY += camState.velY;
            camState.targetRotX = Math.max(-0.95, Math.min(0.95, camState.targetRotX + camState.velX));
            camState.velY *= 0.92;
            camState.velX *= 0.92;
          }

          camState.rotY += (camState.targetRotY - camState.rotY) * Math.min(1, dt * 7);
          camState.rotX += (camState.targetRotX - camState.rotX) * Math.min(1, dt * 7);
          camState.zoomDist += (camState.targetZoomDist - camState.zoomDist) * Math.min(1, dt * 8);

          globeGroup.rotation.set(camState.rotX, camState.rotY, 0);
          camera.position.z = camState.zoomDist;
          stars.rotation.y += dt * 0.025;
          orbitRing.rotation.z += dt * 0.04;

          markerMeshes.forEach((m, idx) => {
            const isSelected = m.destId === camState.activeId;
            const isHover = m.destId === hoveredDest;
            const targetS = isSelected ? 1.35 : isHover ? 1.25 : 1.0;
            m.baseScale += (targetS - m.baseScale) * Math.min(1, dt * 10);
            const pulse = 1 + 0.18 * Math.sin(t * 2.8 + idx);
            m.head.scale.setScalar(m.baseScale);
            m.halo.scale.setScalar(m.baseScale * pulse);
          });

          arcPulses.forEach((p) => {
            const u = (t * p.speed + p.offset) % 1;
            p.mesh.position.copy(p.curve.getPointAt(u));
          });

          renderer.render(scene, camera);
        });
      } catch (_) {
        // Fallback minimal Canvas2D render only if WebGL context cannot be created
        const fallbackCanvas = document.createElement('canvas');
        fallbackCanvas.className = 'exhibit-3d-canvas';
        wrap.innerHTML = '';
        wrap.appendChild(fallbackCanvas);
        const ctrl = setupHiDpiCanvas(fallbackCanvas, session);
        attachDragOrbit(wrap, session, camState);
        session.startLoop((dt) => {
          if (!ctrl) return;
          if (!camState.dragging) camState.rotY += dt * 0.2;
          const { width, height, ctx } = ctrl.getSize();
          ctx.clearRect(0, 0, width, height);
          const cx = width * 0.56;
          const cy = height * 0.48;
          const radius = Math.min(width, height) * 0.34;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
          destinations.forEach((d) => {
            const v = sphereVec(d.lat, d.lon, 1);
            const p = project3D(v.x, v.y, v.z, camState.rotX, camState.rotY, cx, cy, radius, 4.8);
            if (p.z > 0) {
              ctx.fillStyle = d.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        });
      }
    });
  }

  /* ========================================================================
     02 — RUVIEW: Interactive Three.js Spatial Wi-Fi CSI Wavefield Chamber
     ======================================================================== */
  function mountRuViewVisual(container, project, session) {
    const pipelineStages = {
      overview: {
        label: 'FULL CSI SENSING ARCHITECTURE',
        summary: 'Illustrative Wi-Fi propagation across subcarriers between the ESP32-S3 emitter and Docker-based sensing server.'
      },
      tx: {
        label: 'STAGE 01 · ESP32-S3 CSI FIRMWARE',
        summary: 'Flashed ESP32-S3 hardware extracting multi-subcarrier amplitude and phase frames over local Wi-Fi.'
      },
      field: {
        label: 'STAGE 02 · SUBCARRIER WAVEFIELD',
        summary: 'Illustrative RF multipath perturbation model demonstrating how spatial disturbances alter subcarrier amplitude.'
      },
      rx: {
        label: 'STAGE 03 · DOCKER SENSING SERVER & PYTHON DSP',
        summary: 'Verified live CSI frame ingestion into a Docker container with Python signal processing confirmation.'
      }
    };

    let currentView = 'wavefield';
    let currentFocus = 'overview';

    container.innerHTML = `
      <div class="exhibit-world exhibit-ruview" data-world="ruview">
        <div class="exhibit-canvas-wrap" id="ruview-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D spatial Wi-Fi CSI wavefield chamber"></canvas>
        </div>

        <div class="ruview-ui-layer">
          <div class="ruview-top-bar">
            <span class="ruview-illustrative-note">Illustrative 3D RF propagation · Not connected to live sensor feed</span>
            <div class="ruview-mode-switch" role="group" aria-label="RuView spatial inspection mode">
              <button type="button" class="stage-toggle-btn is-active" data-ruview-view="wavefield" aria-pressed="true">3D Wavefield</button>
              <button type="button" class="stage-toggle-btn" data-ruview-view="pipeline" aria-pressed="false">Inspect Pipeline</button>
            </div>
          </div>

          <div class="ruview-inspector-dock" id="ruview-inspector-dock" hidden>
            <div class="ruview-node-tabs" role="group" aria-label="Pipeline stage selection">
              <button type="button" class="node-tab-btn is-active" data-ruview-focus="tx">ESP32-S3 TX</button>
              <button type="button" class="node-tab-btn" data-ruview-focus="field">CSI Subcarriers</button>
              <button type="button" class="node-tab-btn" data-ruview-focus="rx">Docker + Python Server</button>
            </div>
            <div class="ruview-readout">
              <span class="ruview-readout-label" id="ruview-readout-label">${escapeHtml(pipelineStages.tx.label)}</span>
              <p id="ruview-readout-summary">${escapeHtml(pipelineStages.tx.summary)}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#ruview-canvas-wrap');
    const viewButtons = container.querySelectorAll('[data-ruview-view]');
    const focusButtons = container.querySelectorAll('[data-ruview-focus]');
    const inspectorDock = container.querySelector('#ruview-inspector-dock');
    const readoutLabel = container.querySelector('#ruview-readout-label');
    const readoutSummary = container.querySelector('#ruview-readout-summary');

    const interaction = {
      hitX: 0,
      hitZ: 0,
      energy: 0.45,
      camTargetX: 0.15,
      camTargetY: 2.35,
      camTargetZ: 6.2,
      lookTargetX: 0.0,
      yawOffset: 0
    };

    function setFocusStage(stageKey) {
      currentFocus = stageKey;
      const stage = pipelineStages[stageKey] || pipelineStages.overview;
      if (readoutLabel) readoutLabel.textContent = stage.label;
      if (readoutSummary) readoutSummary.textContent = stage.summary;
      focusButtons.forEach((b) => {
        b.classList.toggle('is-active', b.dataset.ruviewFocus === stageKey);
      });

      if (stageKey === 'tx') {
        interaction.camTargetX = -2.0;
        interaction.camTargetY = 2.05;
        interaction.camTargetZ = 5.0;
        interaction.lookTargetX = -2.35;
      } else if (stageKey === 'rx') {
        interaction.camTargetX = 2.1;
        interaction.camTargetY = 2.15;
        interaction.camTargetZ = 5.1;
        interaction.lookTargetX = 2.35;
      } else {
        interaction.camTargetX = 0.15;
        interaction.camTargetY = 2.35;
        interaction.camTargetZ = 6.2;
        interaction.lookTargetX = 0.0;
      }
    }

    function setViewMode(mode) {
      currentView = mode;
      viewButtons.forEach((b) => {
        const active = b.dataset.ruviewView === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (inspectorDock) inspectorDock.hidden = mode !== 'pipeline';
      if (mode === 'pipeline') {
        setFocusStage(currentFocus === 'overview' ? 'tx' : currentFocus);
      } else {
        setFocusStage('overview');
      }
    }

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.ruviewView));
    });

    focusButtons.forEach((btn) => {
      btn.addEventListener('click', () => setFocusStage(btn.dataset.ruviewFocus));
    });

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(260, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D spatial Wi-Fi CSI wavefield chamber');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        camera.position.set(0.15, 2.35, 6.2);
        const lookVec = new THREE.Vector3(0, 0.12, 0);
        camera.lookAt(lookVec);

        scene.add(new THREE.AmbientLight(0x94a3b8, 0.85));
        const keyLight = new THREE.DirectionalLight(0x22d3ee, 1.9);
        keyLight.position.set(-4, 5, 4);
        scene.add(keyLight);
        const violetLight = new THREE.DirectionalLight(0xa78bfa, 1.4);
        violetLight.position.set(4, 4, -2);
        scene.add(violetLight);

        // 1. Deformable CSI Wavefield Grid (Plane rotated horizontal)
        const SEGS_X = 70;
        const SEGS_Z = 38;
        const waveGeo = new THREE.PlaneGeometry(7.8, 4.2, SEGS_X, SEGS_Z);
        waveGeo.rotateX(-Math.PI / 2);

        const posAttr = waveGeo.attributes.position;
        const baseX = new Float32Array(posAttr.count);
        const baseZ = new Float32Array(posAttr.count);
        const colors = new Float32Array(posAttr.count * 3);
        for (let i = 0; i < posAttr.count; i++) {
          baseX[i] = posAttr.getX(i);
          baseZ[i] = posAttr.getZ(i);
          colors[i * 3] = 0.06;
          colors[i * 3 + 1] = 0.35;
          colors[i * 3 + 2] = 0.55;
        }
        waveGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const waveSurface = new THREE.Mesh(
          waveGeo,
          new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.4,
            metalness: 0.3,
            transparent: true,
            opacity: 0.38,
            side: THREE.DoubleSide
          })
        );
        waveSurface.position.y = 0.15;
        scene.add(waveSurface);

        const waveWire = new THREE.Mesh(
          waveGeo,
          new THREE.MeshBasicMaterial({
            vertexColors: true,
            wireframe: true,
            transparent: true,
            opacity: 0.82
          })
        );
        waveWire.position.y = 0.155;
        scene.add(waveWire);

        // Luminous floating phase dust particles
        const partCount = 120;
        const partPos = new Float32Array(partCount * 3);
        for (let i = 0; i < partCount; i++) {
          partPos[i * 3] = (Math.random() - 0.5) * 7.2;
          partPos[i * 3 + 1] = 0.35 + Math.random() * 0.9;
          partPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
        }
        const partGeo = new THREE.BufferGeometry();
        partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
        const phasePoints = new THREE.Points(
          partGeo,
          new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.045, transparent: true, opacity: 0.7 })
        );
        scene.add(phasePoints);

        // 2. Modeled 3D ESP32-S3 TX Node (Left Depth)
        const txGroup = new THREE.Group();
        txGroup.position.set(-3.15, 0.52, 0);
        scene.add(txGroup);

        const pcb = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.08, 0.96),
          new THREE.MeshStandardMaterial({ color: 0x0f1f30, roughness: 0.45, metalness: 0.4 })
        );
        txGroup.add(pcb);

        const shield = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.1, 0.42),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 })
        );
        shield.position.set(0, 0.08, 0.04);
        txGroup.add(shield);

        const txLed = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee })
        );
        txLed.position.set(0.18, 0.08, -0.34);
        txGroup.add(txLed);

        const txHit = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 0.95, 1.25),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        txHit.userData = { focus: 'tx' };
        txGroup.add(txHit);

        const txRings = [];
        for (let i = 0; i < 3; i++) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.28 + i * 0.22, 0.012, 8, 40),
            new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.45 })
          );
          ring.rotation.y = Math.PI / 2;
          ring.position.set(0.38, 0.16, 0);
          txGroup.add(ring);
          txRings.push(ring);
        }

        // 3. Modeled 3D Docker Sensing Server + Python DSP Monolith (Right Depth)
        const rxGroup = new THREE.Group();
        rxGroup.position.set(3.15, 0.65, 0);
        scene.add(rxGroup);

        const containerBox = new THREE.BoxGeometry(0.86, 1.08, 0.86);
        const rxGlass = new THREE.Mesh(
          containerBox,
          new THREE.MeshStandardMaterial({
            color: 0x1e1b4b,
            roughness: 0.2,
            metalness: 0.2,
            transparent: true,
            opacity: 0.42
          })
        );
        rxGroup.add(rxGlass);

        const rxWire = new THREE.LineSegments(
          new THREE.EdgesGeometry(containerBox),
          new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.8 })
        );
        rxGroup.add(rxWire);

        const rxSlices = [];
        for (let i = 0; i < 3; i++) {
          const slice = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 0.09, 0.62),
            new THREE.MeshBasicMaterial({
              color: i === 2 ? 0x22d3ee : 0xa78bfa,
              transparent: true,
              opacity: 0.72
            })
          );
          slice.position.y = -0.28 + i * 0.28;
          rxGroup.add(slice);
          rxSlices.push(slice);
        }

        const rxHit = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.35, 1.15),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        rxHit.userData = { focus: 'rx' };
        rxGroup.add(rxHit);

        // 4. CSI Packet Stream Orbs TX -> RX
        const packetCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-2.75, 0.68, 0),
          new THREE.Vector3(0, 1.35, 0),
          new THREE.Vector3(2.75, 0.72, 0)
        );
        const packets = [];
        for (let i = 0; i < 6; i++) {
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 10, 10),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x67e8f9 : 0xc084fc })
          );
          scene.add(orb);
          packets.push({ mesh: orb, offset: i / 6 });
        }

        // Raycaster onto invisible horizontal field + TX/RX clickable nodes
        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        const fieldPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15);
        const hitVec = new THREE.Vector3();
        const nodeTargets = [txHit, rxHit];

        let dragLook = false;
        let dragStartX = 0;
        let movedDist = 0;

        const updateNdc = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
        };

        const onPointerMove = (e) => {
          updateNdc(e);
          if (dragLook) {
            const dx = e.clientX - dragStartX;
            movedDist += Math.abs(dx);
            dragStartX = e.clientX;
            interaction.yawOffset = Math.max(-0.85, Math.min(0.85, interaction.yawOffset + dx * 0.0045));
            return;
          }
          raycaster.setFromCamera(pointerNdc, camera);
          if (raycaster.ray.intersectPlane(fieldPlane, hitVec)) {
            interaction.hitX = Math.max(-3.6, Math.min(3.6, hitVec.x));
            interaction.hitZ = Math.max(-2.0, Math.min(2.0, hitVec.z));
            interaction.energy = 1.15;
          }
          const nodeHits = raycaster.intersectObjects(nodeTargets, false);
          renderer.domElement.style.cursor = nodeHits.length ? 'pointer' : 'crosshair';
        };

        const onPointerDown = (e) => {
          dragLook = true;
          dragStartX = e.clientX;
          movedDist = 0;
        };

        const onPointerUp = (e) => {
          if (!dragLook) return;
          dragLook = false;
          if (movedDist < 6) {
            updateNdc(e);
            raycaster.setFromCamera(pointerNdc, camera);
            const nodeHits = raycaster.intersectObjects(nodeTargets, false);
            if (nodeHits.length) {
              setViewMode('pipeline');
              setFocusStage(nodeHits[0].object.userData.focus);
            }
          }
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(260, r2.height);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };

        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          interaction.energy = Math.max(0.45, interaction.energy - dt * 0.25);

          // Update wavefield vertex heights & colors
          const colAttr = waveGeo.attributes.color;
          for (let i = 0; i < posAttr.count; i++) {
            const x = baseX[i];
            const z = baseZ[i];
            const d = Math.hypot(x - interaction.hitX, z - interaction.hitZ);
            const y =
              Math.sin(x * 1.45 - t * 2.2) * 0.16 +
              Math.cos(z * 1.9 + t * 1.65) * 0.12 +
              Math.exp(-d * 0.72) * Math.sin(d * 4.4 - t * 6.0) * 0.24 * interaction.energy;

            posAttr.setY(i, y);

            const norm = Math.max(0, Math.min(1, (y + 0.35) / 0.75));
            colAttr.setXYZ(
              i,
              0.08 + norm * 0.45,
              0.24 + norm * 0.62,
              0.48 + norm * 0.46
            );
          }
          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          waveGeo.computeVertexNormals();

          // Float phase particles gently
          const pArr = partGeo.attributes.position.array;
          for (let i = 0; i < partCount; i++) {
            pArr[i * 3 + 1] += Math.sin(t * 1.8 + i) * 0.0014;
          }
          partGeo.attributes.position.needsUpdate = true;

          // Animate TX rings, RX DSP slices, and packet stream
          txRings.forEach((ring, idx) => {
            const s = 0.8 + ((t * 0.75 + idx * 0.33) % 1) * 0.75;
            ring.scale.setScalar(s);
          });
          rxGroup.rotation.y = Math.sin(t * 0.5) * 0.18;
          rxSlices.forEach((s, idx) => {
            s.scale.x = 0.88 + 0.12 * Math.sin(t * 3 + idx);
          });

          packets.forEach((pk) => {
            const u = (t * 0.32 + pk.offset) % 1;
            pk.mesh.position.copy(packetCurve.getPointAt(u));
          });

          // Smooth camera orbit/focus interpolation
          const targetCamX = interaction.camTargetX + Math.sin(interaction.yawOffset) * 2.4;
          const targetCamZ = interaction.camTargetZ * Math.cos(interaction.yawOffset * 0.5);
          camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 4.5);
          camera.position.y += (interaction.camTargetY - camera.position.y) * Math.min(1, dt * 4.5);
          camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 4.5);
          lookVec.x += (interaction.lookTargetX - lookVec.x) * Math.min(1, dt * 5);
          camera.lookAt(lookVec);

          renderer.render(scene, camera);
        });
      } catch (_) {
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-label="Illustrative Wi-Fi CSI wavefield"></canvas>';
        const c = wrap.querySelector('canvas');
        const ctrl = setupHiDpiCanvas(c, session);
        session.startLoop((_, t) => {
          if (!ctrl) return;
          const { width, height, ctx } = ctrl.getSize();
          ctx.clearRect(0, 0, width, height);
          for (let r = 0; r < 14; r++) {
            ctx.beginPath();
            for (let col = 0; col <= 40; col++) {
              const nx = (col / 40) * width;
              const ny = height * 0.45 + r * 14 + Math.sin(col * 0.3 - t * 2.2 + r * 0.4) * 14;
              if (col === 0) ctx.moveTo(nx, ny);
              else ctx.lineTo(nx, ny);
            }
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.36)';
            ctx.stroke();
          }
        });
      }
    });
  }

  /* ========================================================================
     03–07 RETAINED INTERACTIVE VISUALS (PENDING USER REVIEW BEFORE STAGE 2)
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
          '[HIT]  Exact record matched in indexed pass',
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

  function mountCampusTradeVisual(container, project, session) {
    const dbFocus = {
      all: 'Collaborative Next.js + React + TypeScript storefront pairing PostgreSQL relational integrity with MongoDB flexible listing documents.',
      postgres: 'PostgreSQL Vault: Normalized users, verified campus listings, order states, and transactional consistency.',
      mongo: 'MongoDB Vault: Flexible schema documents for rich item attributes, category tags, media metadata, and peer reviews.'
    };

    container.innerHTML = `
      <div class="exhibit-world exhibit-campustrade" data-world="campustrade">
        <div class="campus-3d-architecture" id="campus-arch-3d">
          <div class="campus-app-layer">
            <span class="campus-tier-label">TWO-PERSON COLLABORATIVE APPLICATION TIER</span>
            <strong>Next.js · React · TypeScript</strong>
            <p>Campus marketplace co-built jointly with a teammate</p>
          </div>

          <div class="campus-bridges" aria-hidden="true">
            <span class="campus-bridge-line left">RELATIONAL SQL</span>
            <span class="campus-bridge-line right">FLEXIBLE DOCUMENTS</span>
          </div>

          <div class="campus-vault-row">
            <button type="button" class="campus-vault-card pg-vault" data-campus-db="postgres" aria-pressed="false">
              <span class="campus-db-pill">RELATIONAL ENGINE</span>
              <strong>PostgreSQL</strong>
              <ul>
                <li>Users &amp; Campus Auth</li>
                <li>Listings Core Index</li>
                <li>Transactions</li>
              </ul>
            </button>

            <button type="button" class="campus-vault-card mongo-vault" data-campus-db="mongo" aria-pressed="false">
              <span class="campus-db-pill">DOCUMENT ENGINE</span>
              <strong>MongoDB</strong>
              <ul>
                <li>Flexible Item Specs</li>
                <li>Seller Reviews &amp; Tags</li>
                <li>Media Metadata</li>
              </ul>
            </button>
          </div>

          <div class="campus-focus-caption" id="campus-focus-caption">
            ${escapeHtml(dbFocus.all)}
          </div>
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
        </div>
      </div>
    `;

    const wrap = container.querySelector('#tio2-canvas-wrap');
    const strip = container.querySelector('#tio2-synthesis-strip');
    const modeBtns = container.querySelectorAll('[data-tio2-mode]');
    const state = { rotX: 0.34, rotY: 0.48, px: 0, py: 0, dragging: false };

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

    attachDragOrbit(wrap, session, state);

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(260, rect.height);
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D Anatase TiO2 crystal lattice');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        camera.position.set(w > 780 ? -0.9 : 0, 0.2, 5.1);

        const group = new THREE.Group();
        scene.add(group);
        scene.add(new THREE.AmbientLight(0xcbd5e1, 0.85));
        const keyLight = new THREE.DirectionalLight(0x22d3ee, 1.8);
        keyLight.position.set(3, 4, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xa78bfa, 1.3);
        rimLight.position.set(-3, -2, 2);
        scene.add(rimLight);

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
        });

        const bondMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 });
        bonds.forEach(([i, j]) => {
          const pA = new THREE.Vector3(atoms[i].x, atoms[i].y, atoms[i].z);
          const pB = new THREE.Vector3(atoms[j].x, atoms[j].y, atoms[j].z);
          const dir = new THREE.Vector3().subVectors(pB, pA);
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dir.length(), 10), bondMat);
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
          const nw = Math.max(300, r2.width);
          const nh = Math.max(260, r2.height);
          camera.aspect = nw / nh;
          camera.position.x = nw > 780 ? -0.9 : 0;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener('resize', onGlResize);
        session.onCleanup(() => {
          window.removeEventListener('resize', onGlResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt) => {
          if (!state.dragging) state.rotY += dt * 0.25;
          group.rotation.x = state.rotX;
          group.rotation.y = state.rotY;
          renderer.render(scene, camera);
        });
      } catch (_) {}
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
          <div class="drawer-spec-pill">COLLABORATIVE GROUP BUILD</div>
          <h4>Noisy GPS → HMM / Viterbi Road Matching</h4>
          <ul>
            <li>Group machine-learning pipeline snapping noisy GPS traces onto connected road networks using HMM &amp; Viterbi decoding.</li>
            <li>Evaluated across FastAPI services, a React/Vite evaluator interface, and a two-laptop deployment setup.</li>
          </ul>
        </div>
      `,
      'student-records': `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">C/C++ &amp; SOFTWARE ENGINEERING</div>
          <h4>Role-Based Record Operations &amp; Specs</h4>
          <ul>
            <li>Group software engineering application supporting admin authentication, role-based menu routing, and student record create/view/search workflows.</li>
            <li>Paired with structured SRS &amp; SADS documentation covering system overview, UX design, open issues, and appendices.</li>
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
