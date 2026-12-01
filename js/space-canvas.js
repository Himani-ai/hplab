/**
 * Interactive Cosmic Space Canvas
 * Renders multi-tiered twinkling stars, hero 4-point flares, smooth RGB theme transitions,
 * shooting stars, mouse parallax, and Act-transition warp streaks.
 */
(function () {
  const canvas = document.getElementById('space-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = window.devicePixelRatio || 1;

  // Starfield parameters
  const STAR_COUNT = 200;
  const SHOOTING_STAR_COUNT = 3;
  const stars = [];
  const shootingStars = [];

  // Mouse parallax
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  // Smooth RGB theme & per-section intensity interpolation
  const themeColors = {
    cosmic: [235, 245, 255],
    warm: [254, 215, 170],
    cyan: [135, 220, 255],
    purple: [220, 185, 255],
    dusk: [244, 200, 245]
  };
  const sectionIntensities = {
    entry: 0.48,
    origin: 0.12,
    lab: 0.03,
    human: 0.12,
    signal: 0.22,
    explorer: 0.18
  };
  let currentTheme = 'cosmic';
  const currentRgb = [235, 245, 255];
  let targetRgb = themeColors.cosmic;
  let currentIntensity = sectionIntensities.entry;
  let targetIntensity = sectionIntensities.entry;

  // Scroll / Act-change starlight warp velocity
  let warpVelocity = 0;

  class Star {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -12;

      const roll = Math.random();
      if (roll < 0.72) {
        // Tier 1: distant micro-stars
        this.size = 0.35 + Math.random() * 0.5;
        this.depth = 0.15 + Math.random() * 0.27;
        this.baseAlpha = 0.16 + Math.random() * 0.32;
        this.isSparkle = false;
      } else if (roll < 0.96) {
        // Tier 2: mid-field stars
        this.size = 0.85 + Math.random() * 0.55;
        this.depth = 0.42 + Math.random() * 0.4;
        this.baseAlpha = 0.26 + Math.random() * 0.38;
        this.isSparkle = false;
      } else {
        // Tier 3: subtle hero stars with 4-point diffraction flares
        this.size = 1.45 + Math.random() * 0.5;
        this.depth = 0.82 + Math.random() * 0.43;
        this.baseAlpha = 0.42 + Math.random() * 0.32;
        this.isSparkle = true;
      }

      this.alpha = this.baseAlpha;
      this.twinkleSpeed = Math.random() * 0.011 + 0.003;
      this.twinkleOffset = Math.random() * Math.PI * 2;
      this.speedY = (Math.random() * 0.08 + 0.025) * this.depth;
    }

    update(time) {
      this.y += this.speedY - warpVelocity * this.depth * 1.4;

      if (this.y > height + 12) {
        this.y = -12;
        this.x = Math.random() * width;
      } else if (this.y < -12) {
        this.y = height + 12;
        this.x = Math.random() * width;
      }

      // Sine wave twinkle (restrained amplitude)
      this.alpha = this.baseAlpha + Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.12;
      this.alpha = Math.max(0.06, Math.min(0.85, this.alpha));
    }

    draw(ctx, offsetX, offsetY, r, g, b, intensity) {
      const renderX = this.x + offsetX * this.depth;
      const renderY = this.y + offsetY * this.depth;
      const effectiveAlpha = Math.max(0.02, Math.min(0.9, this.alpha * intensity));

      // During Act warp transitions, morph stars into subtle light streaks
      if (Math.abs(warpVelocity) > 0.6) {
        const streakLen = warpVelocity * this.depth * 1.15;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.9, effectiveAlpha * 0.9)})`;
        ctx.lineWidth = Math.max(0.65, this.size * 0.8);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(renderX, renderY);
        ctx.lineTo(renderX, renderY + streakLen);
        ctx.stroke();
        return;
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${effectiveAlpha})`;
      ctx.beginPath();
      ctx.arc(renderX, renderY, this.size, 0, Math.PI * 2);
      ctx.fill();

      // Lightweight 4-point cross diffraction flare on hero stars
      if (this.isSparkle && intensity > 0.15) {
        const arm = this.size * 2.8;
        const flareAlpha = effectiveAlpha * 0.55;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${flareAlpha})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(renderX - arm, renderY);
        ctx.lineTo(renderX + arm, renderY);
        ctx.moveTo(renderX, renderY - arm);
        ctx.lineTo(renderX, renderY + arm);
        ctx.stroke();

        // Crisp core pin
        ctx.fillStyle = `rgba(255, 255, 255, ${flareAlpha})`;
        ctx.beginPath();
        ctx.arc(renderX, renderY, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  class ShootingStar {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width * 0.8 + width * 0.1;
      this.y = Math.random() * (height * 0.42);
      this.len = Math.random() * 90 + 60;
      this.speed = Math.random() * 10 + 13;
      this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.25;
      this.opacity = 1;
      this.active = false;
      this.decay = Math.random() * 0.018 + 0.014;
    }

    trigger() {
      this.reset();
      this.active = true;
    }

    update() {
      if (!this.active) return;
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
      this.opacity -= this.decay;
      if (this.opacity <= 0 || this.x > width + 50 || this.y > height + 50) {
        this.active = false;
      }
    }

    draw(ctx, r, g, b, intensity) {
      if (!this.active) return;
      const tailX = this.x - Math.cos(this.angle) * this.len;
      const tailY = this.y - Math.sin(this.angle) * this.len;
      const drawAlpha = this.opacity * Math.min(1, intensity * 1.15) * 0.65;

      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${drawAlpha})`);
      grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${drawAlpha * 0.78})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }

  function resize() {
    const prevWidth = width;
    const prevHeight = height;
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (stars.length === 0) {
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push(new Star());
      }
      for (let i = 0; i < SHOOTING_STAR_COUNT; i++) {
        shootingStars.push(new ShootingStar());
      }
    } else if (prevWidth > 0 && prevHeight > 0) {
      for (const s of stars) {
        s.x = (s.x / prevWidth) * width;
        s.y = (s.y / prevHeight) * height;
      }
    }
  }

  // Shooting star periodic trigger
  let lastShootingTime = 0;
  function maybeSpawnShootingStar(time) {
    if (currentIntensity < 0.25) return;
    if (time - lastShootingTime > 4800) {
      if (Math.random() < 0.22) {
        const inactive = shootingStars.find(s => !s.active);
        if (inactive) inactive.trigger();
      }
      lastShootingTime = time;
    }
  }

  // Prefers-reduced-motion detection
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Animation Loop
  let animationId = null;
  let reducedMotionTimer = null;
  let isRunning = false;

  function stopLoop() {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    if (reducedMotionTimer) {
      clearTimeout(reducedMotionTimer);
      reducedMotionTimer = null;
    }
    isRunning = false;
  }

  function startLoop() {
    if (isRunning || document.hidden) return;
    isRunning = true;
    animationId = requestAnimationFrame(animate);
  }

  function animate(time) {
    if (document.hidden) {
      isRunning = false;
      return;
    }
    ctx.clearRect(0, 0, width, height);

    // Smooth RGB color & section intensity transition toward current section theme
    currentRgb[0] += (targetRgb[0] - currentRgb[0]) * 0.035;
    currentRgb[1] += (targetRgb[1] - currentRgb[1]) * 0.035;
    currentRgb[2] += (targetRgb[2] - currentRgb[2]) * 0.035;
    currentIntensity += (targetIntensity - currentIntensity) * 0.04;
    const r = Math.round(currentRgb[0]);
    const g = Math.round(currentRgb[1]);
    const b = Math.round(currentRgb[2]);

    if (prefersReducedMotion.matches) {
      warpVelocity = 0;
      for (const star of stars) {
        star.draw(ctx, 0, 0, r, g, b, currentIntensity);
      }
      reducedMotionTimer = setTimeout(() => {
        if (!document.hidden && isRunning) {
          animationId = requestAnimationFrame(animate);
        }
      }, 500);
      return;
    }

    // Decay warp velocity smoothly
    if (Math.abs(warpVelocity) > 0.08) {
      warpVelocity *= 0.91;
    } else {
      warpVelocity = 0;
    }

    // Smooth mouse parallax lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    const offsetX = (mouse.x - width / 2) * 0.03;
    const offsetY = (mouse.y - height / 2) * 0.03;

    // Draw stars
    for (const star of stars) {
      star.update(time);
      star.draw(ctx, offsetX, offsetY, r, g, b, currentIntensity);
    }

    // Spawn and update shooting stars
    maybeSpawnShootingStar(time);
    for (const ss of shootingStars) {
      ss.update();
      ss.draw(ctx, r, g, b, currentIntensity);
    }

    animationId = requestAnimationFrame(animate);
  }

  // Mouse Move Event Listener
  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener('resize', resize);
  resize();
  startLoop();

  // Expose theme switcher, shooting star, and Act warp helpers
  window.setSpaceTheme = function (theme, sectionKey) {
    if (theme && themeColors[theme]) {
      currentTheme = theme;
      targetRgb = themeColors[theme];
    }
    if (sectionKey && sectionIntensities[sectionKey] !== undefined) {
      targetIntensity = sectionIntensities[sectionKey];
    }
  };

  window.triggerShootingStar = function () {
    if (prefersReducedMotion && prefersReducedMotion.matches) return;
    const inactive = shootingStars.find(s => !s.active);
    if (inactive) {
      inactive.trigger();
    } else if (shootingStars.length > 0) {
      shootingStars[0].trigger();
    }
  };

  window.triggerActWarp = function (direction = 1, theme, sectionKey) {
    if (theme && themeColors[theme]) {
      currentTheme = theme;
      targetRgb = themeColors[theme];
    }
    if (sectionKey && sectionIntensities[sectionKey] !== undefined) {
      targetIntensity = sectionIntensities[sectionKey];
    }
    if (prefersReducedMotion && prefersReducedMotion.matches) return;

    warpVelocity = (direction >= 0 ? 1 : -1) * 9;
    if (targetIntensity >= 0.25) {
      window.triggerShootingStar();
    }
  };
})();
