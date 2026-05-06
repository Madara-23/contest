/**
 * screens/HomeScreen.js — Dashboard (Async Supabase)
 */
import { router }       from '../core/router.js';
import { state }        from '../core/state.js';
import { BottomNav, Modal } from '../components/components.js';
import { eventService, memberService, messageService } from '../services/services.js';

export const HomeScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen home-screen'; el.id = 'screen-home';
    
    // Initial skeleton/loading
    el.innerHTML = `<div class="loader-wrap"><div class="splash-orb sm"></div><p>Loading your dashboard…</p></div>`;
    app.appendChild(el);

    const user      = state.get('user');
    const hour      = new Date().getHours();
    const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    
    // Async data fetch
    const [featured, nearby, unread] = await Promise.all([
      eventService.getFeatured(),
      memberService.getAll(),
      messageService.unreadCount(user?.id || '')
    ]);

    const memberNum = String(Math.abs((user?.id || '0').charCodeAt(0) * 7 % 9999)).padStart(5, '0');

    el.innerHTML = `
      <div class="topbar">
        <div class="topbar-left">
          <div class="avatar md" style="background:${_avatarGrad(user?.name)}">${user?.avatar || user?.name?.[0] || '?'}</div>
          <div>
            <p class="topbar-greeting">${greeting}</p>
            <p class="topbar-name">${user?.name || 'Member'}</p>
          </div>
        </div>
        <div>
          <button class="btn-icon" id="btn-notif" aria-label="Notifications">
            🔔${unread > 0 ? '<span class="notif-badge"></span>' : ''}
          </button>
        </div>
      </div>

      <div class="screen-body" id="home-body">
        <div class="member-card" id="mc">
          <div class="mc-bg"></div>
          <div class="mc-content">
            <div class="flex justify-between items-center">
              <span class="mc-tier">◆ ${user?.tier?.toUpperCase() || 'BLACK'} CARD</span>
              <span class="mc-id">#${memberNum}</span>
            </div>
            <p class="mc-name">${user?.name || 'Member'}</p>
            <div class="flex justify-between items-center">
              <span class="mc-since">Member since ${new Date(user?.joined_at || Date.now()).getFullYear()}</span>
              <span class="mc-status">● ${user?.status === 'approved' ? 'Active' : 'Pending'}</span>
            </div>
          </div>
        </div>

        <div class="screen-pad">
          <div class="section-header"><h3>Quick Access</h3></div>
          <div class="quick-grid">
            <button class="quick-btn" data-nav="#/events"><span class="q-icon">◈</span>Events</button>
            <button class="quick-btn" data-nav="#/members"><span class="q-icon">◉</span>Members</button>
            <button class="quick-btn" data-nav="#/messages"><span class="q-icon">◇</span>Messages</button>
            <button class="quick-btn" data-nav="#/invite"><span class="q-icon">✦</span>Invite</button>
          </div>
          <div class="section-header"><h3>Featured</h3><a href="#" id="see-events">See all</a></div>
        </div>

        ${featured ? `
        <div class="event-card card gold-hover" id="ev-featured">
          <div class="ev-img"></div>
          <div class="ev-body">
            <span class="badge badge-gold" style="margin-bottom:10px">${featured.type}</span>
            <h4>${featured.title}</h4>
            <p>${featured.description}</p>
            <div class="ev-meta">
              <span>📅 ${_fmtDate(featured.date)}</span>
              <span>📍 ${featured.city}</span>
            </div>
            <button class="btn btn-primary sm" id="btn-rsvp">Request Access</button>
          </div>
        </div>` : '<div class="card" style="margin:0 20px;padding:20px;text-align:center;color:#5a5a5a">No featured events today.</div>'}

        <div class="screen-pad">
          <div class="section-header"><h3>Members</h3><a href="#" id="see-members">See all</a></div>
        </div>
        <div class="members-row">
          ${nearby.slice(0,6).map(m => `
            <div class="member-pill" data-id="${m.id}">
              <div class="avatar md" style="background:${_avatarGrad(m.name)}">${m.avatar || m.name[0]}</div>
              <span class="name">${m.name.split(' ')[0]}</span>
              <span class="badge badge-gold" style="font-size:9px">${m.profession?.split('/')[0].trim() || ''}</span>
            </div>`).join('')}
        </div>
        <div style="height:90px"></div>
      </div>`;

    el.appendChild(BottomNav.render());
    this._init(el, user, featured);
    return el;
  },

  _init(el, user, featured) {
    const card = el.querySelector('#mc');
    if (card) {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - .5;
        const y = (e.clientY - r.top)  / r.height - .5;
        card.style.transform = `perspective(600px) rotateY(${x*12}deg) rotateX(${-y*8}deg) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    }

    el.querySelectorAll('.quick-btn[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => router.navigate(btn.dataset.nav));
    });

    el.querySelector('#btn-rsvp')?.addEventListener('click', async (e) => {
      try {
        await eventService.rsvp(featured.id, user?.id);
        e.target.textContent = '✓ Requested';
      } catch(err) { console.error(err); }
    });

    el.querySelector('#see-events')?.addEventListener('click', e => { e.preventDefault(); router.navigate('#/events'); });
    el.querySelector('#see-members')?.addEventListener('click', e => { e.preventDefault(); router.navigate('#/members'); });
    el.querySelector('#btn-notif')?.addEventListener('click', () => _showNotifModal());
  },
};

function _showNotifModal() {
  Modal.create({
    title: 'Notifications',
    content: `<div style="padding:20px;text-align:center;color:#5a5a5a">No new notifications.</div>`,
  });
}

function _avatarGrad(name = '') {
  const colors = ['linear-gradient(135deg,#c9a96e,#7b5c2e)','linear-gradient(135deg,#6e8fc9,#2e4a7b)','linear-gradient(135deg,#c96e8f,#7b2e4a)'];
  return colors[(name || '').charCodeAt(0) % colors.length] || colors[0];
}
function _fmtDate(iso) { return new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }); }
