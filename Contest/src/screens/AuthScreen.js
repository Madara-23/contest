/**
 * screens/AuthScreen.js — Supabase Compatible
 */
import { router }      from '../core/router.js';
import { authService } from '../services/authService.js';
import { Toast }       from '../components/components.js';

export const AuthScreen = {
  mount(app) {
    const el = document.createElement('div');
    el.className = 'screen auth-screen'; el.id = 'screen-auth';
    el.innerHTML = `
      <div class="auth-bg"><div class="auth-glow g1"></div><div class="auth-glow g2"></div></div>
      <div class="auth-header">
        <div class="logo-mark"><span class="diamond">◆</span><span class="wordmark">OBSIDIAN</span></div>
      </div>
      <div class="auth-tabs">
        <button class="auth-tab active" data-tab="login">Sign In</button>
        <button class="auth-tab" data-tab="apply">Apply</button>
        <div class="tab-indicator" id="tab-ind"></div>
      </div>

      <!-- Login -->
      <div class="auth-form active" id="form-login">
        <div class="field">
          <label class="field-label">Email Address</label>
          <div class="input-wrap"><input class="input" id="l-email" type="email" placeholder="you@example.com"/></div>
        </div>
        <div class="field">
          <label class="field-label">Passphrase</label>
          <div class="input-wrap"><input class="input" id="l-pass" type="password" placeholder="••••••••"/></div>
        </div>
        <button class="btn btn-primary full" id="btn-login">Enter OBSIDIAN</button>
        <p style="text-align:center;font-size:12px;margin-top:20px;color:#5a5a5a">Demo Admin: admin@obsidian.app / admin1234</p>
      </div>

      <!-- Apply -->
      <div class="auth-form" id="form-apply">
        <div class="field">
          <label class="field-label">Full Name</label>
          <div class="input-wrap"><input class="input" id="a-name" type="text" placeholder="Your name"/></div>
        </div>
        <div class="field">
          <label class="field-label">Email Address</label>
          <div class="input-wrap"><input class="input" id="a-email" type="email" placeholder="you@example.com"/></div>
        </div>
        <div class="field">
          <label class="field-label">Passphrase</label>
          <div class="input-wrap"><input class="input" id="a-pass" type="password" placeholder="Min 8 chars"/></div>
        </div>
        <div class="field">
          <label class="field-label">Profession</label>
          <div class="input-wrap"><input class="input" id="a-prof" placeholder="e.g. Founder"/></div>
        </div>
        <div class="field">
          <label class="field-label">Why should you be a member?</label>
          <textarea class="textarea" id="a-why" rows="2"></textarea>
        </div>
        <button class="btn btn-primary full" id="btn-apply">Submit Application</button>
      </div>`;
    app.appendChild(el);
    this._init(el);
    return el;
  },

  _init(el) {
    el.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const t = tab.dataset.tab;
        el.querySelectorAll('.auth-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
        el.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.id === `form-${t}`));
        el.querySelector('#tab-ind').classList.toggle('right', t === 'apply');
      });
    });

    el.querySelector('#btn-login').addEventListener('click', () => this._login(el));
    el.querySelector('#btn-apply').addEventListener('click', () => this._apply(el));
  },

  async _login(el) {
    const email = el.querySelector('#l-email').value.trim();
    const pass  = el.querySelector('#l-pass').value;
    if (!email || !pass) return;

    const btn = el.querySelector('#btn-login');
    btn.disabled = true; btn.textContent = 'Verifying…';
    try {
      const { user } = await authService.login(email, pass);
      _route(user);
    } catch(e) {
      Toast.error(e.message);
      btn.disabled = false; btn.textContent = 'Enter OBSIDIAN';
    }
  },

  async _apply(el) {
    const data = {
      name: el.querySelector('#a-name').value.trim(),
      email: el.querySelector('#a-email').value.trim(),
      password: el.querySelector('#a-pass').value,
      profession: el.querySelector('#a-prof').value,
      statement: el.querySelector('#a-why').value.trim(),
    };
    if (!data.name || !data.email || !data.password) return;

    const btn = el.querySelector('#btn-apply');
    btn.disabled = true; btn.textContent = 'Submitting…';
    try {
      await authService.register(data);
      router.navigate('#/waiting');
    } catch(e) {
      Toast.error(e.message);
      btn.disabled = false; btn.textContent = 'Submit Application';
    }
  }
};

function _route(user) {
  if (user.role === 'admin') { router.navigate('#/admin'); return; }
  router.navigate(user.status === 'approved' ? '#/home' : '#/waiting');
}
