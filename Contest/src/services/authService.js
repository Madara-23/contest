/**
 * services/authService.js — Supabase Auth Integration
 */
import { supabase } from '../core/supabase.js';
import { state }    from '../core/state.js';

export const authService = {
  async register({ email, password, name, profession, statement }) {
    // 1. Sign up user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    });
    if (error) throw error;

    // 2. Create application record
    const { error: appErr } = await supabase
      .from('applications')
      .insert([{ 
        user_id: data.user.id, 
        name, 
        email, 
        profession, 
        statement, 
        status: 'pending' 
      }]);
    if (appErr) throw appErr;

    return data;
  },

  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // Fetch profile
    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    if (profErr) throw profErr;

    state.set('user', profile);
    state.set('session', data.session);
    return { user: profile, session: data.session };
  },

  async logout() {
    await supabase.auth.signOut();
    state.set('user', null);
    state.set('session', null);
    sessionStorage.removeItem('obs_session');
  },

  async restoreSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (profile) {
      state.set('user', profile);
      state.set('session', session);
      return true;
    }
    return false;
  },

  async updateProfile(updates) {
    const user = state.get('user');
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();
    if (error) throw error;
    state.set('user', data);
    return data;
  }
};
