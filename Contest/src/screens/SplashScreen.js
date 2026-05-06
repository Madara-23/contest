/**
 * screens/SplashScreen.js
 */
import { router } from '../core/router.js';

export const SplashScreen = {
  mount(app) {
    const el = document.createElement('div');
    el.className = 'screen splash-screen'; el.id = 'screen-splash';
    el.innerHTML = `
      <canvas id="splash-canvas" class="splash-canvas"></canvas>
      <div class="splash-content">
        <div class="splash-orb-wrap">
          <div class="splash-orb"></div>
          <div class="orb-ring r1"></div>
          <div class="orb-ring r2"></div>
          <div class="orb-ring r3"></div>
        </div>
        <div class="splash-logo">
          <span class="diamond">◆</span>
          <div class="wordmark">OBSIDIAN</div>
          <p class="subtitle">Private Membership</p>
        </div>
        <div class="splash-loader">
          <div class="progress-bar"><div class="progress-fill" id="splash-progress"></div></div>
          <p class="splash-label" id="splash-label">Authenticating access…</p>
        </div>
      </div>`;
    app.appendChild(el);
    this._animate(el);
    return el;
  },

  _animate(el) {
    initParticles('splash-canvas');
    const fill  = el.querySelector('#splash-progress');
    const label = el.querySelector('#splash-label');
    const steps = ['Authenticating access…','Verifying credentials…','Loading your world…','Welcome back.'];
    let pct = 0, stepIdx = 0;

    const interval = setInterval(() => {
      pct += Math.random() * 14 + 4;
      if (pct > 100) pct = 100;
      fill.style.width = pct + '%';
      const idx = Math.min(Math.floor(pct / 30), steps.length - 1);
      if (idx !== stepIdx) { stepIdx = idx; label.textContent = steps[stepIdx]; }
      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(() => router.navigate('#/onboarding'), 600);
      }
    }, 220);
  },
};

// Particle canvas helper (shared)
export function initParticles(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  const resize = () => {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };
  const mk = () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 1.4 + .3,
    vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3,
    a: Math.random()*.5+.1,
    c: Math.random()>.5 ? '201,169,110' : '245,245,240',
  });

  resize();
  particles = Array.from({length:55}, mk);

  const draw = () => {
    ctx.clearRect(0,0,W,H);
    for (const p of particles) {
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(${p.c},${p.a})`; ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x<0) p.x=W; if (p.x>W) p.x=0;
      if (p.y<0) p.y=H; if (p.y>H) p.y=0;
    }
    requestAnimationFrame(draw);
  };
  window.addEventListener('resize', resize);
  draw();
}
