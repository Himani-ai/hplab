/**
 * Interactive Cosmic Space Canvas
 * Renders twinkling stars, celestial dust, shooting stars, and responsive parallax.
 */
(function () {
  const canvas = document.getElementById('space-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = window.devicePixelRatio || 1;

  // Starfield parameters
  const STAR_COUNT = 180;
  const stars = [];
  const shootingStars = [];

  // Mouse parallax
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let currentTheme = 'cosmic'; // cosmic, warm, cyan, purple, dusk

  class Star {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -10;
      this.size = Math.random() * 1.8 + 0.5;
      this.baseAlpha = Math.random() * 0.7 + 0.2;
      this.alpha = this.baseAlpha;
      this.twinkleSpeed = Math.random() * 0.02 + 0.005;
      this.twinkleOffset = Math.random() * Math.PI * 2;
      this.depth = Math.random() * 0.8 + 0.2; // for parallax
      this.speedY = (Math.random() * 0.15 + 0.05) * this.depth;
      
      // Star hue variations
      const hues = [200, 260, 280, 45, 0];
      this.hue = hues[Math.floor(Math.random() * hues.length)];
    }

    update(time) {
      this.y += this.speedY;
      if (this.y > height + 10) {
        this.reset();
      }

      // Sine wave twinkle
      this.alpha = this.baseAlpha + Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.25;
      this.alpha = Math.max(0.1, Math.min(1, this.alpha));
    }

    draw(ctx, offsetX, offsetY) {
      const renderX = this.x + offsetX * this.depth;
      const renderY = this.y + offsetY * this.depth;

      ctx.save();
      ctx.beginPath();
      ctx.arc(renderX, renderY, this.size, 0, Math.PI * 2);

      if (currentTheme === 'warm') {
        ctx.fillStyle = `rgba(254, 215, 170, ${this.alpha})`;
      } else if (currentTheme === 'purple') {
        ctx.fillStyle = `rgba(216, 180, 254, ${this.alpha})`;
      } else if (currentTheme === 'cyan') {
        ctx.fillStyle = `rgba(125, 211, 252, ${this.alpha})`;
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      }

      ctx.shadowBlur = this.size > 1.2 ? 6 : 0;
      ctx.shadowColor = currentTheme === 'warm' ? '#f59e0b' : '#00c8ff';
      ctx.fill();
      ctx.restore();
    }
  }

  class ShootingStar {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width * 0.8 + width * 0.1;
      this.y = Math.random() * (height * 0.4);
      this.len = Math.random() * 80 + 50;
      this.speed = Math.random() * 10 + 12;
      this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.2; // ~45 deg downward
      this.opacity = 1;
      this.active = false;
      this.decay = Math.random() * 0.02 + 0.015;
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
      if (this.opacity <= 0 || this.x > width || this.y > height) {
        this.active = false;
      }
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();
      ctx.beginPath();
      const tailX = this.x - Math.cos(this.angle) * this.len;
      const tailY = this.y - Math.sin(this.angle) * this.len;

      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
      grad.addColorStop(0.3, `rgba(0, 200, 255, ${this.opacity * 0.7})`);
      grad.addColorStop(1, `rgba(168, 85, 247, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.restore();
    }
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    if (stars.length === 0) {
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push(new Star());
      }
      for (let i = 0; i < 3; i++) {
        shootingStars.push(new ShootingStar());
      }
    }
  }

  // Shooting star periodic trigger
  let lastShootingTime = 0;
  function maybeSpawnShootingStar(time) {
    if (time - lastShootingTime > 4000) {
      if (Math.random() < 0.4) {
        const inactive = shootingStars.find(s => !s.active);
        if (inactive) inactive.trigger();
      }
      lastShootingTime = time;
    }
  }

  // Prefers-reduced-motion detection
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Animation Loop
  let animationId;
  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    if (prefersReducedMotion.matches) {
      // Draw static stars without rapid twinkling or movement
      for (const star of stars) {
        star.draw(ctx, 0, 0);
      }
      // Re-check periodically at low frame rate instead of continuous animation loop
      setTimeout(() => {
        animationId = requestAnimationFrame(animate);
      }, 500);
      return;
    }

    // Smooth mouse parallax lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    const offsetX = (mouse.x - width / 2) * 0.03;
    const offsetY = (mouse.y - height / 2) * 0.03;

    // Draw stars
    for (const star of stars) {
      star.update(time);
      star.draw(ctx, offsetX, offsetY);
    }

    // Spawn and update shooting stars
    maybeSpawnShootingStar(time);
    for (const ss of shootingStars) {
      ss.update();
      ss.draw(ctx);
    }

    animationId = requestAnimationFrame(animate);
  }

  // Mouse Move Event Listener
  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  }, { passive: true });

  window.addEventListener('resize', resize);
  resize();
  animationId = requestAnimationFrame(animate);

  // Expose theme switcher and shooting star trigger for Act and project transitions
  window.setSpaceTheme = function (theme) {
    currentTheme = theme;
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
})();
