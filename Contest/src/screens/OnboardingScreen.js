/**
 * screens/OnboardingScreen.js
 */
import { router } from '../core/router.js';

const SLIDES = [
  {
    visual: `<div class="ob-card"><span class="icon">✦</span><p class="tag">Curated</p></div>`,
    title:  'By Invitation.<br/><em>Or Application.</em>',
    body:   'Every member is hand-selected. No algorithms. No shortcuts. Just a community worth belonging to.',
  },
  {
    visual: `<div class="ob-globe">
      <div class="globe-ring g1"></div><div class="globe-ring g2"></div><div class="globe-ring g3"></div>
      <div class="globe-dot" style="--a:20deg"></div><div class="globe-dot" style="--a:120deg"></div>
      <div class="globe-dot" style="--a:220deg"></div><div class="globe-dot" style="--a:310deg"></div>
    </div>`,
    title: 'A World<br/><em>Without Borders.</em>',
    body:  'Connect with verified founders, creatives, and visionaries across 60+ cities worldwide.',
  },
  {
    visual: `<div class="ob-prism"><div class="prism-face f1"></div><div class="prism-face f2"></div><div class="prism-face f3"></div></div>`,
    title: 'Access the<br/><em>Unreachable.</em>',
    body:  'Private dinners, closed-door briefings, and opportunities you won\'t find anywhere else.',
  },
];

export const OnboardingScreen = {
  mount(app) {
    const el = document.createElement('div');
    el.className = 'screen onboard-screen'; el.id = 'screen-onboarding';

    el.innerHTML = `
      <div class="onboard-slides" id="ob-slides">
        ${SLIDES.map((s, i) => `
          <div class="onboard-slide" data-i="${i}">
            <div class="onboard-visual">${s.visual}</div>
            <div class="onboard-text">
              <h2>${s.title}</h2><p>${s.body}</p>
            </div>
          </div>`).join('')}
      </div>
      <div class="onboard-footer">
        <div class="dots" id="ob-dots">
          ${SLIDES.map((_,i) => `<span class="dot${i===0?' active':''}"></span>`).join('')}
        </div>
        <button class="btn btn-primary full" id="btn-ob-next">Continue</button>
        <button class="btn btn-ghost full" id="btn-ob-skip">Skip intro</button>
      </div>`;
    app.appendChild(el);
    this._init(el);
    return el;
  },

  _init(el) {
    let cur = 0;
    const slides = el.querySelectorAll('.onboard-slide');
    const dots   = el.querySelectorAll('.dot');

    slides.forEach((s, i) => { s.style.transform = `translateX(${i*100}%)`; });

    const goTo = idx => {
      cur = Math.max(0, Math.min(idx, SLIDES.length - 1));
      slides.forEach((s, i) => s.style.transform = `translateX(${(i - cur) * 100}%)`);
      dots.forEach((d, i) => d.classList.toggle('active', i === cur));
      el.querySelector('#btn-ob-next').textContent = cur === SLIDES.length - 1 ? 'Get Started' : 'Continue';
    };

    el.querySelector('#btn-ob-next').addEventListener('click', () => {
      if (cur < SLIDES.length - 1) goTo(cur + 1);
      else router.navigate('#/auth');
    });
    el.querySelector('#btn-ob-skip').addEventListener('click', () => router.navigate('#/auth'));

    // Swipe support
    let sx = 0;
    el.addEventListener('touchstart', e => sx = e.touches[0].clientX, {passive:true});
    el.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      if (dx < -40) goTo(cur + 1); else if (dx > 40) goTo(cur - 1);
    });

    goTo(0);
  },
};
