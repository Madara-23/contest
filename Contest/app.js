/* app.js — OBSIDIAN Membership App */
'use strict';

// ── Utilities ──────────────────────────────────
const $ = id => document.getElementById(id);
const ease = t => t < .5 ? 2*t*t : -1+(4-2*t)*t;

function showScreen(id) {
  const current = document.querySelector('.screen.active');
  const next = $(id);
  if (!next || current === next) return;
  if (current) {
    current.classList.add('exit');
    setTimeout(() => current.classList.remove('active','exit'), 380);
  }
  setTimeout(() => next.classList.add('active'), 20);
}

// ── Particle Canvas ────────────────────────────
function initParticles(canvasId) {
  const canvas = $(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], raf;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function mkParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + .3,
      vx: (Math.random() - .5) * .3,
      vy: (Math.random() - .5) * .3,
      alpha: Math.random() * .6 + .1,
      color: Math.random() > .5 ? '201,169,110' : '255,255,240'
    };
  }

  function init() {
    resize();
    particles = Array.from({length: 60}, mkParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    }
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', init);
  init(); draw();
  return () => { cancelAnimationFrame(raf); };
}

// ── SPLASH SCREEN ──────────────────────────────
function initSplash() {
  initParticles('splash-canvas');
  const fill = $('splash-fill');
  const label = $('splash-label');
  const steps = ['Authenticating access…', 'Verifying credentials…', 'Loading your world…', 'Welcome back.'];
  let progress = 0, stepIdx = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 12 + 5;
    if (progress > 100) progress = 100;
    fill.style.width = progress + '%';
    const newIdx = Math.min(Math.floor(progress / 30), steps.length - 1);
    if (newIdx !== stepIdx) { stepIdx = newIdx; label.textContent = steps[stepIdx]; }
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => showScreen('screen-onboarding'), 600);
    }
  }, 200);
}

// ── ONBOARDING ─────────────────────────────────
function initOnboarding() {
  const slides = $('onboard-slides');
  const dots = $('onboard-dots').querySelectorAll('.dot');
  const btnNext = $('btn-onboard-next');
  const btnSkip = $('btn-onboard-skip');
  let current = 0;
  const total = 3;

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, total - 1));
    slides.querySelectorAll('.onboard-slide').forEach((s, i) => {
      s.style.transform = `translateX(${(i - current) * 100}%)`;
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    btnNext.textContent = current === total - 1 ? 'Get Started' : 'Continue';
  }

  // Init positions
  slides.querySelectorAll('.onboard-slide').forEach((s, i) => {
    s.style.transform = `translateX(${i * 100}%)`;
    s.style.position = 'absolute';
    s.style.top = 0;
  });
  slides.style.position = 'relative';

  btnNext.addEventListener('click', () => {
    if (current < total - 1) goTo(current + 1);
    else showScreen('screen-auth');
  });
  btnSkip.addEventListener('click', () => showScreen('screen-auth'));

  // Touch swipe
  let startX = 0;
  slides.addEventListener('touchstart', e => startX = e.touches[0].clientX, {passive:true});
  slides.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx < -40) goTo(current + 1);
    if (dx > 40) goTo(current - 1);
  });

  goTo(0);
}

// ── AUTH SCREEN ────────────────────────────────
function initAuth() {
  const tabLogin = $('tab-login');
  const tabApply = $('tab-apply');
  const indicator = $('tab-indicator');
  const formLogin = $('form-login');
  const formApply = $('form-apply');

  function switchTab(tab) {
    if (tab === 'login') {
      tabLogin.classList.add('active'); tabApply.classList.remove('active');
      formLogin.classList.add('active'); formApply.classList.remove('active');
      indicator.classList.remove('right');
    } else {
      tabApply.classList.add('active'); tabLogin.classList.remove('active');
      formApply.classList.add('active'); formLogin.classList.remove('active');
      indicator.classList.add('right');
    }
  }

  tabLogin.addEventListener('click', () => switchTab('login'));
  tabApply.addEventListener('click', () => switchTab('apply'));

  // Toggle password visibility
  document.querySelectorAll('.toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = $(btn.dataset.target);
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  // Login → Home
  $('btn-login').addEventListener('click', () => {
    const email = $('login-email').value.trim();
    const pass = $('login-pass').value.trim();
    if (!email || !pass) { shakeField(email ? $('login-pass').closest('.input-wrap') : $('login-email').closest('.input-wrap')); return; }
    showScreen('screen-home');
    updateGreeting();
  });

  // Apply → Waiting
  $('btn-apply').addEventListener('click', () => {
    const name = $('apply-name').value.trim();
    const email = $('apply-email').value.trim();
    if (!name || !email) { return; }
    showScreen('screen-waiting');
  });

  // Social buttons → Home
  $('btn-google').addEventListener('click', () => { showScreen('screen-home'); updateGreeting(); });
  $('btn-apple').addEventListener('click', () => { showScreen('screen-home'); updateGreeting(); });
}

function shakeField(el) {
  if (!el) return;
  el.style.animation = 'none';
  el.style.borderColor = '#c0392b';
  const kf = [
    {transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},
    {transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}
  ];
  el.animate(kf, {duration:300, easing:'ease-in-out'});
  setTimeout(() => el.style.borderColor = '', 1200);
}

// ── WAITING SCREEN ─────────────────────────────
function initWaiting() {
  initParticles('wait-canvas');
  $('btn-back-home').addEventListener('click', () => showScreen('screen-auth'));
}

// ── HOME SCREEN ────────────────────────────────
function updateGreeting() {
  const h = new Date().getHours();
  const text = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const el = $('greeting-text');
  if (el) el.textContent = text;
}

function initHome() {
  // Tilt card on mouse/touch
  const card = $('member-card');
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(600px) rotateY(${x*12}deg) rotateX(${-y*8}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });

  // Nav
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Notification modal
  $('btn-notify').addEventListener('click', () => {
    $('modal-notif').classList.add('open');
  });
  $('modal-notif-close').addEventListener('click', () => {
    $('modal-notif').classList.remove('open');
  });
  $('modal-notif').addEventListener('click', e => {
    if (e.target === $('modal-notif')) $('modal-notif').classList.remove('open');
  });

  // Quick actions ripple feedback
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.style.transform = 'scale(.92)';
      setTimeout(() => this.style.transform = '', 180);
    });
  });
}

// ── BOOT ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  initOnboarding();
  initAuth();
  initWaiting();
  initHome();
});
