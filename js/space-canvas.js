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
  const STAR_COUNT = 420;
  const SHOOTING_STAR_COUNT = 5;
  const stars = [];
  const shootingStars = [];

  // Mouse parallax
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  // Smooth RGB theme interpolation
  const themeColors = {
    cosmic: [235, 245, 255],
    warm: [254, 215, 170],
    cyan: [135, 220, 255],
    purple: [220, 185, 255],
    dusk: [244, 200, 245]
  };
  let currentTheme = 'cosmic';
  const currentRgb = [235, 245, 255];
  let targetRgb = themeColors.cosmic;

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
      if (roll < 0.65) {
        // Tier 1: distant micro-stars
        this.size = 0.4 + Math.random() * 0.6;
        this.depth = 0.15 + Math.random() * 0.27;
        this.baseAlpha = 0.22 + Math.random() * 0.45;
        this.isSparkle = false;
      } else if (roll < 0.9) {
        // Tier 2: mid-field stars
        this.size = 1.0 + Math.random() * 0.75;
        this.depth = 0.42 + Math.random() * 0.4;
        this.baseAlpha = 0.35 + Math.random() * 0.5;
        this.isSparkle = false;
      } else {
        // Tier 3: bright hero stars with 4-point diffraction flares
        this.size = 1.75 + Math.random() * 0.75;
        this.depth = 0.82 + Math.random() * 0.43;
        this.baseAlpha = 0.55 + Math.random() * 0.4;
        this.isSparkle = true;
      }

      this.alpha = this.baseAlpha;
      this.twinkleSpeed = Math.random() * 0.018 + 0.004;
      this.twinkleOffset = Math.random() * Math.PI * 2;
      this.speedY = (Math.random() * 0.12 + 0.04) * this.depth;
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

      // Sine wave twinkle
      this.alpha = this.baseAlpha + Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.25;
      this.alpha = Math.max(0.1, Math.min(1, this.alpha));
    }

    draw(ctx, offsetX, offsetY, r, g, b) {
      const renderX = this.x + offsetX * this.depth;
      const renderY = this.y + offsetY * this.depth;

      // During Act warp transitions, morph stars into crisp light streaks
      if (Math.abs(warpVelocity) > 0.6) {
        const streakLen = warpVelocity * this.depth * 1.35;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, this.alpha * 0.95)})`;
        ctx.lineWidth = Math.max(0.7, this.size * 0.85);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(renderX, renderY);
        ctx.lineTo(renderX, renderY + streakLen);
        ctx.stroke();
        return;
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.alpha})`;
      ctx.beginPath();
      ctx.arc(renderX, renderY, this.size, 0, Math.PI * 2);
      ctx.fill();

      // Lightweight 4-point cross diffraction flare on hero stars (avoids expensive shadowBlur)
      if (this.isSparkle) {
        const arm = this.size * 3.1;
        const flareAlpha = this.alpha * 0.65;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${flareAlpha})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(renderX - arm, renderY);
        ctx.lineTo(renderX + arm, renderY);
        ctx.moveTo(renderX, renderY - arm);
        ctx.lineTo(renderX, renderY + arm);
        ctx.stroke();

        // Crisp bright core pin
        ctx.fillStyle = `rgba(255, 255, 255, ${flareAlpha})`;
        ctx.beginPath();
        ctx.arc(renderX, renderY, this.size * 0.55, 0, Math.PI * 2);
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

    draw(ctx, r, g, b) {
      if (!this.active) return;
      const tailX = this.x - Math.cos(this.angle) * this.len;
      const tailY = this.y - Math.sin(this.angle) * this.len;

      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
      grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${this.opacity * 0.78})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }

  function resize() {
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
    }
  }

  // Shooting star periodic trigger
  let lastShootingTime = 0;
  function maybeSpawnShootingStar(time) {
    if (time - lastShootingTime > 2600) {
      if (Math.random() < 0.5) {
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

    // Smooth RGB color transition toward current Act theme
    currentRgb[0] += (targetRgb[0] - currentRgb[0]) * 0.035;
    currentRgb[1] += (targetRgb[1] - currentRgb[1]) * 0.035;
    currentRgb[2] += (targetRgb[2] - currentRgb[2]) * 0.035;
    const r = Math.round(currentRgb[0]);
    const g = Math.round(currentRgb[1]);
    const b = Math.round(currentRgb[2]);

    if (prefersReducedMotion.matches) {
      warpVelocity = 0;
      for (const star of stars) {
        star.draw(ctx, 0, 0, r, g, b);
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
      star.draw(ctx, offsetX, offsetY, r, g, b);
    }

    // Spawn and update shooting stars
    maybeSpawnShootingStar(time);
    for (const ss of shootingStars) {
      ss.update();
      ss.draw(ctx, r, g, b);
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
  window.setSpaceTheme = function (theme) {
    if (theme && themeColors[theme]) {
      currentTheme = theme;
      targetRgb = themeColors[theme];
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

  window.triggerActWarp = function (direction = 1, theme) {
    if (theme && themeColors[theme]) {
      currentTheme = theme;
      targetRgb = themeColors[theme];
    }
    if (prefersReducedMotion && prefersReducedMotion.matches) return;

    warpVelocity = (direction >= 0 ? 1 : -1) * 18;
    window.triggerShootingStar();
    setTimeout(() => {
      window.triggerShootingStar();
    }, 140);
  };
})();
