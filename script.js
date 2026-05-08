/**
 * ═══════════════════════════════════════════
 * 🎂 BIRTHDAY PAGE — INTERACTIVE ENGINE
 * Modular, performant, senior-grade JS
 * ═══════════════════════════════════════════
 */
;(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const rand = (a, b) => Math.random() * (b - a) + a;
  const PI2 = Math.PI * 2;

  /* ═══ PRELOADER ═══ */
  const Preloader = {
    init() {
      const el = $('#preloader');
      if (!el) return;
      window.addEventListener('load', () => {
        setTimeout(() => {
          el.classList.add('done');
          Particles.init();
          Reveals.init();
        }, 2400);
      });
    },
  };

  /* ═══ PARTICLE SYSTEM + SHOOTING STARS ═══ */
  const Particles = {
    canvas: null, ctx: null, particles: [], stars: [], dpr: 1,

    init() {
      this.canvas = $('#particles-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.resize();
      this.spawn();
      this.loop();
      window.addEventListener('resize', () => this.resize());
      // Launch a shooting star every few seconds
      this.shootInterval = setInterval(() => this.addShootingStar(), 3000);
    },

    resize() {
      const w = window.innerWidth, h = window.innerHeight;
      this.canvas.width = w * this.dpr;
      this.canvas.height = h * this.dpr;
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    spawn() {
      const n = Math.min(Math.floor(window.innerWidth / 8), 180);
      this.particles = Array.from({ length: n }, () => ({
        x: rand(0, window.innerWidth),
        y: rand(0, window.innerHeight),
        vx: rand(-0.3, 0.3),
        vy: rand(-0.6, -0.05),
        r: rand(1.2, 4),
        a: rand(0.12, 0.6),
        da: rand(0.004, 0.012),
        hue: rand(125, 165),
        sat: rand(80, 100),
        lit: rand(55, 75),
      }));
    },

    addShootingStar() {
      const w = window.innerWidth, h = window.innerHeight;
      this.stars.push({
        x: rand(0, w), y: rand(0, h * 0.4),
        vx: rand(4, 8), vy: rand(1, 3),
        life: 1, decay: rand(0.015, 0.03),
        len: rand(40, 100),
      });
    },

    loop() {
      const { ctx, particles: pp, stars } = this;
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Draw connection lines between close particles
      const maxDist = 100;
      for (let i = 0; i < pp.length; i++) {
        for (let j = i + 1; j < pp.length; j++) {
          const dx = pp[i].x - pp[j].x, dy = pp[i].y - pp[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.08;
            ctx.beginPath();
            ctx.moveTo(pp[i].x, pp[i].y);
            ctx.lineTo(pp[j].x, pp[j].y);
            ctx.strokeStyle = `rgba(0,255,136,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (const p of pp) {
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.da;
        if (p.a > 0.7 || p.a < 0.08) p.da *= -1;
        if (p.y < -10) { p.y = h + 10; p.x = rand(0, w); }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, PI2);
        ctx.fillStyle = `hsla(${p.hue},${p.sat}%,${p.lit}%,${p.a})`;
        ctx.shadowBlur = 18;
        ctx.shadowColor = `hsla(${p.hue},100%,50%,${p.a * 0.6})`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Draw shooting stars
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) { stars.splice(i, 1); continue; }

        const tailX = s.x - s.vx * s.len * 0.3;
        const tailY = s.y - s.vy * s.len * 0.3;
        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(0,255,136,0)`);
        grad.addColorStop(1, `rgba(255,255,255,${s.life * 0.8})`);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();
        // Head glow
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2, 0, PI2);
        ctx.fillStyle = `rgba(255,255,255,${s.life})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(0,255,136,${s.life * 0.8})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      requestAnimationFrame(() => this.loop());
    },
  };

  /* ═══ SCROLL REVEAL ═══ */
  const Reveals = {
    init() {
      const items = $$('.reveal');
      if (!items.length) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const d = parseInt(e.target.dataset.delay || 0, 10);
            setTimeout(() => e.target.classList.add('vis'), d * 160);
            obs.unobserve(e.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      items.forEach((el) => obs.observe(el));
    },
  };

  /* ═══ CAROUSEL ═══ */
  const Carousel = {
    idx: 0, total: 0, track: null, timer: null,

    init() {
      this.track = $('#carousel-track');
      if (!this.track) return;
      this.total = $$('.carousel-slide', this.track).length;
      this.dots();
      this.bind();
      this.auto();
    },

    dots() {
      const c = $('#carousel-dots');
      if (!c) return;
      c.innerHTML = '';
      for (let i = 0; i < this.total; i++) {
        const d = document.createElement('button');
        d.className = 'car-dot' + (i === 0 ? ' on' : '');
        d.setAttribute('aria-label', `Foto ${i + 1}`);
        d.addEventListener('click', () => this.go(i));
        c.appendChild(d);
      }
    },

    bind() {
      const p = $('#carousel-prev'), n = $('#carousel-next');
      if (p) p.addEventListener('click', () => { this.prev(); this.resetAuto(); });
      if (n) n.addEventListener('click', () => { this.next(); this.resetAuto(); });

      let sx = 0;
      const car = $('#carousel');
      if (!car) return;
      car.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      car.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 40) dx > 0 ? this.prev() : this.next();
        this.resetAuto();
      }, { passive: true });
    },

    go(i) {
      this.idx = ((i % this.total) + this.total) % this.total;
      this.track.style.transform = `translateX(-${this.idx * 100}%)`;
      $$('.car-dot').forEach((d, j) => d.classList.toggle('on', j === this.idx));
    },
    next() { this.go(this.idx + 1); },
    prev() { this.go(this.idx - 1); },
    auto() { this.timer = setInterval(() => this.next(), 4500); },
    resetAuto() { clearInterval(this.timer); this.auto(); },
  };

  /* ═══ CONFETTI ═══ */
  const Confetti = {
    canvas: null, ctx: null, pieces: [], running: false,

    init() {
      this.canvas = $('#confetti-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
    },

    resize() {
      const s = this.canvas.closest('section');
      if (!s) return;
      this.canvas.width = s.offsetWidth;
      this.canvas.height = s.offsetHeight;
    },

    fire(dur = 5500) {
      if (this.running) return;
      this.running = true;
      this.resize();
      const w = this.canvas.width;
      const colors = ['#0B8F4D', '#fff', '#FFD700', '#00ff88', '#064d2b', '#ff6b6b', '#ff44aa'];

      this.pieces = Array.from({ length: 200 }, () => ({
        x: rand(0, w), y: rand(-30, -500),
        vx: rand(-3.5, 3.5), vy: rand(2, 8),
        w: rand(5, 14), h: rand(3, 9),
        rot: rand(0, PI2), rs: rand(-0.12, 0.12),
        color: colors[Math.floor(rand(0, colors.length))],
        g: rand(0.03, 0.09),
        wb: rand(0, PI2), ws: rand(0.03, 0.09),
      }));

      const tick = () => {
        const { ctx, pieces: pp, canvas } = this;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of pp) {
          p.vy += p.g; p.x += p.vx + Math.sin(p.wb) * 0.6; p.y += p.vy;
          p.rot += p.rs; p.wb += p.ws;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
        if (this.running) requestAnimationFrame(tick);
      };
      tick();
      setTimeout(() => {
        this.running = false;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }, dur);
    },
  };

  /* ═══ CAKE ═══ */
  const Cake = {
    init() {
      const btn = $('#blow-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const c = $('#candles');
        if (c) c.classList.add('blown');
        Confetti.fire(6500);
        btn.innerHTML = '🎉 ¡Feliz Cumpleaños! 🎉';
        btn.disabled = true;
        btn.style.background = 'var(--verde)';
        btn.style.color = '#000';
        btn.style.fontWeight = '700';
        setTimeout(() => {
          if (c) c.classList.remove('blown');
          btn.innerHTML = '🎉 Sopla las velas 🎉';
          btn.disabled = false;
          btn.style = '';
        }, 8000);
      });
    },
  };

  /* ═══ YOUTUBE MUSIC PLAYER ═══ */
  const MusicPlayer = {
    player: null,
    playing: false,
    started: false,
    idx: 0,
    progressTimer: null,
    playlist: [
      { id: 'poX9exN0tl0', title: 'Mi Viejo' },
      { id: 'RSOVVs78wr8', title: 'Amigo' },
      { id: '9LXL0WqAFJc', title: 'Cuando Yo Quería Ser Grande' },
      { id: '4ZtC-aYeFF4', title: 'A Mi Padre' },
    ],

    init() {
      const playBtn = $('#mp-play');
      const prevBtn = $('#mp-prev');
      const nextBtn = $('#mp-next');
      if (!playBtn) return;

      playBtn.addEventListener('click', () => this.toggle());
      if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
      if (nextBtn) nextBtn.addEventListener('click', () => this.next());

      // Wait for first user interaction to comply with browser autoplay policies
      // Browsers block autoplay audio on new domains (like Vercel) without user gesture
      const startOnInteraction = () => {
        if (this.started) return;
        this.started = true;
        this.initPlayer();
        document.removeEventListener('click', startOnInteraction);
        document.removeEventListener('touchstart', startOnInteraction);
      };
      document.addEventListener('click', startOnInteraction);
      document.addEventListener('touchstart', startOnInteraction, { passive: true });
    },

    initPlayer() {
      if (typeof YT === 'undefined' || !YT.Player) {
        // API not ready yet, retry
        setTimeout(() => this.initPlayer(), 500);
        return;
      }
      this.player = new YT.Player('yt-player', {
        height: '1',
        width: '1',
        videoId: this.playlist[this.idx].id,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(70);
            e.target.playVideo();
            this.onPlay();
          },
          onStateChange: (e) => this.onStateChange(e),
        },
      });
    },

    onStateChange(e) {
      if (e.data === YT.PlayerState.PLAYING) {
        this.onPlay();
      } else if (e.data === YT.PlayerState.ENDED) {
        this.next();
      } else if (e.data === YT.PlayerState.PAUSED) {
        this.onPause();
      }
    },

    onPlay() {
      this.playing = true;
      const titleEl = $('#mp-title');
      const eq = $('#mp-eq');
      const playBtn = $('#mp-play');
      if (titleEl) titleEl.textContent = this.playlist[this.idx].title;
      if (eq) eq.classList.add('playing');
      if (playBtn) playBtn.textContent = '⏸';
      this.startProgress();
    },

    onPause() {
      this.playing = false;
      const eq = $('#mp-eq');
      const playBtn = $('#mp-play');
      if (eq) eq.classList.remove('playing');
      if (playBtn) playBtn.textContent = '▶';
      clearInterval(this.progressTimer);
    },

    toggle() {
      if (!this.started) {
        this.started = true;
        this.initPlayer();
        return;
      }
      if (!this.player) return;
      if (this.playing) {
        this.player.pauseVideo();
      } else {
        this.player.playVideo();
      }
    },

    next() {
      this.idx = (this.idx + 1) % this.playlist.length;
      this.loadTrack();
    },

    prev() {
      this.idx = (this.idx - 1 + this.playlist.length) % this.playlist.length;
      this.loadTrack();
    },

    loadTrack() {
      if (!this.player || !this.player.loadVideoById) return;
      const bar = $('#mp-bar');
      if (bar) bar.style.width = '0%';
      this.player.loadVideoById(this.playlist[this.idx].id);
    },

    startProgress() {
      clearInterval(this.progressTimer);
      this.progressTimer = setInterval(() => {
        if (!this.player || !this.player.getCurrentTime) return;
        const cur = this.player.getCurrentTime();
        const dur = this.player.getDuration();
        if (dur > 0) {
          const bar = $('#mp-bar');
          if (bar) bar.style.width = (cur / dur * 100) + '%';
        }
      }, 500);
    },
  };

  /* ═══ FLOATING BTN ═══ */
  const FloatBtn = {
    init() {
      const btn = $('#floating-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const f = $('#final');
        if (f) f.scrollIntoView({ behavior: 'smooth' });
      });
    },
  };

  /* ═══ HERO PARALLAX ═══ */
  const HeroFx = {
    init() {
      const shield = $('#shield');
      if (!shield) return;
      let tick = false;
      window.addEventListener('scroll', () => {
        if (tick) return;
        tick = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          const max = window.innerHeight;
          if (y < max) {
            const p = y / max;
            shield.style.opacity = 1 - p * 1.3;
            shield.style.transform = `translateY(${p * 70}px) scale(${1 - p * 0.35})`;
          }
          tick = false;
        });
      }, { passive: true });
    },
  };

  /* ═══ STAT COUNTER ═══ */
  const Counters = {
    init() {
      const nums = $$('.p-stat strong');
      if (!nums.length) return;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          const target = parseInt(el.textContent, 10);
          if (isNaN(target)) { obs.unobserve(el); return; }
          let cur = 0;
          const step = Math.max(1, Math.ceil(target / 35));
          const iv = setInterval(() => {
            cur += step;
            if (cur >= target) { cur = target; clearInterval(iv); }
            el.textContent = cur;
          }, 30);
          obs.unobserve(el);
        });
      }, { threshold: 0.5 });
      nums.forEach((n) => obs.observe(n));
    },
  };

  /* ═══ BOOTSTRAP ═══ */
  document.addEventListener('DOMContentLoaded', () => {
    Preloader.init();
    Carousel.init();
    Confetti.init();
    Cake.init();
    MusicPlayer.init();
    FloatBtn.init();
    HeroFx.init();
    Counters.init();
  });
})();
