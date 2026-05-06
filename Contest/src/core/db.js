/**
 * core/db.js — LocalStorage database adapter
 * Provides namespaced CRUD operations.
 * Swap this module's internals to connect to a real API.
 */

const NS = 'obsidian_';

export const db = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(NS + key)); }
    catch { return null; }
  },
  set(key, value) {
    localStorage.setItem(NS + key, JSON.stringify(value));
    return value;
  },
  remove(key) { localStorage.removeItem(NS + key); },
  clear()     { Object.keys(localStorage).filter(k => k.startsWith(NS)).forEach(k => localStorage.removeItem(k)); },

  // Collection helpers
  getAll(key)       { return this.get(key) || []; },
  push(key, item)   { const arr = this.getAll(key); arr.push(item); this.set(key, arr); return item; },
  update(key, id, patch) {
    const arr = this.getAll(key);
    const idx = arr.findIndex(x => x.id === id);
    if (idx === -1) return null;
    arr[idx] = { ...arr[idx], ...patch };
    this.set(key, arr);
    return arr[idx];
  },
  findById(key, id)   { return this.getAll(key).find(x => x.id === id) || null; },
  findWhere(key, pred){ return this.getAll(key).filter(pred); },
  deleteById(key, id) { this.set(key, this.getAll(key).filter(x => x.id !== id)); },
};
