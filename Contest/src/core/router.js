/**
 * core/router.js — Hash-based SPA router with route guards
 */
import { state } from './state.js';

const routes = {};  // { '#/path': { component, guard? } }

export const router = {
  register(hash, component, guard = null) {
    routes[hash] = { component, guard };
  },

  async navigate(hash) {
    const route = routes[hash];
    if (!route) { this.navigate('#/home'); return; }

    // Run guard if present
    if (route.guard) {
      const redirect = route.guard();
      if (redirect) { this.navigate(redirect); return; }
    }

    // Transition out current screen
    const current = document.querySelector('.screen.active');
    if (current) {
      current.classList.add('exit');
      setTimeout(() => current.classList.remove('active', 'exit'), 400);
    }

    // Mount next screen
    const app = document.getElementById('app');
    let screen = document.getElementById(hash.replace('#/', 'screen-').replace('/', '-'));
    if (!screen) {
      screen = await route.component.mount(app);
    }
    setTimeout(() => screen.classList.add('active'), 20);

    window.location.hash = hash;
    state.set('currentRoute', hash);
  },
};

// ── Route Guards ───────────────────────────────
export const guards = {
  requireAuth() {
    return () => {
      const session = state.get('session');
      if (!session) return '#/auth';
      return null;
    };
  },
  requireApproved() {
    return () => {
      const session = state.get('session');
      if (!session) return '#/auth';
      const user = state.get('user');
      if (user?.status === 'pending') return '#/waiting';
      if (user?.status !== 'approved') return '#/auth';
      return null;
    };
  },
  requireAdmin() {
    return () => {
      const session = state.get('session');
      if (!session) return '#/auth';
      const user = state.get('user');
      if (user?.role !== 'admin') return '#/home';
      return null;
    };
  },
  unauthOnly() {
    return () => {
      const session = state.get('session');
      if (session) {
        const user = state.get('user');
        return user?.status === 'approved' ? '#/home' : '#/waiting';
      }
      return null;
    };
  },
};
