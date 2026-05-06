/**
 * services/applicationService.js — Admin application management
 */
import { supabase } from '../core/supabase.js';

export const applicationService = {
  async getAll() {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .order('submitted_at', { ascending: false });
    return data || [];
  },

  async approve(appId, adminId) {
    // 1. Get application
    const { data: app } = await supabase.from('applications').select('*').eq('id', appId).single();
    if (!app) return;

    // 2. Update profile status
    await supabase.from('profiles').update({ status: 'approved' }).eq('id', app.user_id);

    // 3. Update application status
    await supabase.from('applications').update({
      status: 'approved',
      reviewed_at: new Date(),
      reviewed_by: adminId
    }).eq('id', appId);
  },

  async reject(appId, adminId) {
    const { data: app } = await supabase.from('applications').select('*').eq('id', appId).single();
    if (!app) return;

    await supabase.from('profiles').update({ status: 'rejected' }).eq('id', app.user_id);
    await supabase.from('applications').update({
      status: 'rejected',
      reviewed_at: new Date(),
      reviewed_by: adminId
    }).eq('id', appId);
  }
};
