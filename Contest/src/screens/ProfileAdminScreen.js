/**
 * screens/ProfileAdminScreen.js — Async Supabase
 */
import { router }       from '../core/router.js';
import { state }        from '../core/state.js';
import { authService }  from '../services/authService.js';
import { applicationService } from '../services/applicationService.js';
import { BottomNav, Toast } from '../components/components.js';

export const ProfileScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen profile-screen'; el.id = 'screen-profile';
    const user = state.get('user');

    el.innerHTML = `
      <div class="profile-hero">
        <div class="avatar xl" style="background:linear-gradient(135deg,#c9a96e,#7b5c2e)">${user?.avatar || user?.name?.[0] || '?'}</div>
        <p class="profile-name">${user?.name}</p>
        <p class="profile-role">${user?.profession || ''}</p>
      </div>
      <div class="screen-body screen-pad">
        <button class="btn btn-danger full" id="btn-logout">Sign Out</button>
      </div>`;
    
    el.appendChild(BottomNav.render());
    el.querySelector('#btn-logout').addEventListener('click', async () => {
      await authService.logout();
      router.navigate('#/auth');
    });
    return el;
  }
};

export const AdminScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen admin-screen'; el.id = 'screen-admin';
    el.innerHTML = `<div class="loader-wrap"><div class="splash-orb sm"></div></div>`;
    app.appendChild(el);

    const apps = await applicationService.getAll();

    el.innerHTML = `
      <div class="topbar screen-top"><h2 class="t-title">Admin Panel</h2></div>
      <div class="screen-body screen-pad" id="admin-body">
        ${apps.map(a => `
          <div class="app-card card">
            <h4>${a.name}</h4>
            <p>${a.profession}</p>
            <p style="font-size:12px;margin:10px 0">"${a.statement}"</p>
            <div class="flex gap-10">
              <button class="btn btn-primary sm btn-approve" data-id="${a.id}">Approve</button>
              <button class="btn btn-ghost sm btn-reject" data-id="${a.id}">Reject</button>
            </div>
          </div>`).join('') || '<p>No pending applications.</p>'}
      </div>`;
    
    el.querySelectorAll('.btn-approve').forEach(btn => {
      btn.addEventListener('click', async () => {
        await applicationService.approve(btn.dataset.id, state.get('user').id);
        Toast.success('Approved');
        router.navigate('#/admin');
      });
    });
    return el;
  }
};
