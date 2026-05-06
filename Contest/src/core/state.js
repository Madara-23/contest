/**
 * core/state.js — Reactive state store
 * Simple pub/sub store. Screens subscribe to slices they need.
 */

const _state = {
  user:          null,   // logged-in user object
  session:       null,   // { token, role }
  notifications: [],
  unreadMessages: 0,
};

const _listeners = {};

export const state = {
  get(key)       { return _state[key]; },
  set(key, value) {
    _state[key] = value;
    (_listeners[key] || []).forEach(fn => fn(value));
  },
  subscribe(key, fn) {
    _listeners[key] = _listeners[key] || [];
    _listeners[key].push(fn);
    // Return unsubscribe fn
    return () => { _listeners[key] = _listeners[key].filter(f => f !== fn); };
  },
  getAll() { return { ..._state }; },
};
