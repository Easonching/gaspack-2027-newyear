/* ==========================================================================
   GASPACK ENERGY 2027 — 60fps Deep-Sea Starlight, Ocean Light Trails & Fireworks
   Optimized for smooth WeChat mobile performance (DPR capped, reduced-motion aware)
   ========================================================================== */

(function (global) {
  'use strict';

  const GOLD_COLORS = ['#f8e5b0', '#e4c173', '#d4a94f', '#fff3cf'];
  const AZURE_COLORS = ['#6dd0ff', '#38b2ff', '#a8e4ff', '#2b95e8'];

  class NewYearCanvasFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = 0;
      this.h = 0;
      this.time = 0;
      this.running = false;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.stars = [];
      this.sparks = [];
      this.rockets = [];
      this.ambientFireworkTimer = null;
      this.isOpened = false;

      this.resize = this.resize.bind(this);
      this.loop = this.loop.bind(this);

      this.resize();
      this.initStars();
      window.addEventListener('resize', this.resize, { passive: true });
      this.start();
    }

    resize() {
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px';
      this.canvas.style.height = this.h + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initStars() {
      const count = Math.min(72, Math.max(36, Math.floor((this.w * this.h) / 14000)));
      this.stars = [];
      for (let i = 0; i < count; i++) {
        const isAzure = Math.random() < 0.28;
        this.stars.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: Math.random() * 1.45 + 0.4,
          vy: -(Math.random() * 0.16 + 0.04),
          vx: (Math.random() - 0.5) * 0.08,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.02 + 0.008,
          color: isAzure ? AZURE_COLORS[i % AZURE_COLORS.length] : GOLD_COLORS[i % GOLD_COLORS.length],
          maxAlpha: Math.random() * 0.55 + 0.22
        });
      }
    }

    spawnBurst(x, y, opts) {
      if (this.reducedMotion) return;
      const cfg = opts || {};
      const count = cfg.count || 46;
      const palette = cfg.azure
        ? AZURE_COLORS.concat(['#f6e1a7'])
        : GOLD_COLORS.concat(cfg.mixed ? ['#6dd0ff'] : []);
      const speedBase = cfg.speed || 3.4;

      // Inner halo flash
      this.sparks.push({
        x: x,
        y: y,
        vx: 0,
        vy: 0,
        r: cfg.haloRadius || 26,
        alpha: 0.45,
        decay: 0.04,
        color: cfg.azure ? '#5bc4ff' : '#f6e1a7',
        isHalo: true
      });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = (Math.random() * 0.72 + 0.32) * speedBase;
        this.sparks.push({
          x: x,
          y: y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: Math.random() * 1.9 + 0.9,
          alpha: 1,
          decay: Math.random() * 0.011 + 0.011,
          gravity: 0.036,
          drag: 0.976,
          color: palette[Math.floor(Math.random() * palette.length)],
          twinkle: Math.random() < 0.45
        });
      }
    }

    launchRocket(targetX, targetY, azure) {
      if (this.reducedMotion) return;
      const startX = targetX + (Math.random() - 0.5) * 60;
      const startY = this.h + 10;
      const dx = targetX - startX;
      const dy = targetY - startY;
      const steps = 26 + Math.floor(Math.random() * 12);
      this.rockets.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: dx / steps,
        vy: dy / steps,
        stepsLeft: steps,
        azure: !!azure
      });
    }

    /**
     * Choreographed 2027 Grand Opening Salvo when unsealing the envelope
     */
    triggerGrandOpening() {
      this.isOpened = true;
      if (this.reducedMotion) return;

      // Center seal golden radial burst immediately
      this.spawnBurst(this.w * 0.5, this.h * 0.46, {
        count: 58,
        speed: 4.2,
        mixed: true,
        haloRadius: 42
      });

      // Staggered sky fireworks
      const salvos = [
        { delay: 140, x: 0.24, y: 0.22, azure: false },
        { delay: 320, x: 0.78, y: 0.20, azure: true },
        { delay: 540, x: 0.50, y: 0.16, azure: false },
        { delay: 780, x: 0.18, y: 0.34, azure: true },
        { delay: 980, x: 0.84, y: 0.32, azure: false }
      ];

      salvos.forEach((s) => {
        setTimeout(() => {
          this.launchRocket(this.w * s.x, this.h * s.y, s.azure);
        }, s.delay);
      });

      // Gentle periodic celebratory fireworks while viewing the card
      if (this.ambientFireworkTimer) clearInterval(this.ambientFireworkTimer);
      this.ambientFireworkTimer = setInterval(() => {
        if (document.hidden) return;
        const rx = this.w * (0.14 + Math.random() * 0.72);
        const ry = this.h * (0.12 + Math.random() * 0.26);
        this.launchRocket(rx, ry, Math.random() < 0.35);
      }, 3600);
    }

    /**
     * Delicate golden shimmer burst when drawing a 2027 fortune slip
     */
    triggerFortuneSpark(x, y) {
      if (this.reducedMotion) return;
      const cx = typeof x === 'number' ? x : this.w * 0.5;
      const cy = typeof y === 'number' ? y : this.h * 0.62;
      this.spawnBurst(cx, cy, {
        count: 34,
        speed: 2.9,
        mixed: true,
        haloRadius: 28
      });
    }

    drawOceanLightTrails(ctx) {
      const t = this.time * 0.008;
      const baseH = this.h * 0.84;
      const layers = [
        { amp: 20, freq: 0.0042, yOff: 0, color: 'rgba(217, 182, 108, 0.14)', width: 1.4, phase: 0 },
        { amp: 14, freq: 0.0056, yOff: 18, color: 'rgba(56, 178, 255, 0.15)', width: 1.2, phase: 1.6 },
        { amp: 10, freq: 0.0072, yOff: 34, color: 'rgba(217, 182, 108, 0.08)', width: 1.0, phase: 3.1 }
      ];

      ctx.save();
      layers.forEach((layer) => {
        ctx.beginPath();
        const step = Math.max(12, Math.floor(this.w / 48));
        for (let x = 0; x <= this.w + step; x += step) {
          const y =
            baseH +
            layer.yOff +
            Math.sin(x * layer.freq + t + layer.phase) * layer.amp +
            Math.cos(x * layer.freq * 0.55 - t * 0.7) * (layer.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.width;
        ctx.stroke();
      });
      ctx.restore();
    }

    step() {
      const ctx = this.ctx;
      this.time += 1;

      ctx.clearRect(0, 0, this.w, this.h);

      // 1. Flowing offshore ocean light ribbons along lower horizon
      this.drawOceanLightTrails(ctx);

      // 2. Ambient drifting golden & sapphire particles
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        if (!this.reducedMotion) {
          s.y += s.vy;
          s.x += s.vx;
          s.phase += s.speed;
          if (s.y < -10) {
            s.y = this.h + 10;
            s.x = Math.random() * this.w;
          }
          if (s.x < -10) s.x = this.w + 10;
          if (s.x > this.w + 10) s.x = -10;
        }
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        ctx.globalAlpha = s.maxAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Ascending firework rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.stepsLeft -= 1;

        ctx.strokeStyle = r.azure ? 'rgba(109, 208, 255, 0.72)' : 'rgba(246, 225, 167, 0.76)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        if (r.stepsLeft <= 0) {
          this.spawnBurst(r.x, r.y, {
            count: 42 + Math.floor(Math.random() * 14),
            speed: 3.0 + Math.random() * 1.1,
            azure: r.azure,
            mixed: true
          });
          this.rockets.splice(i, 1);
        }
      }

      // 4. Firework burst trails & sparkling embers
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        if (p.isHalo) {
          p.r += 2.2;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            this.sparks.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          continue;
        }

        p.px = p.x;
        p.py = p.y;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? (0.6 + 0.4 * Math.sin(this.time * 0.5 + i)) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);

        // Luminous trailing streak
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.r * 0.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Bright ember tip
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    loop() {
      if (!this.running) return;
      this.step();
      requestAnimationFrame(this.loop);
    }

    start() {
      if (this.running) return;
      this.running = true;
      requestAnimationFrame(this.loop);
    }
  }

  global.NewYearCanvasFX = NewYearCanvasFX;
})(window);
