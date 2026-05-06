/**
 * screens/MembersEventsInvite.js — Async Supabase
 */
import { router }        from '../core/router.js';
import { state }         from '../core/state.js';
import { BottomNav }     from '../components/components.js';
import { memberService, eventService, inviteService } from '../services/services.js';

export const MembersScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen members-screen'; el.id = 'screen-members';
    el.innerHTML = `<div class="loader-wrap"><div class="splash-orb sm"></div></div>`;
    app.appendChild(el);
    
    const members = await memberService.getAll();

    el.innerHTML = `
      <div class="topbar" style="padding-bottom:8px">
        <button class="btn-icon" id="btn-back-m">←</button>
        <h2 class="t-title">Members</h2>
        <div style="width:38px"></div>
      </div>
      <div class="search-bar"><div class="input-wrap"><input class="input" id="m-search" placeholder="Search members…"/></div></div>
      <div class="members-list" id="m-list"></div>`;
    
    el.appendChild(BottomNav.render());
    this._render(el, members);
    el.querySelector('#m-search').addEventListener('input', async e => {
      const q = e.target.value.trim();
      const res = q ? await memberService.search(q) : await memberService.getAll();
      this._render(el, res);
    });
    el.querySelector('#btn-back-m').addEventListener('click', () => router.navigate('#/home'));
    return el;
  },
  _render(el, members) {
    const list = el.querySelector('#m-list');
    list.innerHTML = members.map(m => `
      <div class="member-row">
        <div class="avatar md" style="background:linear-gradient(135deg,#c9a96e,#7b5c2e)">${m.avatar || m.name?.[0] || '?'}</div>
        <div class="member-row-info"><p class="name">${m.name}</p><p class="role">${m.profession || ''}</p></div>
        <span class="badge badge-gold">${m.tier === 'black' ? '◆ Black' : 'Gold'}</span>
      </div>`).join('') || '<p style="text-align:center;padding:40px;color:#5a5a5a">No members found.</p>';
  }
};

export const EventsScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen events-screen'; el.id = 'screen-events';
    el.innerHTML = `<div class="loader-wrap"><div class="splash-orb sm"></div></div>`;
    app.appendChild(el);

    const user = state.get('user');
    const events = await eventService.getUpcoming();

    el.innerHTML = `
      <div class="topbar" style="padding-bottom:8px">
        <button class="btn-icon" id="btn-back-e">←</button>
        <h2 class="t-title">Events</h2>
        <div style="width:38px"></div>
      </div>
      <div class="events-list">
        ${events.map(ev => `
          <div class="event-card card gold-hover" style="margin-bottom:14px">
            <div class="ev-body">
              <span class="badge badge-gold" style="margin-bottom:10px">${ev.type}</span>
              <h4>${ev.title}</h4>
              <p>${ev.description}</p>
              <button class="btn btn-primary sm ev-rsvp" data-id="${ev.id}">Request Access</button>
            </div>
          </div>`).join('')}
        <div style="height:90px"></div>
      </div>`;
    
    el.appendChild(BottomNav.render());
    el.querySelector('#btn-back-e').addEventListener('click', () => router.navigate('#/home'));
    return el;
  }
};

export const InviteScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen invite-screen'; el.id = 'screen-invite';
    el.innerHTML = `
      <div class="topbar screen-top"><button class="btn-icon" id="btn-back-inv">←</button><h2 class="t-title">Invite</h2><div style="width:38px"></div></div>
      <div class="screen-body screen-pad">
        <div class="invite-code-box">
          <p class="t-label">Your Invite Code</p>
          <p class="invite-code">OBS-PLATINUM</p>
          <p class="invite-code-sub">3 uses remaining</p>
        </div>
        <button class="btn btn-primary full" id="btn-gen">Generate New Code</button>
      </div>`;
    app.appendChild(el);
    el.appendChild(BottomNav.render());
    el.querySelector('#btn-back-inv').addEventListener('click', () => router.navigate('#/home'));
    return el;
  }
};
