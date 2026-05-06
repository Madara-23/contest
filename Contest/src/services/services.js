/**
 * services/services.js — Data services via Supabase
 */
import { supabase } from '../core/supabase.js';
import { state }    from '../core/state.js';

export const memberService = {
  async getAll() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved');
    return data || [];
  },

  async getById(id) {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    return data;
  },

  async search(query) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved')
      .or(`name.ilike.%${query}%,city.ilike.%${query}%,profession.ilike.%${query}%`);
    return data || [];
  }
};

export const eventService = {
  async getUpcoming() {
    const { data } = await supabase
      .from('events')
      .select('*, event_rsvps(user_id)')
      .order('date', { ascending: true });
    return data || [];
  },

  async getFeatured() {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('is_featured', true)
      .single();
    return data;
  },

  async rsvp(eventId, userId) {
    const { error } = await supabase
      .from('event_rsvps')
      .insert([{ event_id: eventId, user_id: userId }]);
    if (error) throw error;
  },

  async hasRsvp(eventId, userId) {
    if (!userId) return false;
    const { data } = await supabase
      .from('event_rsvps')
      .select('*')
      .match({ event_id: eventId, user_id: userId });
    return data && data.length > 0;
  }
};

export const messageService = {
  async getConversations(userId) {
    const { data } = await supabase
      .from('conversations')
      .select('*, messages(*)')
      .contains('participants', [userId])
      .order('updated_at', { ascending: false });
    return data || [];
  },

  async getOrCreate(u1, u2) {
    const participants = [u1, u2].sort();
    let { data: convo } = await supabase
      .from('conversations')
      .select('*')
      .contains('participants', participants)
      .single();

    if (!convo) {
      const { data, error } = await supabase
        .from('conversations')
        .insert([{ participants }])
        .select()
        .single();
      convo = data;
    }
    return convo;
  },

  async send(convoId, fromId, text) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ conversation_id: convoId, from_id: fromId, text }])
      .select()
      .single();
    
    // Update conversation timestamp
    await supabase.from('conversations').update({ updated_at: new Date() }).eq('id', convoId);
    
    return data;
  },

  subscribeToMessages(convoId, callback) {
    return supabase
      .channel(`convo:${convoId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `conversation_id=eq.${convoId}`
      }, payload => {
        callback(payload.new);
      })
      .subscribe();
  },

  async markRead(convoId, userId) {
    await supabase
      .from('messages')
      .update({ read: true })
      .match({ conversation_id: convoId })
      .not('from_id', 'eq', userId);
  },

  async unreadCount(userId) {
    // Simplified: would normally be a more complex join
    return 0; 
  }
};

export const inviteService = {
  async generate(userId) {
    // In a real app, this would be a table. For now, logic only:
    const code = 'OBS-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    return { code, maxUses: 3, uses: 0, expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() };
  }
};
