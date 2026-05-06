/**
 * components/Toast.js — Global toast notifications
 */
export const Toast = {
  show(message, type = 'default', duration = 3000) {
    const container = document.getElementById('toast-container');
    const icons = { success: '✓', error: '✕', default: '◆' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type] || '◆'}</span><span>${message}</span>`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, duration);
  },
  success(msg) { this.show(msg, 'success'); },
  error(msg)   { this.show(msg, 'error'); },
};

/**
 * components/Modal.js — Reusable bottom-sheet modal factory
 */
export const Modal = {
  create({ title, content, id = 'modal-' + Date.now() }) {
    // Remove existing
    document.getElementById(id)?.remove();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay'; overlay.id = id;
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-handle"></div>
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="btn-icon modal-close-btn" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">${content}</div>
      </div>`;
    document.body.appendChild(overlay);

    const close = () => {
      overlay.classList.remove('open');
      setTimeout(() => overlay.remove(), 400);
    };
    overlay.querySelector('.modal-close-btn').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

    // Open
    requestAnimationFrame(() => overlay.classList.add('open'));
    return { overlay, close };
  },
};

/**
 * components/BottomNav.js — Persistent navigation bar
 */
import { router } from '../core/router.js';
import { state }  from '../core/state.js';

const NAV_ITEMS = [
  { hash: '#/home',     label: 'Home',     icon: svgHome()    },
  { hash: '#/members',  label: 'Members',  icon: svgMembers() },
  { hash: '#/events',   label: 'Events',   icon: svgEvents()  },
  { hash: '#/messages', label: 'Messages', icon: svgMsg(),  badge: true },
  { hash: '#/profile',  label: 'Profile',  icon: svgProfile() },
];

export const BottomNav = {
  render() {
    const nav = document.createElement('nav');
    nav.className = 'bottom-nav'; nav.id = 'bottom-nav';

    NAV_ITEMS.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'nav-item'; btn.dataset.hash = item.hash;
      btn.innerHTML = `
        ${item.icon}
        ${item.badge ? '<span class="nav-badge" id="msg-badge" style="display:none"></span>' : ''}
        <span>${item.label}</span>`;
      btn.addEventListener('click', () => router.navigate(item.hash));
      nav.appendChild(btn);
    });

    // Sync active state with route
    state.subscribe('currentRoute', hash => {
      nav.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.hash === hash);
      });
    });

    return nav;
  },

  updateBadge(count) {
    const badge = document.getElementById('msg-badge');
    if (!badge) return;
    badge.style.display = count > 0 ? 'block' : 'none';
  },
};

// SVG icons
function svgHome()    { return `<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`; }
function svgMembers() { return `<svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2"/><path d="M16 3.13a4 4 0 010 7.75M21 21v-2a4 4 0 00-3-3.87"/></svg>`; }
function svgEvents()  { return `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`; }
function svgMsg()     { return `<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`; }
function svgProfile() { return `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`; }
