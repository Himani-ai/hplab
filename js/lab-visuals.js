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
    // Static showcase globe: no auto-rotation, no drag, no continuous animation.
    // The full interactive globe experience lives on the real website.
    const BENGALURU = { lat: 12.9716, lon: 77.5946 };
    const FACE_TARGET = { lat: 18.5, lon: 78.4 }; // centre of view: India, slightly north of Bengaluru
    const RADIUS = 1.56;
    const liveUrl = project.liveUrl || 'https://pictournic.com';

    container.innerHTML = `
      <div class="exhibit-world exhibit-pictournic" data-world="pictournic">
        <div class="exhibit-canvas-wrap is-static" id="pictournic-canvas-wrap" role="img"
             aria-label="Still 3D globe with India facing the viewer and a pin marking Bengaluru, Karnataka, India">
          <canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>
        </div>

        <div class="pictournic-ui-layer">
          <div class="globe-pin-label" id="globe-pin-label" hidden>
            <span class="globe-pin-dot" aria-hidden="true"></span>
            <span class="globe-pin-text">
              <strong>Bengaluru</strong>
              <span>Karnataka, India</span>
            </span>
          </div>

          <a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer"
             class="pictournic-portal-plate" id="pictournic-portal-plate">
            <div class="portal-plate-thumb">
              <img src="${escapeHtml(project.screenshot || 'assets/pictournic-preview.jpg')}"
                   alt="Pictournic live travel portal interface" loading="lazy">
            </div>
            <div class="portal-plate-meta">
              <div class="portal-plate-top">
                <span class="portal-live-dot" aria-hidden="true"></span>
                <span>Live site · pictournic.com</span>
                <span class="portal-ext-arrow" aria-hidden="true">↗</span>
              </div>
              <strong>Explore the interactive globe</strong>
              <p>Rotate the globe and browse destinations on the live Pictournic website.</p>
            </div>
          </a>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#pictournic-canvas-wrap');
    const pinLabel = container.querySelector('#globe-pin-label');

    // Matches Three.js SphereGeometry equirectangular UV mapping
    function sphereVec(latDeg, lonDeg, r) {
      const phi = ((lonDeg + 180) / 180) * Math.PI;
      const theta = ((90 - latDeg) / 180) * Math.PI;
      return {
        x: -r * Math.cos(phi) * Math.sin(theta),
        y: r * Math.cos(theta),
        z: r * Math.sin(phi) * Math.sin(theta)
      };
    }

    // Euler order 'XYZ' applies Y first, then X: bring FACE_TARGET to +Z (towards the camera)
    const faceVec = sphereVec(FACE_TARGET.lat, FACE_TARGET.lon, 1);
    const ROT_Y = Math.atan2(-faceVec.x, faceVec.z);
    const ROT_X = Math.atan2(faceVec.y, Math.hypot(faceVec.x, faceVec.z));

    function placeLabel(x, y) {
      if (!pinLabel) return;
      pinLabel.style.transform = `translate(${Math.round(x + 16)}px, ${Math.round(y)}px) translateY(-50%)`;
      pinLabel.hidden = false;
    }

    function drawFallback() {
      wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
      const c = wrap.querySelector('canvas');
      setupHiDpiCanvas(c, session, (width, height, ctx) => {
        ctx.clearRect(0, 0, width, height);
        const compact = width < 820;
        const cx = compact ? width * 0.5 : width * 0.6;
        const cy = height * (compact ? 0.44 : 0.5);
        const radius = Math.min(width, height) * 0.34;
        const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
        grad.addColorStop(0, '#1b3556');
        grad.addColorStop(1, '#070f1e');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        const v = sphereVec(BENGALURU.lat, BENGALURU.lon, 1);
        const p = project3D(v.x, v.y, v.z, ROT_X, ROT_Y, cx, cy, radius, 4.8);
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        placeLabel(p.x, p.y);
      });
    }

    loadThreeOnce().then((THREE) => {
      if (session.isDisposed() || !wrap.isConnected) return;
      if (!THREE) {
        drawFallback();
        return;
      }

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(260, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-hidden', 'true');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);

        // Soft, controlled lighting: key light from the upper-left front so India reads clearly
        scene.add(new THREE.AmbientLight(0x8fa8c8, 0.9));
        const key = new THREE.DirectionalLight(0xe0f2fe, 2.1);
        key.position.set(-3, 3.2, 5.5);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xfb7185, 0.85);
        rim.position.set(5, -2, -4);
        scene.add(rim);

        const worldPivot = new THREE.Group();
        scene.add(worldPivot);

        const globeGroup = new THREE.Group();
        globeGroup.rotation.order = 'XYZ';
        globeGroup.rotation.set(ROT_X, ROT_Y, 0);
        worldPivot.add(globeGroup);

        const { mapTex, bumpTex } = buildEarthTextures(THREE);
        const earth = new THREE.Mesh(
          new THREE.SphereGeometry(RADIUS, 72, 72),
          new THREE.MeshStandardMaterial({
            map: mapTex,
            bumpMap: bumpTex,
            bumpScale: 0.035,
            roughness: 0.62,
            metalness: 0.16
          })
        );
        globeGroup.add(earth);

        // Atmospheric rim glow
        globeGroup.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(RADIUS * 1.08, 48, 48),
            new THREE.ShaderMaterial({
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
                  gl_FragColor = vec4(glowColor, max(0.0, intensity) * 0.6);
                }
              `
            })
          )
        );

        // Bengaluru pin: surface rings + stem + head, oriented along the surface normal
        const pinColor = new THREE.Color(0xfb7185);
        const surface = sphereVec(BENGALURU.lat, BENGALURU.lon, RADIUS);
        const normal = new THREE.Vector3(surface.x, surface.y, surface.z).normalize();
        const pin = new THREE.Group();
        pin.position.set(surface.x, surface.y, surface.z);
        pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        globeGroup.add(pin);

        const innerRing = new THREE.Mesh(
          new THREE.RingGeometry(0.03, 0.05, 40),
          new THREE.MeshBasicMaterial({ color: pinColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        innerRing.rotation.x = -Math.PI / 2;
        innerRing.position.y = 0.004;
        pin.add(innerRing);

        const outerRing = new THREE.Mesh(
          new THREE.RingGeometry(0.075, 0.085, 48),
          new THREE.MeshBasicMaterial({ color: pinColor, side: THREE.DoubleSide, transparent: true, opacity: 0.4 })
        );
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = 0.004;
        pin.add(outerRing);

        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.007, 0.007, 0.14, 10),
          new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.4, metalness: 0.3 })
        );
        stem.position.y = 0.07;
        pin.add(stem);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, 24, 24),
          new THREE.MeshStandardMaterial({
            color: pinColor,
            emissive: pinColor,
            emissiveIntensity: 0.55,
            roughness: 0.3,
            metalness: 0.2
          })
        );
        head.position.y = 0.15;
        pin.add(head);

        // Static orbital ring and sparse dust for depth (no animation)
        const orbitRing = new THREE.Mesh(
          new THREE.TorusGeometry(RADIUS * 1.28, 0.006, 12, 160),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2 })
        );
        orbitRing.rotation.set(Math.PI * 0.43, 0.22, 0);
        worldPivot.add(orbitRing);

        const dustCount = 140;
        const dustPos = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
          const r = 2.7 + Math.random() * 2.6;
          const th = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          dustPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
          dustPos[i * 3 + 1] = r * Math.cos(ph);
          dustPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 1.5;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
        worldPivot.add(
          new THREE.Points(
            dustGeo,
            new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.022, transparent: true, opacity: 0.5 })
          )
        );

        const headWorld = new THREE.Vector3();

        function frame(width, height) {
          const compact = width < 820 || height < 460;
          camera.aspect = width / height;
          camera.position.set(0, 0.05, compact ? 6.3 : 5.15);
          camera.updateProjectionMatrix();
          // Desktop: globe sits right of centre so the top-left editorial has open space
          worldPivot.position.set(width > 960 ? 0.55 : 0, compact ? 0.32 : 0.02, 0);
        }

        function renderStill() {
          if (session.isDisposed()) return;
          renderer.render(scene, camera);
          head.getWorldPosition(headWorld);
          headWorld.project(camera);
          const size = renderer.getSize(new THREE.Vector2());
          placeLabel(((headWorld.x + 1) / 2) * size.x, ((1 - headWorld.y) / 2) * size.y);
        }

        frame(w, h);
        renderStill();

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(260, r2.height);
          renderer.setSize(nw, nh);
          frame(nw, nh);
          renderStill();
        };
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        drawFallback();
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
  function buildAeroFreshTextures(THREE) {
    // 1. Carrier PCB silkscreen texture
    const pcbCanvas = document.createElement('canvas');
    pcbCanvas.width = 1024;
    pcbCanvas.height = 700;
    const pCtx = pcbCanvas.getContext('2d');

    pCtx.fillStyle = '#071713';
    pCtx.fillRect(0, 0, 1024, 700);

    pCtx.strokeStyle = 'rgba(16, 185, 129, 0.11)';
    pCtx.lineWidth = 1;
    for (let x = 32; x < 1024; x += 32) {
      pCtx.beginPath();
      pCtx.moveTo(x, 0);
      pCtx.lineTo(x, 700);
      pCtx.stroke();
    }
    for (let y = 32; y < 700; y += 32) {
      pCtx.beginPath();
      pCtx.moveTo(0, y);
      pCtx.lineTo(1024, y);
      pCtx.stroke();
    }

    pCtx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    pCtx.lineWidth = 3;
    pCtx.strokeRect(20, 20, 984, 660);

    // Corner mounting pads
    [[48, 48], [976, 48], [48, 652], [976, 652]].forEach(([cx, cy]) => {
      pCtx.strokeStyle = '#d97706';
      pCtx.lineWidth = 4;
      pCtx.beginPath();
      pCtx.arc(cx, cy, 13, 0, Math.PI * 2);
      pCtx.stroke();
    });

    pCtx.font = '600 18px monospace';
    pCtx.fillStyle = 'rgba(167, 243, 208, 0.58)';
    pCtx.fillText('AEROFRESH ENV-NODE REV 1.0', 56, 56);
    pCtx.font = '500 15px monospace';
    pCtx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    pCtx.fillText('DHT22 [GPIO 4]', 110, 155);
    pCtx.fillText('MQ-135 [GPIO 34]', 735, 155);
    pCtx.fillText('LDR [GPIO 35]', 120, 595);
    pCtx.fillText('LEDs [32/33] · BUZZ [26]', 685, 595);

    const pcbTex = new THREE.CanvasTexture(pcbCanvas);
    pcbTex.colorSpace = THREE.SRGBColorSpace;

    // 2. DHT22 perforated housing grill texture
    const dhtCanvas = document.createElement('canvas');
    dhtCanvas.width = 256;
    dhtCanvas.height = 256;
    const dCtx = dhtCanvas.getContext('2d');
    dCtx.fillStyle = '#e2eef4';
    dCtx.fillRect(0, 0, 256, 256);
    dCtx.fillStyle = '#334155';
    for (let y = 36; y < 220; y += 26) {
      for (let x = 32; x < 224; x += 28) {
        dCtx.fillRect(x, y, 16, 12);
      }
    }
    const dhtTex = new THREE.CanvasTexture(dhtCanvas);
    dhtTex.colorSpace = THREE.SRGBColorSpace;

    // 3. MQ-135 stainless steel mesh dome texture
    const mqCanvas = document.createElement('canvas');
    mqCanvas.width = 256;
    mqCanvas.height = 256;
    const mCtx = mqCanvas.getContext('2d');
    mCtx.fillStyle = '#94a3b8';
    mCtx.fillRect(0, 0, 256, 256);
    mCtx.strokeStyle = '#475569';
    mCtx.lineWidth = 2;
    for (let i = -256; i < 512; i += 14) {
      mCtx.beginPath();
      mCtx.moveTo(i, 0);
      mCtx.lineTo(i + 256, 256);
      mCtx.stroke();
      mCtx.beginPath();
      mCtx.moveTo(i + 256, 0);
      mCtx.lineTo(i, 256);
      mCtx.stroke();
    }
    const mqTex = new THREE.CanvasTexture(mqCanvas);
    mqTex.colorSpace = THREE.SRGBColorSpace;

    // 4. LDR serpentine cadmium-sulfide wafer texture
    const ldrCanvas = document.createElement('canvas');
    ldrCanvas.width = 256;
    ldrCanvas.height = 256;
    const lCtx = ldrCanvas.getContext('2d');
    lCtx.fillStyle = '#fef3c7';
    lCtx.fillRect(0, 0, 256, 256);
    lCtx.strokeStyle = '#d97706';
    lCtx.lineWidth = 10;
    lCtx.beginPath();
    for (let y = 48; y <= 208; y += 32) {
      lCtx.moveTo(44, y);
      lCtx.lineTo(212, y);
    }
    lCtx.stroke();
    const ldrTex = new THREE.CanvasTexture(ldrCanvas);
    ldrTex.colorSpace = THREE.SRGBColorSpace;

    return { pcbTex, dhtTex, mqTex, ldrTex };
  }

  function mountAeroFreshVisual(container, project, session) {
    const hardwareNodes = {
      esp32: {
        title: 'ESP32 DevKit Controller',
        pin: 'Wi-Fi · MQTT Client',
        detail: 'Samples DHT22 (GPIO 4), MQ-135 (GPIO 34), and LDR (GPIO 35), drives GPIO 26/32/33 alerts, and publishes telemetry over Wi-Fi to a tested MQTT broker.'
      },
      dht22: {
        title: 'DHT22 Temperature & Humidity',
        pin: 'GPIO 4 · Digital Bus',
        detail: 'Reads ambient enclosure temperature and relative humidity on ESP32 GPIO 4 to track thermal and moisture conditions.'
      },
      mq135: {
        title: 'MQ-135 Air Quality Sensor',
        pin: 'GPIO 34 · ADC1 Input',
        detail: 'Monitors volatile gas and air-quality concentration changes inside the storage chamber via analog input GPIO 34.'
      },
      ldr: {
        title: 'LDR Light Intensity Sensor',
        pin: 'GPIO 35 · ADC1 Input',
        detail: 'Tracks ambient illumination shifts on analog input GPIO 35 to detect lid opening or prolonged light exposure.'
      },
      alerts: {
        title: 'Status LEDs & Piezo Buzzer',
        pin: 'Green GPIO 32 · Red GPIO 33 · Buzzer GPIO 26',
        detail: 'Green LED (GPIO 32) indicates nominal range; Red LED (GPIO 33) and Buzzer (GPIO 26) signal threshold excursions locally.'
      },
      mqtt: {
        title: 'Wi-Fi & MQTT Broker Link',
        pin: 'Tested MQTT Publish Flow',
        detail: 'Serializes multi-sensor readings on the ESP32 and publishes structured MQTT topics over Wi-Fi to a working broker.'
      }
    };

    const demoScenarios = {
      nominal: {
        temp: { val: '6.4 °C', pct: 28 },
        hum: { val: '58 % RH', pct: 58 },
        gas: { val: 'Raw ADC: 410', pct: 24 },
        light: { val: 'Raw ADC: 135', pct: 15 },
        greenText: 'ON',
        redText: 'OFF',
        buzzerText: 'STANDBY',
        topicText: 'aerofresh/telemetry · normal (demo)'
      },
      alert: {
        temp: { val: '21.6 °C', pct: 80 },
        hum: { val: '87 % RH', pct: 87 },
        gas: { val: 'Raw ADC: 1860', pct: 78 },
        light: { val: 'Raw ADC: 2690', pct: 84 },
        greenText: 'OFF',
        redText: 'SIMULATED',
        buzzerText: 'SIMULATED',
        topicText: 'aerofresh/telemetry · simulated alert (demo)'
      }
    };

    let selectedNode = 'esp32';
    let currentScenario = 'nominal';

    container.innerHTML = `
      <div class="exhibit-world exhibit-aerofresh" data-world="aerofresh">
        <div class="exhibit-canvas-wrap" id="aerofresh-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D ESP32 DevKit environmental monitoring hardware rig"></canvas>
        </div>

        <div class="aero-ui-layer">
          <!-- Bottom-Left Hardware Module Selector & Active Pinout Inspector -->
          <div class="aero-module-dock">
            <div class="aero-node-pills" role="group" aria-label="Inspect AeroFresh hardware modules">
              <button type="button" class="aero-pill-btn is-selected" data-aero-node="esp32" aria-pressed="true">ESP32</button>
              <button type="button" class="aero-pill-btn" data-aero-node="dht22" aria-pressed="false">DHT22 · G4</button>
              <button type="button" class="aero-pill-btn" data-aero-node="mq135" aria-pressed="false">MQ-135 · G34</button>
              <button type="button" class="aero-pill-btn" data-aero-node="ldr" aria-pressed="false">LDR · G35</button>
              <button type="button" class="aero-pill-btn" data-aero-node="alerts" aria-pressed="false">LEDs &amp; Buzzer</button>
              <button type="button" class="aero-pill-btn" data-aero-node="mqtt" aria-pressed="false">MQTT</button>
            </div>

            <div class="aero-inspector-readout" id="aero-inspector-card">
              <div class="aero-insp-head">
                <strong id="aero-insp-title">${escapeHtml(hardwareNodes.esp32.title)}</strong>
                <span class="aero-insp-pin" id="aero-insp-badge">${escapeHtml(hardwareNodes.esp32.pin)}</span>
              </div>
              <p id="aero-insp-detail">${escapeHtml(hardwareNodes.esp32.detail)}</p>
            </div>
          </div>

          <!-- Right-Side IoT Monitoring Control Room Telemetry Console -->
          <aside class="aero-control-panel" aria-label="Illustrative environmental monitoring panel">
            <div class="aero-panel-top">
              <span class="aero-demo-disclaimer">ILLUSTRATIVE DEMO · NOT LIVE HARDWARE DATA</span>
              <div class="aero-scenario-switch" role="group" aria-label="Preview illustrative storage condition">
                <button type="button" class="aero-scenario-btn is-active" data-aero-scenario="nominal" aria-pressed="true">Normal Conditions</button>
                <button type="button" class="aero-scenario-btn" data-aero-scenario="alert" aria-pressed="false">Simulated Alert</button>
              </div>
            </div>

            <div class="aero-telemetry-grid">
              <button type="button" class="aero-channel-card" data-aero-channel="dht22">
                <div class="channel-meta">
                  <span class="channel-name">Temperature</span>
                  <span class="channel-pin">DHT22 · GPIO 4</span>
                </div>
                <strong class="channel-val" id="aero-val-temp">6.4 °C</strong>
                <div class="channel-bar"><span id="aero-bar-temp" style="width: 28%"></span></div>
              </button>

              <button type="button" class="aero-channel-card" data-aero-channel="dht22">
                <div class="channel-meta">
                  <span class="channel-name">Humidity</span>
                  <span class="channel-pin">DHT22 · GPIO 4</span>
                </div>
                <strong class="channel-val" id="aero-val-hum">58 % RH</strong>
                <div class="channel-bar"><span id="aero-bar-hum" style="width: 58%"></span></div>
              </button>

              <button type="button" class="aero-channel-card" data-aero-channel="mq135">
                <div class="channel-meta">
                  <span class="channel-name">Gas Sensor</span>
                  <span class="channel-pin">MQ-135 · GPIO 34</span>
                </div>
                <strong class="channel-val" id="aero-val-gas">Raw ADC: 410</strong>
                <div class="channel-bar"><span id="aero-bar-gas" style="width: 24%"></span></div>
              </button>

              <button type="button" class="aero-channel-card" data-aero-channel="ldr">
                <div class="channel-meta">
                  <span class="channel-name">Light Sensor</span>
                  <span class="channel-pin">LDR · GPIO 35</span>
                </div>
                <strong class="channel-val" id="aero-val-light">Raw ADC: 135</strong>
                <div class="channel-bar"><span id="aero-bar-light" style="width: 15%"></span></div>
              </button>
            </div>

            <div class="aero-actuator-strip" id="aero-actuator-strip" data-state="nominal">
              <div class="actuator-item">
                <span class="led-dot led-green is-on" id="aero-ui-green" aria-hidden="true"></span>
                <div>
                  <span class="act-pin-label">GREEN · G32</span>
                  <strong id="aero-txt-green">ON</strong>
                </div>
              </div>

              <div class="actuator-item">
                <span class="led-dot led-red" id="aero-ui-red" aria-hidden="true"></span>
                <div>
                  <span class="act-pin-label">RED · G33</span>
                  <strong id="aero-txt-red">OFF</strong>
                </div>
              </div>

              <div class="actuator-item">
                <span class="led-dot led-buzzer" id="aero-ui-buzzer" aria-hidden="true"></span>
                <div>
                  <span class="act-pin-label">BUZZER · G26</span>
                  <strong id="aero-txt-buzzer">STANDBY</strong>
                </div>
              </div>
            </div>

            <div class="aero-mqtt-footer">
              <span class="mqtt-pulse-dot" aria-hidden="true"></span>
              <code id="aero-mqtt-topic">aerofresh/telemetry · normal (demo)</code>
            </div>
          </aside>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#aerofresh-canvas-wrap');
    const nodeButtons = container.querySelectorAll('[data-aero-node]');
    const channelCards = container.querySelectorAll('[data-aero-channel]');
    const scenarioButtons = container.querySelectorAll('[data-aero-scenario]');

    const titleEl = container.querySelector('#aero-insp-title');
    const badgeEl = container.querySelector('#aero-insp-badge');
    const detailEl = container.querySelector('#aero-insp-detail');

    const valTemp = container.querySelector('#aero-val-temp');
    const valHum = container.querySelector('#aero-val-hum');
    const valGas = container.querySelector('#aero-val-gas');
    const valLight = container.querySelector('#aero-val-light');
    const barTemp = container.querySelector('#aero-bar-temp');
    const barHum = container.querySelector('#aero-bar-hum');
    const barGas = container.querySelector('#aero-bar-gas');
    const barLight = container.querySelector('#aero-bar-light');

    const stripEl = container.querySelector('#aero-actuator-strip');
    const uiGreen = container.querySelector('#aero-ui-green');
    const uiRed = container.querySelector('#aero-ui-red');
    const uiBuzzer = container.querySelector('#aero-ui-buzzer');
    const txtGreen = container.querySelector('#aero-txt-green');
    const txtRed = container.querySelector('#aero-txt-red');
    const txtBuzzer = container.querySelector('#aero-txt-buzzer');
    const topicEl = container.querySelector('#aero-mqtt-topic');

    const viewState = {
      rotY: -0.32,
      rotX: 0.08,
      targetRotY: -0.32,
      targetRotX: 0.08,
      dragging: false
    };

    function selectHardwareNode(key) {
      if (!hardwareNodes[key]) return;
      selectedNode = key;
      const info = hardwareNodes[key];
      nodeButtons.forEach((b) => {
        const active = b.dataset.aeroNode === key;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (titleEl) titleEl.textContent = info.title;
      if (badgeEl) badgeEl.textContent = info.pin;
      if (detailEl) detailEl.textContent = info.detail;

      // Subtle camera angle emphasis per selected component
      const angles = {
        esp32: [-0.28, 0.08],
        dht22: [0.22, 0.12],
        mq135: [-0.52, 0.12],
        ldr: [0.32, 0.16],
        alerts: [-0.58, 0.15],
        mqtt: [-0.18, -0.05]
      };
      if (angles[key]) {
        viewState.targetRotY = angles[key][0];
        viewState.targetRotX = angles[key][1];
      }
    }

    function applyScenario(mode) {
      const sc = demoScenarios[mode];
      if (!sc) return;
      currentScenario = mode;
      scenarioButtons.forEach((b) => {
        const active = b.dataset.aeroScenario === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (valTemp) valTemp.textContent = sc.temp.val;
      if (valHum) valHum.textContent = sc.hum.val;
      if (valGas) valGas.textContent = sc.gas.val;
      if (valLight) valLight.textContent = sc.light.val;

      if (barTemp) barTemp.style.width = `${sc.temp.pct}%`;
      if (barHum) barHum.style.width = `${sc.hum.pct}%`;
      if (barGas) barGas.style.width = `${sc.gas.pct}%`;
      if (barLight) barLight.style.width = `${sc.light.pct}%`;

      const isAlert = mode === 'alert';
      if (stripEl) stripEl.dataset.state = mode;
      if (uiGreen) uiGreen.classList.toggle('is-on', !isAlert);
      if (uiRed) uiRed.classList.toggle('is-on', isAlert);
      if (uiBuzzer) uiBuzzer.classList.toggle('is-on', isAlert);
      if (txtGreen) txtGreen.textContent = sc.greenText;
      if (txtRed) txtRed.textContent = sc.redText;
      if (txtBuzzer) txtBuzzer.textContent = sc.buzzerText;
      if (topicEl) topicEl.textContent = sc.topicText;
    }

    nodeButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectHardwareNode(btn.dataset.aeroNode));
    });

    channelCards.forEach((card) => {
      card.addEventListener('click', () => selectHardwareNode(card.dataset.aeroChannel));
    });

    scenarioButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyScenario(btn.dataset.aeroScenario));
    });

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(250, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D AeroFresh ESP32 and sensor hardware rig');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(37, w / h, 0.1, 100);

        scene.add(new THREE.AmbientLight(0xa3b5c9, 1.25));
        const keyLight = new THREE.DirectionalLight(0xd1fae5, 2.3);
        keyLight.position.set(3.5, 6.0, 4.5);
        scene.add(keyLight);
        const warmRim = new THREE.DirectionalLight(0xfbbf24, 1.05);
        warmRim.position.set(-4.5, 2.5, -3.5);
        scene.add(warmRim);
        // Soft low front fill to lift component faces against the dark board
        const frontFill = new THREE.DirectionalLight(0x99f6e4, 0.8);
        frontFill.position.set(0, 2.2, 6.5);
        scene.add(frontFill);

        const statusPointLight = new THREE.PointLight(0x22c55e, 1.35, 3.2);
        statusPointLight.position.set(1.25, 0.65, 0.72);
        scene.add(statusPointLight);

        const rigPivot = new THREE.Group();
        scene.add(rigPivot);

        const rigGroup = new THREE.Group();
        rigGroup.rotation.set(viewState.rotX, viewState.rotY, 0);
        rigPivot.add(rigGroup);

        const { pcbTex, dhtTex, mqTex, ldrTex } = buildAeroFreshTextures(THREE);

        // 1. Carrier PCB Baseplate
        const baseBoard = new THREE.Mesh(
          new THREE.BoxGeometry(3.85, 0.09, 2.65),
          new THREE.MeshStandardMaterial({
            map: pcbTex,
            roughness: 0.55,
            metalness: 0.22
          })
        );
        rigGroup.add(baseBoard);

        const baseRim = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(3.87, 0.095, 2.67)),
          new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.36 })
        );
        rigGroup.add(baseRim);

        const hitMeshes = [];
        const focusRings = {};

        function makeFocusRing(key, x, y, z, radius) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(radius * 0.86, radius, 36),
            new THREE.MeshBasicMaterial({
              color: 0x34d399,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(x, y, z);
          rigGroup.add(ring);
          focusRings[key] = ring;
        }

        function addHitBox(parent, key, sx, sy, sz, py) {
          const hit = new THREE.Mesh(
            new THREE.BoxGeometry(sx, sy, sz),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
          );
          hit.position.y = py || 0.2;
          hit.userData = { nodeKey: key };
          parent.add(hit);
          hitMeshes.push(hit);
        }

        // 2. Central ESP32 DevKit Module
        const espGroup = new THREE.Group();
        espGroup.position.set(0, 0.1, 0.08);
        rigGroup.add(espGroup);

        const espPcb = new THREE.Mesh(
          new THREE.BoxGeometry(1.32, 0.08, 0.76),
          new THREE.MeshStandardMaterial({ color: 0x1b2638, roughness: 0.42, metalness: 0.3 })
        );
        espGroup.add(espPcb);

        const wroomShield = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.11, 0.52),
          new THREE.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.3, metalness: 0.6 })
        );
        wroomShield.position.set(0.12, 0.08, 0);
        espGroup.add(wroomShield);

        const usbPort = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.09, 0.26),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 })
        );
        usbPort.position.set(-0.62, 0.06, 0);
        espGroup.add(usbPort);

        // Dual gold header pin rails
        const pinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.85 });
        for (let i = -5; i <= 5; i++) {
          [-0.31, 0.31].forEach((zOff) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.03), pinMat);
            p.position.set(i * 0.095, -0.02, zOff);
            espGroup.add(p);
          });
        }

        const espPowerLed = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x34d399 })
        );
        espPowerLed.position.set(-0.44, 0.06, 0.22);
        espGroup.add(espPowerLed);

        addHitBox(espGroup, 'esp32', 1.48, 0.45, 0.92, 0.1);
        makeFocusRing('esp32', 0, 0.055, 0.08, 0.85);

        // 3. DHT22 — GPIO 4 (Front-Left)
        const dhtGroup = new THREE.Group();
        dhtGroup.position.set(-1.32, 0.06, -0.72);
        rigGroup.add(dhtGroup);

        const dhtBody = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.36, 0.34),
          new THREE.MeshStandardMaterial({ map: dhtTex, roughness: 0.48, metalness: 0.08, emissive: 0x2a3a44, emissiveIntensity: 0.35 })
        );
        dhtBody.position.y = 0.22;
        dhtGroup.add(dhtBody);

        const dhtBase = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.05, 0.44),
          new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.5, metalness: 0.3 })
        );
        dhtBase.position.y = 0.02;
        dhtGroup.add(dhtBase);

        addHitBox(dhtGroup, 'dht22', 0.72, 0.55, 0.62, 0.22);
        makeFocusRing('dht22', -1.32, 0.055, -0.72, 0.44);

        // 4. MQ-135 — GPIO 34 (Front-Right)
        const mqGroup = new THREE.Group();
        mqGroup.position.set(1.32, 0.06, -0.72);
        rigGroup.add(mqGroup);

        const mqPcb = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.05, 0.54),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
        );
        mqPcb.position.y = 0.02;
        mqGroup.add(mqPcb);

        const mqCylinder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.19, 0.3, 28),
          new THREE.MeshStandardMaterial({ map: mqTex, roughness: 0.38, metalness: 0.55 })
        );
        mqCylinder.position.y = 0.2;
        mqGroup.add(mqCylinder);

        const mqCap = new THREE.Mesh(
          new THREE.TorusGeometry(0.18, 0.02, 10, 28),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
        );
        mqCap.rotation.x = Math.PI / 2;
        mqCap.position.y = 0.35;
        mqGroup.add(mqCap);

        addHitBox(mqGroup, 'mq135', 0.72, 0.55, 0.72, 0.22);
        makeFocusRing('mq135', 1.32, 0.055, -0.72, 0.44);

        // 5. LDR — GPIO 35 (Back-Left)
        const ldrGroup = new THREE.Group();
        ldrGroup.position.set(-1.32, 0.06, 0.78);
        rigGroup.add(ldrGroup);

        const ldrPcb = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.05, 0.46),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
        );
        ldrPcb.position.y = 0.02;
        ldrGroup.add(ldrPcb);

        const ldrDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.17, 0.17, 0.09, 28),
          new THREE.MeshStandardMaterial({ map: ldrTex, roughness: 0.35, metalness: 0.2 })
        );
        ldrDisc.position.y = 0.14;
        ldrGroup.add(ldrDisc);

        const lightCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.52, 24, 1, true),
          new THREE.MeshBasicMaterial({
            color: 0xfde68a,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        lightCone.position.y = 0.42;
        ldrGroup.add(lightCone);

        addHitBox(ldrGroup, 'ldr', 0.7, 0.62, 0.68, 0.24);
        makeFocusRing('ldr', -1.32, 0.055, 0.78, 0.44);

        // 6. Alerts Cluster — Green LED (GPIO 32), Red LED (GPIO 33), Buzzer (GPIO 26)
        const alertGroup = new THREE.Group();
        alertGroup.position.set(1.32, 0.06, 0.78);
        rigGroup.add(alertGroup);

        const alertPcb = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.05, 0.52),
          new THREE.MeshStandardMaterial({ color: 0x172536, roughness: 0.5, metalness: 0.3 })
        );
        alertPcb.position.y = 0.02;
        alertGroup.add(alertPcb);

        const greenLedMat = new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          emissive: 0x22c55e,
          emissiveIntensity: 1.2,
          roughness: 0.2,
          transparent: true,
          opacity: 0.95
        });
        const greenLedMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 18, 18), greenLedMat);
        greenLedMesh.position.set(-0.2, 0.13, -0.08);
        alertGroup.add(greenLedMesh);

        const redLedMat = new THREE.MeshStandardMaterial({
          color: 0x7f1d1d,
          emissive: 0xef4444,
          emissiveIntensity: 0.08,
          roughness: 0.25,
          transparent: true,
          opacity: 0.88
        });
        const redLedMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 18, 18), redLedMat);
        redLedMesh.position.set(0.0, 0.13, -0.08);
        alertGroup.add(redLedMesh);

        const buzzerMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.13, 0.18, 24),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.35 })
        );
        buzzerMesh.position.set(0.19, 0.13, 0.06);
        alertGroup.add(buzzerMesh);

        const buzzerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.16, 0.012, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0 })
        );
        buzzerRing.rotation.x = Math.PI / 2;
        buzzerRing.position.set(0.19, 0.25, 0.06);
        alertGroup.add(buzzerRing);

        addHitBox(alertGroup, 'alerts', 0.8, 0.52, 0.68, 0.2);
        makeFocusRing('alerts', 1.32, 0.055, 0.78, 0.46);

        // 7. Elevated 3D MQTT Broker Node
        const mqttGroup = new THREE.Group();
        mqttGroup.position.set(0, 1.32, -0.78);
        rigGroup.add(mqttGroup);

        const brokerGeo = new THREE.OctahedronGeometry(0.28, 0);
        const brokerCore = new THREE.Mesh(
          brokerGeo,
          new THREE.MeshStandardMaterial({
            color: 0x064e3b,
            emissive: 0x10b981,
            emissiveIntensity: 0.35,
            roughness: 0.25,
            metalness: 0.35,
            transparent: true,
            opacity: 0.78
          })
        );
        mqttGroup.add(brokerCore);

        const brokerEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(brokerGeo),
          new THREE.LineBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.9 })
        );
        mqttGroup.add(brokerEdges);

        const brokerHalo = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.01, 10, 48),
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.42 })
        );
        brokerHalo.rotation.x = Math.PI * 0.46;
        mqttGroup.add(brokerHalo);

        addHitBox(mqttGroup, 'mqtt', 0.85, 0.85, 0.85, 0);
        makeFocusRing('mqtt', 0, 0.055, -0.78, 0.45);

        // 8. Signal Traces & Animated Data Pulses
        const traceDefs = [
          {
            key: 'dht22',
            color: 0x22d3ee,
            pts: [[-1.08, 0.07, -0.72], [-0.62, 0.07, -0.52], [-0.36, 0.1, -0.18]]
          },
          {
            key: 'mq135',
            color: 0xf59e0b,
            pts: [[1.08, 0.07, -0.72], [0.62, 0.07, -0.52], [0.36, 0.1, -0.18]]
          },
          {
            key: 'ldr',
            color: 0xfde047,
            pts: [[-1.08, 0.07, 0.78], [-0.62, 0.07, 0.56], [-0.36, 0.1, 0.32]]
          },
          {
            key: 'alerts',
            color: 0x34d399,
            reverse: true,
            pts: [[0.38, 0.1, 0.32], [0.68, 0.07, 0.56], [1.02, 0.07, 0.78]]
          },
          {
            key: 'mqtt',
            color: 0x10b981,
            pts: [[0.18, 0.22, 0.06], [0.1, 0.82, -0.35], [0, 1.18, -0.74]]
          }
        ];

        const traceObjects = traceDefs.map((td, idx) => {
          const curve = new THREE.CatmullRomCurve3(td.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
          const mat = new THREE.MeshBasicMaterial({
            color: td.color,
            transparent: true,
            opacity: 0.46
          });
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.014, 8, false), mat);
          rigGroup.add(tube);

          const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
          const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), pulseMat);
          rigGroup.add(pulse);

          return { key: td.key, curve, mat, pulse, pulseMat, baseColor: td.color, speed: 0.42 + idx * 0.05, offset: idx * 0.21 };
        });

        // Framing helper so central rig clears left editorial & right telemetry panel on desktop
        function frameCamera(width, height) {
          const desktopWide = width > 980;
          camera.aspect = width / height;
          camera.position.set(0, desktopWide ? 3.55 : 3.75, desktopWide ? 5.35 : 5.65);
          camera.lookAt(0, 0.22, 0);
          camera.updateProjectionMatrix();
          rigPivot.position.set(desktopWide ? -0.06 : 0, desktopWide ? -0.14 : -0.05, 0);
        }
        frameCamera(w, h);

        // Raycaster + Smooth Pointer Orbit
        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        let dragging = false;
        let dragDist = 0;
        let lastX = 0;
        let lastY = 0;

        const updateNdc = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
        };

        const onPointerDown = (e) => {
          dragging = true;
          viewState.dragging = true;
          dragDist = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          wrap.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
          updateNdc(e);
          if (dragging) {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            dragDist += Math.hypot(dx, dy);
            lastX = e.clientX;
            lastY = e.clientY;
            viewState.targetRotY = Math.max(-1.15, Math.min(1.15, viewState.targetRotY + dx * 0.007));
            viewState.targetRotX = Math.max(-0.22, Math.min(0.45, viewState.targetRotX + dy * 0.005));
            return;
          }
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
        };

        const onPointerUp = (e) => {
          if (!dragging) return;
          dragging = false;
          viewState.dragging = false;
          wrap.classList.remove('is-dragging');
          if (dragDist < 6) {
            updateNdc(e);
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitMeshes, false);
            if (hits.length && hits[0].object.userData.nodeKey) {
              selectHardwareNode(hits[0].object.userData.nodeKey);
            }
          }
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(250, r2.height);
          renderer.setSize(nw, nh);
          frameCamera(nw, nh);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          viewState.rotY += (viewState.targetRotY - viewState.rotY) * Math.min(1, dt * 6);
          viewState.rotX += (viewState.targetRotX - viewState.rotX) * Math.min(1, dt * 6);
          rigGroup.rotation.set(viewState.rotX, viewState.rotY, 0);

          const isAlert = currentScenario === 'alert';

          // Update 3D Green LED (GPIO 32), Red LED (GPIO 33) & Buzzer (GPIO 26)
          greenLedMat.emissiveIntensity = isAlert ? 0.06 : 1.35;
          greenLedMat.color.setHex(isAlert ? 0x14532d : 0x22c55e);

          const alertBlink = isAlert ? 0.85 + 0.55 * Math.sin(t * 7.5) : 0.06;
          redLedMat.emissiveIntensity = alertBlink;
          redLedMat.color.setHex(isAlert ? 0xef4444 : 0x7f1d1d);

          statusPointLight.color.setHex(isAlert ? 0xef4444 : 0x22c55e);
          statusPointLight.intensity = isAlert ? 1.55 : 1.15;

          if (isAlert) {
            const waveProg = (t * 1.35) % 1;
            buzzerRing.scale.setScalar(0.85 + waveProg * 1.35);
            buzzerRing.material.opacity = (1 - waveProg) * 0.65;
          } else {
            buzzerRing.material.opacity = 0;
          }

          lightCone.material.opacity = isAlert ? 0.28 : 0.11;

          // Rotate floating MQTT broker gently
          brokerCore.rotation.y = t * 0.55;
          brokerEdges.rotation.y = t * 0.55;
          brokerHalo.rotation.z = t * 0.35;

          // Highlight active module ring & traces
          Object.keys(focusRings).forEach((k) => {
            const targetOp = k === selectedNode ? 0.78 : 0.0;
            focusRings[k].material.opacity += (targetOp - focusRings[k].material.opacity) * Math.min(1, dt * 10);
          });

          traceObjects.forEach((tr) => {
            const highlighted = selectedNode === 'esp32' || tr.key === selectedNode;
            tr.mat.opacity = highlighted ? 0.82 : 0.24;
            if (tr.key === 'alerts') {
              tr.mat.color.setHex(isAlert ? 0xef4444 : 0x22c55e);
            }
            const u = (t * tr.speed + tr.offset) % 1;
            tr.pulse.position.copy(tr.curve.getPointAt(u));
          });

          renderer.render(scene, camera);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
        const c = wrap.querySelector('canvas');
        setupHiDpiCanvas(c, session, (width, height, ctx) => {
          ctx.clearRect(0, 0, width, height);
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(width * 0.28, height * 0.26, width * 0.44, height * 0.48);
        });
      }
    });
  }

  /* ========================================================================
     04 — PATHSNAP: Interactive Three.js 3D Route Reconstruction Lab
     ======================================================================== */
  function buildPathSnapMapTexture(THREE) {
    const W = 1024;
    const H = 1024;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#040b14';
    ctx.fillRect(0, 0, W, H);

    // Subtle river / transit channel in northeast quadrant
    ctx.fillStyle = 'rgba(14, 116, 144, 0.14)';
    ctx.beginPath();
    ctx.moveTo(740, 0);
    ctx.bezierCurveTo(790, 260, 880, 420, 1024, 560);
    ctx.lineTo(1024, 430);
    ctx.bezierCurveTo(910, 320, 845, 190, 815, 0);
    ctx.closePath();
    ctx.fill();

    // Fine survey sub-grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= W; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(W, i);
      ctx.stroke();
    }

    // Major UTM coordinate grid + ticks
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.15)';
    ctx.lineWidth = 1.5;
    for (let i = 128; i < W; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(W, i);
      ctx.stroke();
    }

    ctx.font = '500 14px monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.fillText('N 12.97° · E 77.59° LOCAL PROJECTION', 36, 44);
    ctx.fillText('CORRIDOR GRID · 100m SCALE', 36, 988);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function mountPathSnapVisual(container, project, session) {
    const stageDescriptions = {
      auto: {
        code: 'STAGE · PROGRESSIVE RECONSTRUCTION',
        desc: 'Cycling illustrative pipeline: noisy GPS points generate candidate road arcs, ML scores candidates, and HMM/Viterbi reconstructs a connected route.'
      },
      gps: {
        code: 'STAGE 01 · NOISY GPS OBSERVATIONS',
        desc: 'Raw vehicle GPS samples scatter off street centerlines due to urban multipath drift and sampling gaps.'
      },
      candidates: {
        code: 'STAGE 02 · CANDIDATE GENERATION',
        desc: 'Spatial search radius queries nearby road-network arcs around each projected GPS observation.'
      },
      classifier: {
        code: 'STAGE 03 · ML CLASSIFIER SCORING',
        desc: 'Trained classifier scores candidate road segments using spatial, geometric, and heading/temporal features.'
      },
      viterbi: {
        code: 'STAGE 04 · HMM & VITERBI DECODING',
        desc: 'Emission scores and road-connectivity transition probabilities resolve the globally consistent trajectory.'
      },
      route: {
        code: 'STAGE 05 · RECONSTRUCTED ROUTE',
        desc: 'Connected road-segment sequence served by the FastAPI backend to the evaluator interface.'
      }
    };

    let activeStage = 'auto';
    let compareMode = 'matched';

    container.innerHTML = `
      <div class="exhibit-world exhibit-pathsnap" data-world="pathsnap">
        <div class="exhibit-canvas-wrap" id="pathsnap-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D geospatial route reconstruction map"></canvas>
        </div>

        <div class="pathsnap-ui-layer">
          <!-- Top-Left Technical Geospatial Telemetry Overlay -->
          <div class="pathsnap-telemetry-hud">
            <span class="pathsnap-demo-tag">ILLUSTRATIVE GEOSPATIAL SIMULATION · NOT LIVE GPS DATA</span>
            <div class="pathsnap-coord-row">
              <span id="pathsnap-coord-readout">UTM (+240m, -110m) · 8 GPS OBS</span>
              <span class="pathsnap-seg-chip" id="pathsnap-seg-readout">ARC_104 → ARC_209</span>
            </div>
            <div class="pathsnap-compare-switch" role="group" aria-label="Compare raw GPS vs reconstructed path">
              <button type="button" class="path-cmp-btn is-active" data-path-compare="matched" aria-pressed="true">Reconstructed + Raw</button>
              <button type="button" class="path-cmp-btn" data-path-compare="raw" aria-pressed="false">Raw GPS Only</button>
            </div>
          </div>

          <!-- Bottom-Left 5-Stage Pipeline Controller -->
          <div class="pathsnap-pipeline-bar">
            <div class="pipeline-steps-row" role="group" aria-label="Map-matching pipeline stages">
              <button type="button" class="pipe-step-pill is-active" data-path-stage="auto" aria-pressed="true">Auto</button>
              <button type="button" class="pipe-step-pill" data-path-stage="gps" aria-pressed="false">1 · GPS Obs</button>
              <button type="button" class="pipe-step-pill" data-path-stage="candidates" aria-pressed="false">2 · Candidates</button>
              <button type="button" class="pipe-step-pill" data-path-stage="classifier" aria-pressed="false">3 · ML Score</button>
              <button type="button" class="pipe-step-pill" data-path-stage="viterbi" aria-pressed="false">4 · HMM/Viterbi</button>
              <button type="button" class="pipe-step-pill" data-path-stage="route" aria-pressed="false">5 · Route</button>
            </div>
            <div class="pipeline-caption-box">
              <span class="pipeline-stage-code" id="pathsnap-stage-code">${escapeHtml(stageDescriptions.auto.code)}</span>
              <p id="pathsnap-stage-desc">${escapeHtml(stageDescriptions.auto.desc)}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#pathsnap-canvas-wrap');
    const stageBtns = container.querySelectorAll('[data-path-stage]');
    const cmpBtns = container.querySelectorAll('[data-path-compare]');
    const stageCodeEl = container.querySelector('#pathsnap-stage-code');
    const stageDescEl = container.querySelector('#pathsnap-stage-desc');
    const coordEl = container.querySelector('#pathsnap-coord-readout');
    const segEl = container.querySelector('#pathsnap-seg-readout');

    function setStage(stageKey) {
      if (!stageDescriptions[stageKey]) return;
      activeStage = stageKey;
      if (stageKey !== 'auto') compareMode = 'matched';
      cmpBtns.forEach((b) => {
        const active = b.dataset.pathCompare === compareMode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      stageBtns.forEach((b) => {
        const active = b.dataset.pathStage === stageKey;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (stageCodeEl) stageCodeEl.textContent = stageDescriptions[stageKey].code;
      if (stageDescEl) stageDescEl.textContent = stageDescriptions[stageKey].desc;
    }

    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => setStage(btn.dataset.pathStage));
    });

    cmpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        compareMode = btn.dataset.pathCompare;
        cmpBtns.forEach((b) => {
          const active = b.dataset.pathCompare === compareMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      });
    });

    const camState = {
      rotY: -0.26,
      rotX: 0.0,
      targetRotY: -0.26,
      targetRotX: 0.0,
      dragging: false
    };

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(250, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D geospatial route reconstruction map');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);

        scene.add(new THREE.AmbientLight(0x94a3b8, 0.92));
        const keyLight = new THREE.DirectionalLight(0xccfbf1, 1.85);
        keyLight.position.set(-4, 6.5, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
        rimLight.position.set(5, 3, -4);
        scene.add(rimLight);

        const mapPivot = new THREE.Group();
        scene.add(mapPivot);

        const mapGroup = new THREE.Group();
        mapPivot.add(mapGroup);

        // 1. Cartographic Terrain Plane
        const mapTex = buildPathSnapMapTexture(THREE);
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(6.8, 5.2),
          new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.72, metalness: 0.15 })
        );
        ground.rotation.x = -Math.PI / 2;
        mapGroup.add(ground);

        const borderEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(6.82, 0.03, 5.22)),
          new THREE.LineBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.32 })
        );
        mapGroup.add(borderEdges);

        // 2. Urban Road Network Grid
        const xStreets = [-2.4, -1.2, 0.0, 1.2, 2.4];
        const zStreets = [-1.8, -0.9, 0.0, 0.9, 1.8];
        const roadMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.75 });

        xStreets.forEach((x) => {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 4.4), roadMat);
          strip.position.set(x, 0.01, 0);
          mapGroup.add(strip);
        });
        zStreets.forEach((z) => {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.012, 0.08), roadMat);
          strip.position.set(0, 0.01, z);
          mapGroup.add(strip);
        });

        // 3. Low-relief Extruded City Blocks between streets
        const blockMat = new THREE.MeshStandardMaterial({
          color: 0x0b1624,
          roughness: 0.65,
          metalness: 0.25,
          transparent: true,
          opacity: 0.88
        });
        for (let xi = 0; xi < xStreets.length - 1; xi++) {
          for (let zi = 0; zi < zStreets.length - 1; zi++) {
            const bx = (xStreets[xi] + xStreets[xi + 1]) * 0.5;
            const bz = (zStreets[zi] + zStreets[zi + 1]) * 0.5;
            const bh = 0.08 + ((xi * 3 + zi * 5) % 4) * 0.055;
            const bw = 0.78;
            const bd = 0.54;
            const block = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), blockMat);
            block.position.set(bx, bh * 0.5, bz);
            mapGroup.add(block);
          }
        }

        // 4. True Matched Route Waypoints along Street Network + Noisy GPS Drifts
        const routeNodes = [
          [-2.4, 1.8],
          [-2.4, 0.9],
          [-1.2, 0.9],
          [-1.2, 0.0],
          [0.0, 0.0],
          [0.0, -0.9],
          [1.2, -0.9],
          [2.4, -0.9]
        ];

        const gpsDrifts = [
          [-0.28, 0.22],
          [0.31, 0.18],
          [-0.22, -0.26],
          [-0.34, 0.24],
          [0.27, 0.29],
          [-0.29, -0.22],
          [0.19, 0.31],
          [0.26, -0.25]
        ];

        // Candidate Road Segments (Distractor nearby segments + True segments)
        const distractorSegments = [
          [[-2.4, 1.8], [-1.2, 1.8]],
          [[-2.4, 0.9], [-2.4, 0.0]],
          [[-1.2, 0.9], [0.0, 0.9]],
          [[-1.2, 0.0], [-1.2, -0.9]],
          [[0.0, 0.0], [1.2, 0.0]],
          [[0.0, -0.9], [0.0, -1.8]],
          [[1.2, -0.9], [1.2, 0.0]]
        ];

        const candGroup = new THREE.Group();
        mapGroup.add(candGroup);

        const distractorMeshes = distractorSegments.map(([a, b]) => {
          const curve = new THREE.LineCurve3(new THREE.Vector3(a[0], 0.03, a[1]), new THREE.Vector3(b[0], 0.03, b[1]));
          const mat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 });
          const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.022, 6, false), mat);
          candGroup.add(mesh);
          return { mesh, mat };
        });

        const winnerCandMeshes = [];
        for (let i = 0; i < routeNodes.length - 1; i++) {
          const a = routeNodes[i];
          const b = routeNodes[i + 1];
          const curve = new THREE.LineCurve3(new THREE.Vector3(a[0], 0.032, a[1]), new THREE.Vector3(b[0], 0.032, b[1]));
          const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
          const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.026, 6, false), mat);
          candGroup.add(mesh);
          winnerCandMeshes.push({ mesh, mat });
        }

        // Noisy GPS Pins, Search Radius Rings & Snap Drop-Lines
        const gpsGroup = new THREE.Group();
        const snapGroup = new THREE.Group();
        mapGroup.add(gpsGroup);
        mapGroup.add(snapGroup);

        const rawPoints3D = [];
        const searchRings = [];
        const snapLines = [];

        routeNodes.forEach(([rx, rz], idx) => {
          const gx = rx + gpsDrifts[idx][0];
          const gz = rz + gpsDrifts[idx][1];
          const gy = 0.28;
          rawPoints3D.push(new THREE.Vector3(gx, gy, gz));

          const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.062, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xfb7185 })
          );
          pin.position.set(gx, gy, gz);
          gpsGroup.add(pin);

          const stemGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(gx, gy, gz),
            new THREE.Vector3(gx, 0.02, gz)
          ]);
          gpsGroup.add(
            new THREE.Line(stemGeo, new THREE.LineBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.45 }))
          );

          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.35, 32),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(gx, 0.022, gz);
          gpsGroup.add(ring);
          searchRings.push(ring);

          const snapGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(gx, gy, gz),
            new THREE.Vector3(rx, 0.05, rz)
          ]);
          const snapLine = new THREE.Line(
            snapGeo,
            new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.65 })
          );
          snapGroup.add(snapLine);
          snapLines.push(snapLine);
        });

        // Raw noisy polyline
        const rawTrailMat = new THREE.LineBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.45 });
        const rawTrail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(rawPoints3D), rawTrailMat);
        gpsGroup.add(rawTrail);

        // 5. Progressive Reconstructed Route Tube + Travelling Probe
        const sharpRoutePoints = [];
        for (let i = 0; i < routeNodes.length - 1; i++) {
          const a = routeNodes[i];
          const b = routeNodes[i + 1];
          const steps = 16;
          for (let s = 0; s < steps; s++) {
            const u = s / steps;
            sharpRoutePoints.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, 0.05, a[1] + (b[1] - a[1]) * u));
          }
        }
        sharpRoutePoints.push(new THREE.Vector3(routeNodes[routeNodes.length - 1][0], 0.05, routeNodes[routeNodes.length - 1][1]));

        const routeCurve = new THREE.CatmullRomCurve3(sharpRoutePoints, false, 'catmullrom', 0.02);
        const routeTubeGeo = new THREE.TubeGeometry(routeCurve, 140, 0.042, 10, false);
        const totalIndices = routeTubeGeo.index ? routeTubeGeo.index.count : routeTubeGeo.attributes.position.count;

        const routeMat = new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.2,
          transparent: true,
          opacity: 0.95
        });
        const routeMesh = new THREE.Mesh(routeTubeGeo, routeMat);
        mapGroup.add(routeMesh);

        const vehicleProbe = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        mapGroup.add(vehicleProbe);

        function frameMap(width, height) {
          const wide = width > 980;
          camera.aspect = width / height;
          camera.position.set(0, wide ? 4.35 : 4.85, wide ? 5.25 : 5.85);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
          // Shift slightly left on wide desktop so top-right editorial has clear dark space
          mapPivot.position.set(wide ? -0.35 : 0, wide ? -0.08 : 0.05, 0);
        }
        frameMap(w, h);

        // Pointer drag orbit + live ground coordinate projection
        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hitPt = new THREE.Vector3();

        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const onPointerDown = (e) => {
          dragging = true;
          camState.dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          wrap.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;

          if (dragging) {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            camState.targetRotY = Math.max(-0.95, Math.min(0.65, camState.targetRotY + dx * 0.006));
            camState.targetRotX = Math.max(-0.2, Math.min(0.32, camState.targetRotX + dy * 0.0045));
            return;
          }

          raycaster.setFromCamera(pointerNdc, camera);
          if (raycaster.ray.intersectPlane(groundPlane, hitPt) && coordEl) {
            const ux = Math.round(hitPt.x * 180);
            const uz = Math.round(hitPt.z * 180);
            coordEl.textContent = `UTM (${ux >= 0 ? '+' : ''}${ux}m, ${uz >= 0 ? '+' : ''}${uz}m) · 8 GPS OBS`;
          }
        };

        const onPointerUp = () => {
          dragging = false;
          camState.dragging = false;
          wrap.classList.remove('is-dragging');
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(250, r2.height);
          renderer.setSize(nw, nh);
          frameMap(nw, nh);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          camState.rotY += (camState.targetRotY - camState.rotY) * Math.min(1, dt * 6);
          camState.rotX += (camState.targetRotX - camState.rotX) * Math.min(1, dt * 6);
          mapGroup.rotation.set(camState.rotX, camState.rotY, 0);

          const rawOnly = compareMode === 'raw' || activeStage === 'gps';
          const showCands = !rawOnly && (activeStage === 'auto' || activeStage === 'candidates' || activeStage === 'classifier');
          const showScored = !rawOnly && (activeStage === 'classifier' || activeStage === 'viterbi');
          const showSnaps = !rawOnly && (activeStage === 'auto' || activeStage === 'viterbi' || activeStage === 'route');
          const showRoute = !rawOnly && (activeStage === 'auto' || activeStage === 'viterbi' || activeStage === 'route');

          rawTrailMat.opacity = rawOnly ? 0.85 : 0.34;
          searchRings.forEach((ring, idx) => {
            ring.visible = activeStage === 'gps' || activeStage === 'candidates' || rawOnly;
            ring.material.opacity = 0.25 + 0.12 * Math.sin(t * 2.5 + idx);
          });

          distractorMeshes.forEach(({ mesh, mat }) => {
            mesh.visible = showCands;
            mat.opacity = activeStage === 'classifier' ? 0.16 : 0.45;
          });

          winnerCandMeshes.forEach(({ mesh, mat }) => {
            mesh.visible = showCands || showScored;
            mat.opacity = showScored ? 0.82 : 0.5;
          });

          snapGroup.visible = showSnaps;

          if (showRoute) {
            routeMesh.visible = true;
            vehicleProbe.visible = true;
            const prog = activeStage === 'route' ? 1.0 : 0.18 + ((t * 0.22) % 0.82);
            const count = Math.max(3, Math.floor((totalIndices * prog) / 3) * 3);
            routeTubeGeo.setDrawRange(0, activeStage === 'route' ? totalIndices : count);

            const probeU = activeStage === 'route' ? (t * 0.18) % 1 : prog;
            vehicleProbe.position.copy(routeCurve.getPointAt(Math.min(0.999, probeU)));

            const segNum = Math.min(7, Math.floor(probeU * 7) + 1);
            if (segEl) segEl.textContent = `SEG_0${segNum} / 07 · VITERBI`;
          } else {
            routeMesh.visible = false;
            vehicleProbe.visible = false;
            if (segEl) segEl.textContent = rawOnly ? 'RAW UNMATCHED DRIFT' : 'SCORING CANDIDATE ARCS';
          }

          renderer.render(scene, camera);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
      }
    });
  }

  /* ========================================================================
     05 — STUDENT RECORD SYSTEM: Three.js Layered Architecture & Desktop Console
     ======================================================================== */
  function buildSrsLayerTexture(THREE, code, title) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0d1526';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = 'rgba(96, 165, 250, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 488, 232);

    ctx.font = '600 20px monospace';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText(code, 34, 62);

    ctx.font = '600 26px sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(title, 34, 112);

    // Subtle index bars
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.fillRect(34, 152, 280, 10);
    ctx.fillRect(34, 174, 190, 10);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function mountStudentRecordsVisual(container, project, session) {
    const archLayers = [
      {
        id: 'ui',
        num: 'L1',
        code: 'LAYER 01 · PRESENTATION',
        title: 'User Interface',
        desc: 'Presents role-aware desktop menus, record forms, search queries, academic reports, and validation prompts.'
      },
      {
        id: 'app',
        num: 'L2',
        code: 'LAYER 02 · LOGIC & RBAC',
        title: 'Application Services & Auth',
        desc: 'Enforces authenticateUser() & RBAC permissions across Student, Subject, Grade, Attendance, and Search services.'
      },
      {
        id: 'data',
        num: 'L3',
        code: 'LAYER 03 · VALIDATION',
        title: 'Data Management',
        desc: 'Validates required fields, duplicate IDs, and student–subject–grade referential consistency before storage.'
      },
      {
        id: 'store',
        num: 'L4',
        code: 'LAYER 04 · PERSISTENCE',
        title: 'Persistent Storage (DBMS)',
        desc: 'Specified data stores for Student, Subject, Grade, Attendance, User Account, and 5-year Audit records.'
      }
    ];

    const roleConfigs = {
      admin: {
        label: 'Administrator',
        scopeNote: 'Full controlled access: student records, subjects, grades, attendance & user accounts.',
        perms: [
          { name: 'addStudent()', allowed: true },
          { name: 'updateGradeAttendance()', allowed: true },
          { name: 'User Account Admin', allowed: true },
          { name: 'Audit Log Review', allowed: true }
        ],
        selfOnly: false
      },
      faculty: {
        label: 'Faculty / Teacher',
        scopeNote: 'Academic access: enter/update grades & attendance and retrieve permitted student records.',
        perms: [
          { name: 'updateGradeAttendance()', allowed: true },
          { name: 'Search & Academic Reports', allowed: true },
          { name: 'User Account Admin', allowed: false },
          { name: 'System Configuration', allowed: false }
        ],
        selfOnly: false
      },
      staff: {
        label: 'Authorized Staff',
        scopeNote: 'Registry access: search, view, and update permitted student records; out-of-scope grade/admin locked.',
        perms: [
          { name: 'addStudent() / Update Info', allowed: true },
          { name: 'Search & Reports', allowed: true },
          { name: 'Unassigned Grade Mod', allowed: false },
          { name: 'User Account Admin', allowed: false }
        ],
        selfOnly: false
      },
      student: {
        label: 'Student',
        scopeNote: 'Restricted self-view (SRS-SR-005): read-only access to own record only; all modifications blocked.',
        perms: [
          { name: 'View Own Record', allowed: true },
          { name: 'Modify Grades / Attendance', allowed: false },
          { name: 'View Other Students', allowed: false },
          { name: 'User Account Admin', allowed: false }
        ],
        selfOnly: true
      }
    };

    // 100% fictional demonstration records
    const fictionalRecords = [
      { id: 'STU-2401', name: 'Aarav Kulkarni', dept: 'CSE', sem: '04', cgpa: '8.82', att: '92%', store: 'Student + Grade + Attendance Stores' },
      { id: 'STU-2402', name: 'Diya Menon', dept: 'ECE', sem: '04', cgpa: '9.14', att: '95%', store: 'Student + Subject + Grade Stores' },
      { id: 'STU-2403', name: 'Rohan Deshmukh', dept: 'CSE', sem: '06', cgpa: '8.45', att: '88%', store: 'Student + Attendance + Audit Stores' },
      { id: 'STU-2404', name: 'Meera Nair', dept: 'ME', sem: '02', cgpa: '8.96', att: '94%', store: 'Student + Subject + Grade Stores' }
    ];

    let selectedLayer = 'ui';
    let selectedRole = 'admin';
    let selectedDept = 'ALL';
    let selectedRecordId = 'STU-2401';

    container.innerHTML = `
      <div class="exhibit-world exhibit-srs" data-world="student-records">
        <div class="exhibit-canvas-wrap" id="srs-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D four-layer software architecture stack"></canvas>
        </div>

        <div class="srs-ui-layer">
          <!-- Bottom-Left 4-Layer Architecture Selector -->
          <div class="srs-arch-dock">
            <div class="srs-layer-buttons" role="group" aria-label="Inspect SADS layered architecture">
              ${archLayers
                .map(
                  (l, idx) => `
                  <button type="button" class="srs-layer-btn ${idx === 0 ? 'is-selected' : ''}" data-srs-layer="${l.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
                    <span>${l.num}</span> ${escapeHtml(l.title)}
                  </button>
                `
                )
                .join('')}
            </div>
            <div class="srs-arch-readout">
              <span class="srs-arch-code" id="srs-arch-code">${escapeHtml(archLayers[0].code)}</span>
              <p id="srs-arch-desc">${escapeHtml(archLayers[0].desc)}</p>
            </div>
          </div>

          <!-- Right-Side Desktop Records & RBAC Console -->
          <aside class="srs-console-window" aria-label="Conceptual Student Record System desktop console">
            <div class="srs-win-topbar">
              <span class="srs-win-title">STUDENT RECORD SYSTEM · SADS DESIGN MODEL</span>
              <span class="srs-fictional-badge">FICTIONAL DEMO DATA</span>
            </div>

            <div class="srs-role-bar" role="tablist" aria-label="Role-Based Access Control preview">
              <button type="button" class="srs-role-tab is-active" role="tab" aria-selected="true" data-srs-role="admin">Admin</button>
              <button type="button" class="srs-role-tab" role="tab" aria-selected="false" data-srs-role="faculty">Faculty</button>
              <button type="button" class="srs-role-tab" role="tab" aria-selected="false" data-srs-role="staff">Staff</button>
              <button type="button" class="srs-role-tab" role="tab" aria-selected="false" data-srs-role="student">Student</button>
            </div>

            <p class="srs-role-scope" id="srs-role-scope">${escapeHtml(roleConfigs.admin.scopeNote)}</p>

            <div class="srs-perms-grid" id="srs-perms-grid"></div>

            <div class="srs-filter-row" id="srs-filter-row">
              <span class="srs-table-heading">Fictional Student Directory</span>
              <div class="srs-dept-pills" role="group" aria-label="Filter fictional records by department">
                <button type="button" class="srs-dept-btn is-active" data-srs-dept="ALL">All</button>
                <button type="button" class="srs-dept-btn" data-srs-dept="CSE">CSE</button>
                <button type="button" class="srs-dept-btn" data-srs-dept="ECE">ECE</button>
                <button type="button" class="srs-dept-btn" data-srs-dept="ME">ME</button>
              </div>
            </div>

            <div class="srs-records-table-wrap">
              <table class="srs-records-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student (Fictional)</th>
                    <th>Dept</th>
                    <th>CGPA</th>
                    <th>Att.</th>
                  </tr>
                </thead>
                <tbody id="srs-records-tbody"></tbody>
              </table>
            </div>

            <div class="srs-schema-footer" id="srs-schema-footer">
              <span>DATA STORE TRACE</span>
              <code id="srs-trace-code">STU-2401 → Student + Grade + Attendance Stores</code>
            </div>
          </aside>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#srs-canvas-wrap');
    const layerBtns = container.querySelectorAll('[data-srs-layer]');
    const archCodeEl = container.querySelector('#srs-arch-code');
    const archDescEl = container.querySelector('#srs-arch-desc');

    const roleTabs = container.querySelectorAll('[data-srs-role]');
    const roleScopeEl = container.querySelector('#srs-role-scope');
    const permsGridEl = container.querySelector('#srs-perms-grid');
    const deptBtns = container.querySelectorAll('[data-srs-dept]');
    const filterRowEl = container.querySelector('#srs-filter-row');
    const tbodyEl = container.querySelector('#srs-records-tbody');
    const traceCodeEl = container.querySelector('#srs-trace-code');

    function setLayer(layerId) {
      const layer = archLayers.find((l) => l.id === layerId);
      if (!layer) return;
      selectedLayer = layerId;
      layerBtns.forEach((b) => {
        const active = b.dataset.srsLayer === layerId;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (archCodeEl) archCodeEl.textContent = layer.code;
      if (archDescEl) archDescEl.textContent = layer.desc;
    }

    function renderConsoleState() {
      const rc = roleConfigs[selectedRole];
      if (!rc) return;

      if (roleScopeEl) roleScopeEl.textContent = rc.scopeNote;
      if (permsGridEl) {
        permsGridEl.innerHTML = rc.perms
          .map(
            (p) => `
            <span class="srs-perm-chip ${p.allowed ? 'is-allowed' : 'is-locked'}">
              ${p.allowed ? '✓' : '✕'} ${escapeHtml(p.name)}
            </span>
          `
          )
          .join('');
      }

      if (filterRowEl) {
        filterRowEl.style.opacity = rc.selfOnly ? '0.55' : '1';
      }

      const visibleRows = rc.selfOnly
        ? fictionalRecords.slice(0, 1)
        : selectedDept === 'ALL'
          ? fictionalRecords
          : fictionalRecords.filter((r) => r.dept === selectedDept);

      if (!visibleRows.some((r) => r.id === selectedRecordId) && visibleRows.length) {
        selectedRecordId = visibleRows[0].id;
      }

      if (tbodyEl) {
        tbodyEl.innerHTML = visibleRows
          .map(
            (r) => `
            <tr class="${r.id === selectedRecordId ? 'is-selected' : ''}" data-srs-row="${r.id}" tabindex="0">
              <td><code>${escapeHtml(r.id)}</code></td>
              <td>${escapeHtml(r.name)}</td>
              <td>${escapeHtml(r.dept)}</td>
              <td>${escapeHtml(r.cgpa)}</td>
              <td>${escapeHtml(r.att)}</td>
            </tr>
          `
          )
          .join('');

        tbodyEl.querySelectorAll('[data-srs-row]').forEach((tr) => {
          const selectRow = () => {
            selectedRecordId = tr.dataset.srsRow;
            const rec = fictionalRecords.find((item) => item.id === selectedRecordId);
            if (rec && traceCodeEl) {
              traceCodeEl.textContent = `${rec.id} → ${rec.store}`;
            }
            setLayer('store');
            renderConsoleState();
          };
          tr.addEventListener('click', selectRow);
          tr.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              selectRow();
            }
          });
        });
      }

      const activeRec = fictionalRecords.find((item) => item.id === selectedRecordId) || visibleRows[0];
      if (activeRec && traceCodeEl) {
        traceCodeEl.textContent = `${activeRec.id} → ${activeRec.store}`;
      }
    }

    layerBtns.forEach((btn) => {
      btn.addEventListener('click', () => setLayer(btn.dataset.srsLayer));
    });

    roleTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        selectedRole = tab.dataset.srsRole;
        roleTabs.forEach((t) => {
          const active = t.dataset.srsRole === selectedRole;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        setLayer('app');
        renderConsoleState();
      });
    });

    deptBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDept = btn.dataset.srsDept;
        deptBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.srsDept === selectedDept));
        setLayer('data');
        renderConsoleState();
      });
    });

    renderConsoleState();

    // Three.js 3D Layered Architecture Stack
    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(250, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', '3D layered software architecture stack');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);

        scene.add(new THREE.AmbientLight(0x94a3b8, 0.95));
        const keyLight = new THREE.DirectionalLight(0xdbeafe, 1.9);
        keyLight.position.set(3, 5, 5);
        scene.add(keyLight);
        const accentLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
        accentLight.position.set(-4, 2, -3);
        scene.add(accentLight);

        const stackPivot = new THREE.Group();
        scene.add(stackPivot);

        const stackGroup = new THREE.Group();
        stackGroup.rotation.set(0.22, -0.48, 0);
        stackPivot.add(stackGroup);

        const slabSpecs = [
          { id: 'ui', y: 0.96, code: 'LAYER 01 · UI', label: 'User Interface' },
          { id: 'app', y: 0.32, code: 'LAYER 02 · LOGIC & RBAC', label: 'Application Services' },
          { id: 'data', y: -0.32, code: 'LAYER 03 · VALIDATION', label: 'Data Management' },
          { id: 'store', y: -0.96, code: 'LAYER 04 · DBMS', label: 'Persistent Storage' }
        ];

        const slabs = [];
        const hitBoxes = [];

        slabSpecs.forEach((sp) => {
          const g = new THREE.Group();
          g.position.y = sp.y;
          stackGroup.add(g);

          const topTex = buildSrsLayerTexture(THREE, sp.code, sp.label);
          const sideMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            roughness: 0.35,
            metalness: 0.45,
            transparent: true,
            opacity: 0.9
          });
          const topMat = new THREE.MeshStandardMaterial({
            map: topTex,
            roughness: 0.4,
            metalness: 0.25
          });

          const boxGeo = new THREE.BoxGeometry(1.95, 0.14, 1.28);
          const mesh = new THREE.Mesh(boxGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
          mesh.userData = { layerId: sp.id };
          g.add(mesh);
          hitBoxes.push(mesh);

          const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(boxGeo),
            new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.42 })
          );
          g.add(edges);

          slabs.push({ id: sp.id, group: g, baseY: sp.y, edges, sideMat });
        });

        // Vertical data-bus pillars & flowing record tokens
        const busOffsets = [
          [-0.78, -0.48],
          [0.78, -0.48],
          [-0.78, 0.48],
          [0.78, 0.48]
        ];
        const tokens = [];
        busOffsets.forEach(([bx, bz], idx) => {
          const rod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 2.05, 8),
            new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.28 })
          );
          rod.position.set(bx, 0, bz);
          stackGroup.add(rod);

          const tok = new THREE.Mesh(
            new THREE.SphereGeometry(0.036, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0x93c5fd })
          );
          tok.position.set(bx, 0, bz);
          stackGroup.add(tok);
          tokens.push({ mesh: tok, offset: idx * 0.25 });
        });

        function frameStack(width, height) {
          const wide = width > 980;
          camera.aspect = width / height;
          camera.position.set(0, wide ? 0.55 : 0.7, wide ? 5.15 : 5.45);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
          stackPivot.position.set(wide ? -0.26 : 0, wide ? 0.04 : 0.02, 0);
        }
        frameStack(w, h);

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        let dragging = false;
        let dragDist = 0;
        let lastX = 0;
        let targetRotY = -0.48;
        let curRotY = -0.48;

        const onPointerDown = (e) => {
          dragging = true;
          dragDist = 0;
          lastX = e.clientX;
          wrap.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;

          if (dragging) {
            const dx = e.clientX - lastX;
            dragDist += Math.abs(dx);
            lastX = e.clientX;
            targetRotY = Math.max(-1.05, Math.min(0.25, targetRotY + dx * 0.007));
            return;
          }

          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitBoxes, false);
          renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
        };

        const onPointerUp = (e) => {
          if (!dragging) return;
          dragging = false;
          wrap.classList.remove('is-dragging');
          if (dragDist < 6) {
            const r = renderer.domElement.getBoundingClientRect();
            pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
            pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitBoxes, false);
            if (hits.length && hits[0].object.userData.layerId) {
              setLayer(hits[0].object.userData.layerId);
            }
          }
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(250, r2.height);
          renderer.setSize(nw, nh);
          frameStack(nw, nh);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          curRotY += (targetRotY - curRotY) * Math.min(1, dt * 6);
          stackGroup.rotation.y = curRotY;

          slabs.forEach((s) => {
            const active = s.id === selectedLayer;
            const targetX = active ? 0.18 : 0;
            s.group.position.x += (targetX - s.group.position.x) * Math.min(1, dt * 8);
            s.edges.material.opacity = active ? 0.98 : 0.32;
            s.edges.material.color.setHex(active ? 0x60a5fa : 0x475569);
          });

          tokens.forEach((tk, idx) => {
            const u = (t * 0.35 + tk.offset) % 1;
            tk.mesh.position.y = 0.95 - u * 1.9;
            if (idx % 2 === 1) tk.mesh.position.y = -0.95 + u * 1.9;
          });

          renderer.render(scene, camera);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
      }
    });
  }

  /* ========================================================================
     06 — CAMPUSTRADE: Three.js 3D Digital Campus Marketplace Atrium
     ======================================================================== */
  function buildCampusCardTexture(THREE, item) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 480;
    const ctx = c.getContext('2d');

    // Deep charcoal storefront card base
    const grad = ctx.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, '#161527');
    grad.addColorStop(1, '#0c0b16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 384, 480);

    // Subtle border frame
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.34)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 364, 460);

    // Upper product preview bay
    ctx.fillStyle = item.bayBg;
    ctx.fillRect(26, 26, 332, 206);

    // Category pill
    ctx.fillStyle = 'rgba(12, 11, 22, 0.78)';
    ctx.fillRect(40, 40, 138, 32);
    ctx.font = '600 15px monospace';
    ctx.fillStyle = item.accentHex;
    ctx.fillText(item.category.toUpperCase(), 52, 61);

    // Condition badge
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fillRect(244, 40, 100, 32);
    ctx.font = '600 14px monospace';
    ctx.fillStyle = '#fcd34d';
    ctx.fillText(item.condition.toUpperCase(), 255, 61);

    // Clean geometric product emblem in center of preview bay
    ctx.save();
    ctx.translate(192, 144);
    ctx.strokeStyle = item.accentHex;
    ctx.fillStyle = item.accentHex;
    ctx.lineWidth = 5;
    if (item.icon === 'book') {
      ctx.strokeRect(-44, -32, 42, 64);
      ctx.strokeRect(2, -32, 42, 64);
      ctx.beginPath();
      ctx.moveTo(-28, -12);
      ctx.lineTo(-14, -12);
      ctx.moveTo(14, -12);
      ctx.lineTo(28, -12);
      ctx.stroke();
    } else if (item.icon === 'calc') {
      ctx.strokeRect(-34, -42, 68, 84);
      ctx.fillRect(-22, -30, 44, 18);
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillRect(-22 + col * 17, -2 + r * 17, 10, 10);
        }
      }
    } else if (item.icon === 'bag') {
      ctx.strokeRect(-34, -26, 68, 66);
      ctx.beginPath();
      ctx.arc(0, -26, 16, Math.PI, 0);
      ctx.stroke();
      ctx.strokeRect(-20, 4, 40, 22);
    } else if (item.icon === 'audio') {
      ctx.beginPath();
      ctx.arc(0, -4, 36, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(-42, -6, 14, 34);
      ctx.fillRect(28, -6, 14, 34);
    } else if (item.icon === 'notes') {
      ctx.strokeRect(-32, -38, 64, 76);
      ctx.beginPath();
      ctx.moveTo(-18, -16);
      ctx.lineTo(18, -16);
      ctx.moveTo(-18, 2);
      ctx.lineTo(18, 2);
      ctx.moveTo(-18, 20);
      ctx.lineTo(8, 20);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.lineTo(26, -12);
      ctx.lineTo(14, -36);
      ctx.lineTo(-14, -36);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 32);
      ctx.moveTo(-24, 32);
      ctx.lineTo(24, 32);
      ctx.stroke();
    }
    ctx.restore();

    // Title (2 lines)
    ctx.font = '600 24px sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(item.shortLine1, 28, 280);
    if (item.shortLine2) {
      ctx.fillText(item.shortLine2, 28, 312);
    }

    // Price & Seller footer
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 368);
    ctx.lineTo(356, 368);
    ctx.stroke();

    ctx.font = '700 30px monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`Rs.${item.price}`, 28, 418);

    ctx.font = '500 16px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`#${item.id} · ${item.seller}`, 225, 416);

    ctx.font = '500 13px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('PG ITEM + MONGO DOC', 28, 450);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildCampusVaultTexture(THREE, title, sub, accent) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0f1021';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 488, 232);

    ctx.font = '700 24px monospace';
    ctx.fillStyle = accent;
    ctx.fillText(title, 34, 88);

    ctx.font = '500 19px monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(sub, 34, 144);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.fillRect(34, 182, 320, 10);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function mountCampusTradeVisual(container, project, session) {
    // Grounded in Progamer24/CampusTrade-DBMS-Project sample listings & hybrid schema
    const catalog = [
      {
        id: 1,
        title: 'Engineering Mathematics Textbook',
        shortLine1: 'Engineering Math',
        shortLine2: 'Textbook',
        category: 'Books',
        condition: 'Good',
        price: '450',
        seller: 'Aarav',
        icon: 'book',
        bayBg: 'rgba(99, 102, 241, 0.16)',
        accentHex: '#a5b4fc',
        pgRow: 'items.id=1 · price=450.00 · status="Active"',
        mongoDoc: 'postgresItemId: 1 · subject/edition tags + peer notes'
      },
      {
        id: 2,
        title: 'Scientific Calculator',
        shortLine1: 'Scientific',
        shortLine2: 'Calculator',
        category: 'Electronics',
        condition: 'Like New',
        price: '650',
        seller: 'Riya',
        icon: 'calc',
        bayBg: 'rgba(129, 140, 248, 0.18)',
        accentHex: '#c7d2fe',
        pgRow: 'items.id=2 · price=650.00 · status="Active"',
        mongoDoc: 'postgresItemId: 2 · model specs, case included, reviews'
      },
      {
        id: 3,
        title: 'Canvas Backpack',
        shortLine1: 'Canvas Campus',
        shortLine2: 'Backpack',
        category: 'Accessories',
        condition: 'Good',
        price: '800',
        seller: 'Meera',
        icon: 'bag',
        bayBg: 'rgba(245, 158, 11, 0.15)',
        accentHex: '#fcd34d',
        pgRow: 'items.id=3 · price=800.00 · status="Active"',
        mongoDoc: 'postgresItemId: 3 · sleeve dimensions, fabric care, rating'
      },
      {
        id: 4,
        title: 'Wireless Headphones',
        shortLine1: 'Wireless',
        shortLine2: 'Headphones',
        category: 'Electronics',
        condition: 'Good',
        price: '1,200',
        seller: 'Kabir',
        icon: 'audio',
        bayBg: 'rgba(99, 102, 241, 0.18)',
        accentHex: '#a5b4fc',
        pgRow: 'items.id=4 · price=1200.00 · status="Active"',
        mongoDoc: 'postgresItemId: 4 · battery/cable metadata & buyer feedback'
      },
      {
        id: 5,
        title: 'Field Notes Journal Set',
        shortLine1: 'Field Notes',
        shortLine2: 'Journal Set',
        category: 'Books',
        condition: 'Like New',
        price: '250',
        seller: 'Anaya',
        icon: 'notes',
        bayBg: 'rgba(245, 158, 11, 0.14)',
        accentHex: '#fde68a',
        pgRow: 'items.id=5 · price=250.00 · order_items unique lock',
        mongoDoc: 'postgresItemId: 5 · pack count, paper grid specs, review'
      },
      {
        id: 6,
        title: 'Desk Lamp',
        shortLine1: 'Adjustable Study',
        shortLine2: 'Desk Lamp',
        category: 'Accessories',
        condition: 'Fair',
        price: '550',
        seller: 'Vihaan',
        icon: 'lamp',
        bayBg: 'rgba(129, 140, 248, 0.15)',
        accentHex: '#c7d2fe',
        pgRow: 'items.id=6 · price=550.00 · status="Active"',
        mongoDoc: 'postgresItemId: 6 · warm-light bulb & neck specs'
      }
    ];

    let activeCat = 'All';
    let selectedId = 1;

    container.innerHTML = `
      <div class="exhibit-world exhibit-campustrade" data-world="campustrade">
        <div class="exhibit-canvas-wrap" id="campustrade-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D CampusTrade digital marketplace showcase"></canvas>
        </div>

        <div class="campus-ui-layer">
          <!-- Top-Left Category & Storefront Filter Bar -->
          <div class="campus-discovery-bar">
            <span class="campus-collab-tag">2-PERSON COLLABORATIVE PROJECT · HYBRID POSTGRESQL + MONGODB</span>
            <div class="campus-cat-pills" role="group" aria-label="Filter campus marketplace categories">
              <button type="button" class="campus-cat-btn is-active" data-campus-cat="All" aria-pressed="true">All Items (6)</button>
              <button type="button" class="campus-cat-btn" data-campus-cat="Books" aria-pressed="false">Books</button>
              <button type="button" class="campus-cat-btn" data-campus-cat="Electronics" aria-pressed="false">Electronics</button>
              <button type="button" class="campus-cat-btn" data-campus-cat="Accessories" aria-pressed="false">Accessories</button>
            </div>
          </div>

          <!-- Right-Side Listing Preview & Polyglot Data Split Inspector -->
          <aside class="campus-inspector-panel" aria-label="CampusTrade listing and hybrid database inspector">
            <div class="campus-panel-head">
              <span class="campus-panel-eyebrow">CAMPUS STOREFRONT INSPECTOR</span>
              <span class="campus-preview-badge">SAMPLE REPO LISTINGS</span>
            </div>

            <div class="campus-item-selector" role="group" aria-label="Select sample campus listing">
              ${catalog
                .map(
                  (it) => `
                  <button type="button" class="campus-slot-btn ${it.id === 1 ? 'is-active' : ''}" data-campus-item="${it.id}" aria-pressed="${it.id === 1 ? 'true' : 'false'}">
                    #0${it.id}
                  </button>
                `
                )
                .join('')}
            </div>

            <div class="campus-selected-card">
              <div class="campus-sel-meta">
                <span class="campus-sel-cat" id="campus-sel-cat">Books · Good</span>
                <strong class="campus-sel-price" id="campus-sel-price">₹450</strong>
              </div>
              <h4 class="campus-sel-title" id="campus-sel-title">Engineering Mathematics Textbook</h4>
              <span class="campus-sel-seller" id="campus-sel-seller">Listed by Aarav · Campus Community</span>
            </div>

            <div class="campus-db-split">
              <div class="campus-db-box is-pg">
                <span class="db-box-tag">POSTGRESQL · AUTHORITATIVE SQL</span>
                <code id="campus-pg-code">items.id=1 · price=450.00 · status="Active"</code>
              </div>
              <div class="campus-db-box is-mongo">
                <span class="db-box-tag">MONGODB · FLEXIBLE COMPANION</span>
                <code id="campus-mongo-code">postgresItemId: 1 · subject/edition tags + peer notes</code>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#campustrade-canvas-wrap');
    const catBtns = container.querySelectorAll('[data-campus-cat]');
    const slotBtns = container.querySelectorAll('[data-campus-item]');
    const selCatEl = container.querySelector('#campus-sel-cat');
    const selPriceEl = container.querySelector('#campus-sel-price');
    const selTitleEl = container.querySelector('#campus-sel-title');
    const selSellerEl = container.querySelector('#campus-sel-seller');
    const pgCodeEl = container.querySelector('#campus-pg-code');
    const mongoCodeEl = container.querySelector('#campus-mongo-code');

    function syncInspectorUI() {
      const item = catalog.find((c) => c.id === selectedId) || catalog[0];
      if (selCatEl) selCatEl.textContent = `${item.category} · ${item.condition}`;
      if (selPriceEl) selPriceEl.textContent = `₹${item.price}`;
      if (selTitleEl) selTitleEl.textContent = item.title;
      if (selSellerEl) selSellerEl.textContent = `Listed by ${item.seller} · Campus Exchange`;
      if (pgCodeEl) pgCodeEl.textContent = item.pgRow;
      if (mongoCodeEl) mongoCodeEl.textContent = item.mongoDoc;

      slotBtns.forEach((b) => {
        const idNum = Number(b.dataset.campusItem);
        const rec = catalog.find((c) => c.id === idNum);
        const inFilter = activeCat === 'All' || (rec && rec.category === activeCat);
        const active = idNum === selectedId;
        b.classList.toggle('is-active', active);
        b.classList.toggle('is-muted', !inFilter);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.campusCat;
        catBtns.forEach((b) => {
          const active = b.dataset.campusCat === activeCat;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const matching = activeCat === 'All' ? catalog : catalog.filter((c) => c.category === activeCat);
        if (matching.length && !matching.some((c) => c.id === selectedId)) {
          selectedId = matching[0].id;
        }
        syncInspectorUI();
      });
    });

    slotBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = Number(btn.dataset.campusItem);
        syncInspectorUI();
      });
    });

    syncInspectorUI();

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(250, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', '3D CampusTrade marketplace atrium and hybrid database vaults');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(37, w / h, 0.1, 100);

        scene.add(new THREE.AmbientLight(0xdbeafe, 0.98));
        const warmKey = new THREE.DirectionalLight(0xfef3c7, 1.75);
        warmKey.position.set(3.5, 5.5, 4.5);
        scene.add(warmKey);
        const indigoRim = new THREE.DirectionalLight(0x818cf8, 1.35);
        indigoRim.position.set(-4.5, 3.0, -3.0);
        scene.add(indigoRim);

        const stagePivot = new THREE.Group();
        scene.add(stagePivot);

        const atriumGroup = new THREE.Group();
        stagePivot.add(atriumGroup);

        // 1. Brushed Charcoal Atrium Platform + Subtle Rings
        const baseDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(2.35, 2.48, 0.08, 64),
          new THREE.MeshStandardMaterial({ color: 0x0d0d1a, roughness: 0.55, metalness: 0.35 })
        );
        baseDisc.position.y = -1.08;
        atriumGroup.add(baseDisc);

        const outerHalo = new THREE.Mesh(
          new THREE.RingGeometry(2.28, 2.33, 64),
          new THREE.MeshBasicMaterial({ color: 0x818cf8, side: THREE.DoubleSide, transparent: true, opacity: 0.34 })
        );
        outerHalo.rotation.x = -Math.PI / 2;
        outerHalo.position.y = -1.035;
        atriumGroup.add(outerHalo);

        const innerHalo = new THREE.Mesh(
          new THREE.RingGeometry(1.42, 1.45, 64),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.28 })
        );
        innerHalo.rotation.x = -Math.PI / 2;
        innerHalo.position.y = -1.034;
        atriumGroup.add(innerHalo);

        // 2. Dual Database Plinths (PostgreSQL Left, MongoDB Right)
        const vaultSideMat = new THREE.MeshStandardMaterial({ color: 0x131326, roughness: 0.38, metalness: 0.45 });

        const pgTex = buildCampusVaultTexture(THREE, 'POSTGRESQL VAULT', 'users · items · orders', '#818cf8');
        const pgGeo = new THREE.BoxGeometry(1.42, 0.2, 0.86);
        const pgTopMat = new THREE.MeshStandardMaterial({ map: pgTex, roughness: 0.38, metalness: 0.22 });
        const pgMesh = new THREE.Mesh(pgGeo, [vaultSideMat, vaultSideMat, pgTopMat, vaultSideMat, vaultSideMat, vaultSideMat]);
        pgMesh.position.set(-0.88, -0.92, 0.26);
        atriumGroup.add(pgMesh);
        const pgEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(pgGeo),
          new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.68 })
        );
        pgMesh.add(pgEdges);

        const mgTex = buildCampusVaultTexture(THREE, 'MONGODB COMPANION', 'postgresItemId · reviews', '#f59e0b');
        const mgGeo = new THREE.BoxGeometry(1.42, 0.2, 0.86);
        const mgTopMat = new THREE.MeshStandardMaterial({ map: mgTex, roughness: 0.38, metalness: 0.22 });
        const mgMesh = new THREE.Mesh(mgGeo, [vaultSideMat, vaultSideMat, mgTopMat, vaultSideMat, vaultSideMat, vaultSideMat]);
        mgMesh.position.set(0.88, -0.92, 0.26);
        atriumGroup.add(mgMesh);
        const mgEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(mgGeo),
          new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.68 })
        );
        mgMesh.add(mgEdges);

        // 3. Floating 3D Storefront Product Display Cards in Spatial Arc
        const cardsArcGroup = new THREE.Group();
        atriumGroup.add(cardsArcGroup);

        const cardNodes = [];
        const hitMeshes = [];
        const arcAngles = [-1.18, -0.71, -0.24, 0.24, 0.71, 1.18];
        const arcRadius = 1.95;

        catalog.forEach((item, idx) => {
          const holder = new THREE.Group();
          const ang = arcAngles[idx];
          const bx = Math.sin(ang) * arcRadius;
          const bz = -Math.cos(ang) * 0.95 + 0.15;
          const by = 0.28 + (idx % 2 === 0 ? 0.08 : -0.05);
          holder.position.set(bx, by, bz);
          holder.rotation.y = -ang * 0.52;
          cardsArcGroup.add(holder);

          const frontTex = buildCampusCardTexture(THREE, item);
          const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x151426,
            roughness: 0.32,
            metalness: 0.42,
            transparent: true,
            opacity: 0.96
          });
          const faceMat = new THREE.MeshStandardMaterial({
            map: frontTex,
            roughness: 0.34,
            metalness: 0.15,
            transparent: true,
            opacity: 0.98
          });

          const cardGeo = new THREE.BoxGeometry(0.82, 1.04, 0.055);
          const cardMesh = new THREE.Mesh(cardGeo, [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]);
          cardMesh.userData = { itemId: item.id };
          holder.add(cardMesh);
          hitMeshes.push(cardMesh);

          const trimEdges = new THREE.LineSegments(
            new THREE.EdgesGeometry(cardGeo),
            new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.52 })
          );
          holder.add(trimEdges);

          cardNodes.push({
            id: item.id,
            category: item.category,
            holder,
            basePos: new THREE.Vector3(bx, by, bz),
            faceMat,
            bodyMat,
            trimEdges
          });
        });

        // 4. Dual Data Stream Conduits from Active Product Tile to PostgreSQL & MongoDB Vaults
        let activeBridgeId = -1;
        let pgTube = null;
        let mgTube = null;
        let pgCurve = null;
        let mgCurve = null;

        const pgPulse = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0xa5b4fc })
        );
        const mgPulse = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0xfcd34d })
        );
        atriumGroup.add(pgPulse);
        atriumGroup.add(mgPulse);

        function rebuildDataBridges(itemId) {
          const targetNode = cardNodes.find((n) => n.id === itemId) || cardNodes[0];
          if (!targetNode) return;
          activeBridgeId = targetNode.id;

          if (pgTube) {
            atriumGroup.remove(pgTube);
            pgTube.geometry.dispose();
            pgTube.material.dispose();
          }
          if (mgTube) {
            atriumGroup.remove(mgTube);
            mgTube.geometry.dispose();
            mgTube.material.dispose();
          }

          const startPt = targetNode.basePos.clone().add(new THREE.Vector3(0, -0.48, 0.05));
          const pgEnd = new THREE.Vector3(-0.88, -0.8, 0.26);
          const mgEnd = new THREE.Vector3(0.88, -0.8, 0.26);

          pgCurve = new THREE.CatmullRomCurve3([
            startPt,
            new THREE.Vector3((startPt.x - 0.88) * 0.5, -0.42, 0.32),
            pgEnd
          ]);
          mgCurve = new THREE.CatmullRomCurve3([
            startPt,
            new THREE.Vector3((startPt.x + 0.88) * 0.5, -0.42, 0.32),
            mgEnd
          ]);

          pgTube = new THREE.Mesh(
            new THREE.TubeGeometry(pgCurve, 24, 0.016, 8, false),
            new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.65 })
          );
          mgTube = new THREE.Mesh(
            new THREE.TubeGeometry(mgCurve, 24, 0.016, 8, false),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })
          );
          atriumGroup.add(pgTube);
          atriumGroup.add(mgTube);
        }

        rebuildDataBridges(selectedId);

        function frameAtrium(width, height) {
          const wide = width > 980;
          camera.aspect = width / height;
          camera.position.set(0, wide ? 0.65 : 0.78, wide ? 5.65 : 5.85);
          camera.lookAt(0, -0.15, 0);
          camera.updateProjectionMatrix();
          // Frame between left editorial/bar and right inspector
          stagePivot.position.set(wide ? 0.06 : 0, wide ? 0.36 : 0.04, 0);
        }
        frameAtrium(w, h);

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        let dragging = false;
        let dragDist = 0;
        let lastX = 0;
        let targetYaw = 0.08;
        let curYaw = 0.08;

        const onPointerDown = (e) => {
          dragging = true;
          dragDist = 0;
          lastX = e.clientX;
          wrap.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
          const r = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;

          if (dragging) {
            const dx = e.clientX - lastX;
            dragDist += Math.abs(dx);
            lastX = e.clientX;
            targetYaw = Math.max(-0.58, Math.min(0.58, targetYaw + dx * 0.006));
            return;
          }

          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
        };

        const onPointerUp = (e) => {
          if (!dragging) return;
          dragging = false;
          wrap.classList.remove('is-dragging');
          if (dragDist < 6) {
            const r = renderer.domElement.getBoundingClientRect();
            pointerNdc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
            pointerNdc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitMeshes, false);
            if (hits.length && hits[0].object.userData.itemId) {
              selectedId = hits[0].object.userData.itemId;
              syncInspectorUI();
            }
          }
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(250, r2.height);
          renderer.setSize(nw, nh);
          frameAtrium(nw, nh);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          if (activeBridgeId !== selectedId) {
            rebuildDataBridges(selectedId);
          }

          curYaw += (targetYaw - curYaw) * Math.min(1, dt * 6);
          atriumGroup.rotation.y = curYaw;

          cardNodes.forEach((cn, idx) => {
            const isSel = cn.id === selectedId;
            const inCat = activeCat === 'All' || cn.category === activeCat;
            const targetZ = cn.basePos.z + (isSel ? 0.28 : 0);
            const targetY = cn.basePos.y + (isSel ? 0.1 : Math.sin(t * 1.4 + idx) * 0.025);
            const targetScale = isSel ? 1.08 : inCat ? 0.96 : 0.84;

            cn.holder.position.z += (targetZ - cn.holder.position.z) * Math.min(1, dt * 7);
            cn.holder.position.y += (targetY - cn.holder.position.y) * Math.min(1, dt * 7);
            const s = cn.holder.scale.x + (targetScale - cn.holder.scale.x) * Math.min(1, dt * 7);
            cn.holder.scale.setScalar(s);

            cn.faceMat.opacity = inCat ? 0.98 : 0.28;
            cn.bodyMat.opacity = inCat ? 0.95 : 0.25;
            cn.trimEdges.material.color.setHex(isSel ? 0xfbbf24 : 0x818cf8);
            cn.trimEdges.material.opacity = isSel ? 0.98 : inCat ? 0.45 : 0.14;
          });

          if (pgCurve && mgCurve) {
            const u1 = (t * 0.42) % 1;
            const u2 = (t * 0.42 + 0.5) % 1;
            pgPulse.position.copy(pgCurve.getPointAt(u1));
            mgPulse.position.copy(mgCurve.getPointAt(u2));
          }

          renderer.render(scene, camera);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
      }
    });
  }

  /* ========================================================================
     07 — Ag/PPy–TiO₂ NANOCOMPOSITE RESEARCH: Scientific Materials Lab
     ======================================================================== */
  function mountTiO2Visual(container, project, session) {
    const modeDetails = {
      morphology: {
        code: 'MODE 01 · NANOCOMPOSITE MORPHOLOGY (XRD · SEM/EDS · FTIR)',
        desc: 'Anatase TiO₂ nanocrystallites (~18 nm, 2–10 wt% loading via Tulsi leaf green combustion) dispersed across a silver-decorated polypyrrole (Ag/PPy) conducting matrix.'
      },
      humidity: {
        code: 'MODE 02 · RESISTIVE HUMIDITY SENSING (13–97% RH)',
        desc: 'Illustrative moisture-interaction view: water-vapor species adsorb along Ag/PPy–TiO₂ interfaces across the investigated 13–97% relative humidity range.'
      },
      emi: {
        code: 'MODE 03 · S-BAND EMI SHIELDING INVESTIGATION (2–3 GHz)',
        desc: 'Illustrative microwave-band view: incident 2–3 GHz S-band electromagnetic wave interacting across the conductive Ag/PPy–TiO₂ composite network.'
      }
    };

    let activeMode = 'morphology';

    container.innerHTML = `
      <div class="exhibit-world exhibit-tio2" data-world="tio2">
        <div class="exhibit-canvas-wrap" id="tio2-canvas-wrap">
          <canvas class="exhibit-3d-canvas" aria-label="Interactive 3D Ag/PPy-TiO2 nanocomposite scientific visualization"></canvas>
        </div>

        <div class="tio2-ui-layer">
          <!-- Bottom-Left Characterization & Specimen Controls -->
          <div class="tio2-specimen-dock">
            <div class="tio2-char-badges" aria-label="Material characterization techniques">
              <span class="tio2-char-chip"><strong>XRD</strong> Phase</span>
              <span class="tio2-char-chip"><strong>SEM/EDS</strong> Morphology</span>
              <span class="tio2-char-chip"><strong>FTIR</strong> Bonding</span>
              <span class="tio2-char-chip"><strong>Tulsi</strong> Green Route</span>
            </div>
            <div class="tio2-stage-caption">
              <span>DRAG SPECIMEN TO INSPECT · 3D Ag/PPy–TiO₂ (~18 nm)</span>
              <div class="tio2-zoom-pair" role="group" aria-label="Specimen zoom controls">
                <button type="button" class="tio2-zoom-btn" data-tio2-zoom="in" aria-label="Zoom in specimen">+</button>
                <button type="button" class="tio2-zoom-btn" data-tio2-zoom="out" aria-label="Zoom out specimen">&minus;</button>
              </div>
            </div>
          </div>

          <!-- Right-Side Scientific Instrumentation Readout Panel -->
          <aside class="tio2-instrument-panel" aria-label="Nanocomposite research instrumentation readout">
            <div class="tio2-inst-header">
              <span class="tio2-inst-title">MATERIALS RESEARCH INSTRUMENTATION</span>
              <span class="tio2-inst-note">ILLUSTRATIVE 3D MODEL</span>
            </div>

            <div class="tio2-mode-tabs" role="group" aria-label="Select experimental investigation view">
              <button type="button" class="tio2-mode-btn is-active" data-tio2-mode="morphology" aria-pressed="true">Nanostructure</button>
              <button type="button" class="tio2-mode-btn" data-tio2-mode="humidity" aria-pressed="false">13–97% RH</button>
              <button type="button" class="tio2-mode-btn" data-tio2-mode="emi" aria-pressed="false">2–3 GHz EMI</button>
            </div>

            <div class="tio2-readout-box">
              <span class="tio2-readout-code" id="tio2-readout-code">${escapeHtml(modeDetails.morphology.code)}</span>
              <p id="tio2-readout-desc">${escapeHtml(modeDetails.morphology.desc)}</p>
            </div>

            <div class="tio2-param-grid">
              <div class="tio2-param-cell">
                <span>TiO₂ LOADING</span>
                <strong>2–10 wt% in Ag/PPy</strong>
              </div>
              <div class="tio2-param-cell">
                <span>GREEN SYNTHESIS</span>
                <strong>Tulsi Leaf Extract</strong>
              </div>
              <div class="tio2-param-cell">
                <span>HUMIDITY RANGE</span>
                <strong>13–97% RH</strong>
              </div>
              <div class="tio2-param-cell">
                <span>EMI S-BAND</span>
                <strong>2–3 GHz</strong>
              </div>
            </div>

            <div class="tio2-conf-footer">
              <span>PRESENTED · NCQTAM-2026 · REVA UNIVERSITY</span>
              <button type="button" class="tio2-deepdive-btn" id="tio2-panel-deepdive">6-Part Research Brief →</button>
            </div>
          </aside>
        </div>
      </div>
    `;

    const wrap = container.querySelector('#tio2-canvas-wrap');
    const modeBtns = container.querySelectorAll('[data-tio2-mode]');
    const zoomBtns = container.querySelectorAll('[data-tio2-zoom]');
    const codeEl = container.querySelector('#tio2-readout-code');
    const descEl = container.querySelector('#tio2-readout-desc');
    const deepDiveTrigger = container.querySelector('#tio2-panel-deepdive');

    if (deepDiveTrigger) {
      deepDiveTrigger.addEventListener('click', () => {
        const mainDetailsBtn = document.getElementById('btn-explore-details');
        if (mainDetailsBtn) mainDetailsBtn.click();
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.tio2Mode;
        if (!modeDetails[nextMode]) return;
        activeMode = nextMode;
        modeBtns.forEach((b) => {
          const active = b.dataset.tio2Mode === activeMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (codeEl) codeEl.textContent = modeDetails[activeMode].code;
        if (descEl) descEl.textContent = modeDetails[activeMode].desc;
      });
    });

    const viewState = {
      rotX: 0.24,
      rotY: 0.42,
      targetRotX: 0.24,
      targetRotY: 0.42,
      zoom: 5.05,
      targetZoom: 5.05,
      dragging: false
    };

    zoomBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = btn.dataset.tio2Zoom === 'in' ? -0.55 : 0.55;
        viewState.targetZoom = Math.max(3.6, Math.min(6.4, viewState.targetZoom + delta));
      });
    });

    loadThreeOnce().then((THREE) => {
      if (!THREE || session.isDisposed() || !wrap.isConnected) return;

      let renderer;
      let scene;
      try {
        const rect = wrap.getBoundingClientRect();
        const w = Math.max(300, rect.width);
        const h = Math.max(250, rect.height);

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.className = 'exhibit-3d-canvas';
        renderer.domElement.dataset.renderer = 'three';
        renderer.domElement.setAttribute('aria-label', '3D Ag/PPy-TiO2 nanocomposite research structure');

        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);

        scene.add(new THREE.AmbientLight(0xcbd5e1, 0.92));
        const coolKey = new THREE.DirectionalLight(0xe0f2fe, 2.05);
        coolKey.position.set(4, 5, 5);
        scene.add(coolKey);
        const silverRim = new THREE.DirectionalLight(0x94a3b8, 1.35);
        silverRim.position.set(-4, -2, 3);
        scene.add(silverRim);
        const cyanFill = new THREE.PointLight(0x38bdf8, 1.15, 9);
        cyanFill.position.set(0, 1.6, 2.2);
        scene.add(cyanFill);

        const chamberPivot = new THREE.Group();
        scene.add(chamberPivot);

        // Calibrated Laboratory Goniometer Rings
        const goniometerOuter = new THREE.Mesh(
          new THREE.TorusGeometry(1.62, 0.011, 12, 96),
          new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.42 })
        );
        goniometerOuter.rotation.x = Math.PI * 0.44;
        chamberPivot.add(goniometerOuter);

        const goniometerInner = new THREE.Mesh(
          new THREE.TorusGeometry(1.34, 0.008, 10, 84),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25 })
        );
        goniometerInner.rotation.y = Math.PI * 0.28;
        chamberPivot.add(goniometerInner);

        const specimenGroup = new THREE.Group();
        chamberPivot.add(specimenGroup);

        // 1. Polypyrrole (PPy) Conducting Polymer Matrix Fibrils
        const ppyChains = [
          [[-1.05, -0.35, -0.4], [-0.42, -0.1, 0.25], [0.22, 0.18, -0.15], [0.98, 0.42, 0.32]],
          [[-0.88, 0.52, 0.35], [-0.25, 0.22, -0.32], [0.38, -0.15, 0.28], [0.95, -0.48, -0.25]],
          [[-0.55, -0.78, 0.28], [-0.12, -0.22, -0.18], [0.18, 0.35, 0.22], [0.62, 0.82, -0.18]],
          [[-0.72, 0.12, -0.68], [-0.08, -0.05, -0.12], [0.45, 0.08, 0.52], [0.85, -0.12, 0.72]]
        ];

        const ppyMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x0f172a,
          emissiveIntensity: 0.35,
          roughness: 0.48,
          metalness: 0.38,
          transparent: true,
          opacity: 0.92
        });

        ppyChains.forEach((pts) => {
          const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
          const fibril = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.048, 10, false), ppyMat);
          specimenGroup.add(fibril);
        });

        // 2. Anatase TiO2 Faceted Nanocrystallites (~18 nm scale representation, 2-10 wt%)
        const tio2Coords = [
          [0.0, 0.04, 0.06],
          [-0.52, -0.16, 0.26],
          [0.48, 0.24, -0.18],
          [-0.28, 0.38, -0.32],
          [0.36, -0.28, 0.32],
          [-0.74, 0.26, 0.18],
          [0.72, -0.18, -0.22],
          [-0.14, -0.52, 0.12],
          [0.22, 0.58, 0.16],
          [0.52, 0.08, 0.48]
        ];

        const tio2Mat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.28,
          roughness: 0.22,
          metalness: 0.48
        });

        const tio2Crystals = [];
        const octGeo = new THREE.OctahedronGeometry(0.145, 0);
        octGeo.scale(1, 1.32, 1); // Tetragonal anatase bipyramidal habit

        tio2Coords.forEach(([x, y, z], idx) => {
          const crystalHolder = new THREE.Group();
          crystalHolder.position.set(x, y, z);
          crystalHolder.rotation.set(idx * 0.5, idx * 0.8, idx * 0.3);
          specimenGroup.add(crystalHolder);

          const mesh = new THREE.Mesh(octGeo, tio2Mat);
          crystalHolder.add(mesh);

          const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(octGeo),
            new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 })
          );
          crystalHolder.add(edges);
          tio2Crystals.push({ holder: crystalHolder, edges });
        });

        // 3. Silver (Ag) Nanoparticle Decoration along PPy-TiO2 Interfaces
        const agCoords = [
          [-0.22, -0.02, 0.14], [0.18, 0.12, -0.08], [-0.62, -0.24, 0.02],
          [0.64, 0.32, 0.08], [-0.38, 0.28, -0.12], [0.28, -0.18, 0.16],
          [-0.12, 0.42, 0.18], [0.12, -0.36, -0.14], [-0.52, 0.14, -0.45],
          [0.42, -0.04, 0.36], [-0.82, -0.28, -0.22], [0.78, 0.22, 0.24],
          [-0.32, -0.58, 0.22], [0.46, 0.62, -0.08]
        ];

        const agMat = new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          emissive: 0x64748b,
          emissiveIntensity: 0.12,
          roughness: 0.14,
          metalness: 0.92
        });
        const agGeo = new THREE.SphereGeometry(0.062, 20, 20);
        agCoords.forEach(([x, y, z]) => {
          const ag = new THREE.Mesh(agGeo, agMat);
          ag.position.set(x, y, z);
          specimenGroup.add(ag);
        });

        // 4. Mode 2 Overlay: Humidity Sensing (13-97% RH) Adsorbing H2O Micro-Droplets & Conduction Paths
        const humidityGroup = new THREE.Group();
        specimenGroup.add(humidityGroup);

        const h2oDrops = [];
        const dropGeo = new THREE.SphereGeometry(0.034, 12, 12);
        const dropMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 });
        for (let i = 0; i < 18; i++) {
          const d = new THREE.Mesh(dropGeo, dropMat);
          const angle = (i / 18) * Math.PI * 2;
          const elev = ((i % 5) - 2) * 0.28;
          humidityGroup.add(d);
          h2oDrops.push({ mesh: d, angle, elev, phase: i * 0.37 });
        }

        const condLineGeo = new THREE.BufferGeometry().setFromPoints(
          tio2Coords.map(([x, y, z]) => new THREE.Vector3(x, y, z))
        );
        const condLine = new THREE.Line(
          condLineGeo,
          new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 })
        );
        humidityGroup.add(condLine);

        // 5. Mode 3 Overlay: S-Band EMI Shielding (2-3 GHz) Incident -> Attenuated Wavefront
        const emiGroup = new THREE.Group();
        chamberPivot.add(emiGroup);

        const waveLines = [];
        const waveCount = 7;
        for (let wIdx = 0; wIdx < waveCount; wIdx++) {
          const zOff = (wIdx - (waveCount - 1) * 0.5) * 0.24;
          const pts = [];
          for (let s = 0; s <= 64; s++) {
            const x = -2.15 + (s / 64) * 4.3;
            pts.push(new THREE.Vector3(x, 0, zOff));
          }
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          const mat = new THREE.LineBasicMaterial({
            color: wIdx === 3 ? 0x38bdf8 : 0x94a3b8,
            transparent: true,
            opacity: wIdx === 3 ? 0.88 : 0.45
          });
          const line = new THREE.Line(geo, mat);
          emiGroup.add(line);
          waveLines.push({ line, geo, zOff, idx: wIdx });
        }

        const shieldPlane = new THREE.Mesh(
          new THREE.RingGeometry(0.2, 1.28, 48),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.14 })
        );
        shieldPlane.rotation.y = Math.PI / 2;
        emiGroup.add(shieldPlane);

        function frameChamber(width, height) {
          const wide = width > 980;
          camera.aspect = width / height;
          camera.position.set(0, 0.12, viewState.zoom);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();
          chamberPivot.position.set(wide ? -0.22 : 0, wide ? 0.04 : 0.02, 0);
        }
        frameChamber(w, h);

        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const onPointerDown = (e) => {
          dragging = true;
          viewState.dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          wrap.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          viewState.targetRotY += dx * 0.007;
          viewState.targetRotX = Math.max(-0.75, Math.min(0.75, viewState.targetRotX + dy * 0.006));
        };

        const onPointerUp = () => {
          dragging = false;
          viewState.dragging = false;
          wrap.classList.remove('is-dragging');
        };

        const onResize = () => {
          if (session.isDisposed() || !wrap.isConnected) return;
          const r2 = wrap.getBoundingClientRect();
          const nw = Math.max(300, r2.width);
          const nh = Math.max(250, r2.height);
          renderer.setSize(nw, nh);
          frameChamber(nw, nh);
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
        window.addEventListener('resize', onResize);

        session.onCleanup(() => {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
          window.removeEventListener('resize', onResize);
          disposeThreeScene(scene, renderer);
        });

        session.startLoop((dt, t) => {
          if (!viewState.dragging) {
            viewState.targetRotY += dt * 0.16;
          }
          viewState.rotX += (viewState.targetRotX - viewState.rotX) * Math.min(1, dt * 6);
          viewState.rotY += (viewState.targetRotY - viewState.rotY) * Math.min(1, dt * 6);
          viewState.zoom += (viewState.targetZoom - viewState.zoom) * Math.min(1, dt * 6);

          camera.position.z = viewState.zoom;
          specimenGroup.rotation.set(viewState.rotX, viewState.rotY, 0);

          humidityGroup.visible = activeMode === 'humidity';
          emiGroup.visible = activeMode === 'emi';

          tio2Mat.emissiveIntensity = activeMode === 'humidity' ? 0.52 : 0.26;
          ppyMat.emissiveIntensity = activeMode === 'emi' ? 0.6 : 0.32;

          if (activeMode === 'humidity') {
            h2oDrops.forEach((d) => {
              const prog = (t * 0.42 + d.phase) % 1;
              const rad = 1.48 - prog * 1.15;
              d.mesh.position.set(
                Math.cos(d.angle + prog * 0.6) * rad,
                d.elev * (1 - prog * 0.45),
                Math.sin(d.angle + prog * 0.6) * rad
              );
            });
          }

          if (activeMode === 'emi') {
            waveLines.forEach(({ geo, idx }) => {
              const pos = geo.attributes.position;
              for (let s = 0; s <= 64; s++) {
                const x = -2.15 + (s / 64) * 4.3;
                // Incident wave (x < -0.35) full amplitude; inside composite (-0.35..0.35) damped; transmitted (x > 0.35) strongly attenuated
                const atten = x < -0.35 ? 1.0 : x > 0.35 ? 0.16 : 1.0 - ((x + 0.35) / 0.7) * 0.84;
                const y = Math.sin(x * 5.8 - t * 4.6 + idx * 0.35) * 0.32 * atten;
                pos.setY(s, y);
              }
              pos.needsUpdate = true;
            });
          }

          renderer.render(scene, camera);
        });
      } catch (_) {
        if (renderer) disposeThreeScene(scene, renderer);
        wrap.innerHTML = '<canvas class="exhibit-3d-canvas" aria-hidden="true"></canvas>';
      }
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
          <div class="drawer-spec-pill">VERIFIED HARDWARE PINOUT · ESP32 DEVKIT</div>
          <h4>Implemented Sensor &amp; Actuator Mapping</h4>
          <div class="aero-pinout-grid">
            <div class="aero-pin-chip"><span>GPIO 4</span><strong>DHT22 (Temp &amp; Humidity)</strong></div>
            <div class="aero-pin-chip"><span>GPIO 34</span><strong>MQ-135 (Gas Sensor ADC)</strong></div>
            <div class="aero-pin-chip"><span>GPIO 35</span><strong>LDR (Light Sensor ADC)</strong></div>
            <div class="aero-pin-chip"><span>GPIO 32</span><strong>Green Status LED</strong></div>
            <div class="aero-pin-chip"><span>GPIO 33</span><strong>Red Alert LED</strong></div>
            <div class="aero-pin-chip"><span>GPIO 26</span><strong>Piezo Alert Buzzer</strong></div>
          </div>
        </div>
      `,
      pathsnap: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">COLLABORATIVE TEAM 2 PIPELINE</div>
          <h4>GPS Observations → Candidate Generation → ML Classifier → HMM / Viterbi</h4>
          <div class="aero-pinout-grid">
            <div class="aero-pin-chip"><span>LAPTOP 1 · API</span><strong>FastAPI + Model &amp; Viterbi Bridge</strong></div>
            <div class="aero-pin-chip"><span>LAPTOP 2 · UI</span><strong>React/Vite Evaluator Interface</strong></div>
            <div class="aero-pin-chip"><span>TEAMWORK</span><strong>Shared Team 2 Implementation</strong></div>
          </div>
          <figure class="detail-repo-figure">
            <img src="assets/pathsnap-trip-00000077.png" alt="PathSnap repository evaluation map comparing GPS observations, classifier-only route, and HMM predicted route on Trip 00000077" loading="lazy">
            <figcaption>Repository evaluation artifact (<code>visualisations/maps/compare_00000077.png</code>): Trip 00000077 comparing raw GPS observations, pointwise classifier segments, and HMM/Viterbi reconstructed route.</figcaption>
          </figure>
        </div>
      `,
      'student-records': `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">STANDALONE C/C++ &amp; SQLITE SECURITY · TEAM 11</div>
          <h4>Sprint 1 Authentication &amp; Traceability → Sprint 2 Security Controls &amp; Audit Logging</h4>
          <div class="aero-pinout-grid">
            <div class="aero-pin-chip"><span>PASSWORD SECURITY</span><strong>PBKDF2-HMAC-SHA256 + Per-User Salts</strong></div>
            <div class="aero-pin-chip"><span>SQLITE STORAGE</span><strong>Users, Hashes, Roles &amp; Failed Logins</strong></div>
            <div class="aero-pin-chip"><span>TRACEABILITY</span><strong>25 Functional &amp; 7 Non-Functional Reqs</strong></div>
            <div class="aero-pin-chip"><span>RBAC INTEGRATION</span><strong>Coordinated with Kojagori’s RBAC Module</strong></div>
            <div class="aero-pin-chip"><span>ACCOUNTABILITY</span><strong>User-Attributed Audit Logs &amp; Retention</strong></div>
            <div class="aero-pin-chip"><span>QUALITY &amp; WORKFLOW</span><strong>Secure Logout, Accessibility &amp; DB Perf</strong></div>
          </div>
        </div>
      `,
      campustrade: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">COLLABORATIVE TWO-PERSON HYBRID DBMS ARCHITECTURE</div>
          <h4>Next.js + TypeScript Storefront · PostgreSQL + MongoDB Split</h4>
          <div class="aero-pinout-grid">
            <div class="aero-pin-chip"><span>POSTGRESQL</span><strong>Users, Items, Orders &amp; NUMERIC(12,2)</strong></div>
            <div class="aero-pin-chip"><span>MONGODB</span><strong>postgresItemId Specs &amp; Reviews</strong></div>
            <div class="aero-pin-chip"><span>VERIFICATION</span><strong>Migration, Seed &amp; DB Test Scripts</strong></div>
          </div>
        </div>
      `,
      tio2: `
        <div class="drawer-spec-diagram">
          <div class="drawer-spec-pill">EXPERIMENTAL PARAMETERS · NCQTAM-2026 (REVA UNIVERSITY)</div>
          <h4>Ag/PPy–TiO₂ Nanocomposite Summary</h4>
          <div class="aero-pinout-grid">
            <div class="aero-pin-chip"><span>SYNTHESIS</span><strong>Tulsi Leaf Green Combustion</strong></div>
            <div class="aero-pin-chip"><span>COMPOSITION</span><strong>2–10 wt% TiO₂ in Ag/PPy</strong></div>
            <div class="aero-pin-chip"><span>CHARACTERIZATION</span><strong>XRD · SEM/EDS · FTIR</strong></div>
            <div class="aero-pin-chip"><span>HUMIDITY SENSING</span><strong>13–97% RH Resistive Range</strong></div>
            <div class="aero-pin-chip"><span>EMI SHIELDING</span><strong>2–3 GHz S-Band Investigation</strong></div>
            <div class="aero-pin-chip"><span>COLLABORATION</span><strong>3-Student Team · Faculty Mentored</strong></div>
          </div>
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
