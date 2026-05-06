/**
 * screens/WaitingScreen.js
 */
import { router }      from '../core/router.js';
import { authService } from '../services/authService.js';
import { initParticles } from './SplashScreen.js';

export const WaitingScreen = {
  mount(app) {
    const el = document.createElement('div');
    el.className = 'screen waiting-screen'; el.id = 'screen-waiting';
    el.innerHTML = `
      <canvas id="wait-canvas" class="wait-canvas"></canvas>
      <div class="wait-content">
        <div class="wait-orb-wrap">
          <div class="wait-orb">◆</div>
          <svg class="wait-svg" viewBox="0 0 120 120">
            <circle class="wait-track" cx="60" cy="60" r="54"/>
            <circle class="wait-arc" cx="60" cy="60" r="54"/>
          </svg>
        </div>
        <div class="wait-text">
          <h2>Under Review</h2>
          <p>Your application is with our curation team. We review every submission personally.</p>
          <div class="status-steps">
            <div class="status-step done">
              <div class="dot"></div><span>Submitted</span>
            </div>
            <div class="step-line"></div>
            <div class="status-step curr">
              <div class="dot"></div><span>In Review</span>
            </div>
            <div class="step-line"></div>
            <div class="status-step">
              <div class="dot"></div><span>Decision</span>
            </div>
          </div>
          <p class="wait-eta">Typical response: <strong>3–5 business days</strong></p>
        </div>
        <button class="btn btn-ghost" id="btn-wait-back">Back to Sign In</button>
      </div>`;
    app.appendChild(el);
    initParticles('wait-canvas');
    el.querySelector('#btn-wait-back').addEventListener('click', () => {
      authService.logout();
      router.navigate('#/auth');
    });
    return el;
  },
};
