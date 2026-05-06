/**
 * screens/MessagesScreen.js — Realtime Supabase Edition
 */
import { router }         from '../core/router.js';
import { state }          from '../core/state.js';
import { BottomNav, Toast } from '../components/components.js';
import { messageService, memberService } from '../services/services.js';

export const MessagesScreen = {
  async mount(app) {
    const el = document.createElement('div');
    el.className = 'screen messages-screen'; el.id = 'screen-messages';
    el.innerHTML = `<div class="loader-wrap"><div class="loader-orb"></div></div>`;
    app.appendChild(el);

    const user = state.get('user');
    const convos = await messageService.getConversations(user?.id);

    el.innerHTML = `
      <div class="topbar screen-top">
        <h2 class="t-title">Messages</h2>
        <button class="btn-icon" id="btn-new-msg">✎</button>
      </div>
      <div class="convo-list" id="convo-list">
        ${convos.length ? convos.map(c => {
          const last = c.messages[c.messages.length - 1];
          return `
            <div class="convo-row" data-cid="${c.id}">
              <div class="avatar md" style="background:linear-gradient(135deg,#c9a96e,#7b5c2e)">M</div>
              <div class="convo-info">
                <p class="convo-name">Conversation</p>
                <p class="convo-last">${last?.text || 'No messages'}</p>
              </div>
              <span class="convo-time">${last ? _timeAgo(last.sent_at) : ''}</span>
            </div>`;
        }).join('') : '<p style="text-align:center;padding:40px;color:#5a5a5a">No conversations yet.</p>'}
      </div>`;
    
    el.appendChild(BottomNav.render());
    
    el.querySelectorAll('.convo-row').forEach(row => {
      row.addEventListener('click', () => ThreadScreen.open(app, row.dataset.cid));
    });

    return el;
  }
};

export const ThreadScreen = {
  async open(app, convoId) {
    const user = state.get('user');
    const el = document.createElement('div');
    el.className = 'screen thread-screen active'; el.id = 'screen-thread';
    el.style.zIndex = '3000'; // Above normal screens
    
    el.innerHTML = `
      <div class="thread-header">
        <button class="btn-icon" id="btn-thread-back">←</button>
        <div class="avatar sm" style="background:linear-gradient(135deg,#c9a96e,#7b5c2e)">M</div>
        <div><p style="font-size:14px;font-weight:500">Member</p></div>
      </div>
      <div class="thread-messages" id="thread-msgs"></div>
      <div class="thread-input">
        <input class="input" id="msg-input" placeholder="Message…"/>
        <button class="btn btn-primary sm" id="btn-send">Send</button>
      </div>`;
    
    app.appendChild(el);

    const msgsContainer = el.querySelector('#thread-msgs');
    
    // Initial messages
    const convos = await messageService.getConversations(user.id);
    const convo = convos.find(c => c.id === convoId);
    if (convo) {
      convo.messages.forEach(m => _appendMsg(msgsContainer, m, user.id));
      msgsContainer.scrollTop = msgsContainer.scrollHeight;
    }

    // ⚡ SUBSCRIBE TO REALTIME
    const subscription = messageService.subscribeToMessages(convoId, (newMsg) => {
      if (newMsg.from_id !== user.id) {
        _appendMsg(msgsContainer, newMsg, user.id);
        msgsContainer.scrollTop = msgsContainer.scrollHeight;
      }
    });

    // Event Listeners
    el.querySelector('#btn-thread-back').addEventListener('click', () => {
      subscription.unsubscribe();
      el.remove();
    });

    const send = async () => {
      const input = el.querySelector('#msg-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      try {
        const msg = await messageService.send(convoId, user.id, text);
        _appendMsg(msgsContainer, msg, user.id);
        msgsContainer.scrollTop = msgsContainer.scrollHeight;
      } catch(e) { Toast.error('Failed to send'); }
    };

    el.querySelector('#btn-send').addEventListener('click', send);
    el.querySelector('#msg-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  }
};

function _appendMsg(container, m, userId) {
  const wrap = document.createElement('div');
  wrap.className = `msg-wrap ${m.from_id === userId ? 'mine' : 'theirs'}`;
  wrap.style.cssText = `display:flex;flex-direction:column;align-items:${m.from_id === userId ? 'flex-end' : 'flex-start'};margin-bottom:12px`;
  wrap.innerHTML = `<div class="msg-bubble ${m.from_id === userId ? 'mine' : 'theirs'}">${m.text}</div><span class="msg-time">Just now</span>`;
  container.appendChild(wrap);
}

function _timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m`;
  return `${Math.floor(m/60)}h`;
}
