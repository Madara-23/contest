/**
 * core/supabase.js
 * Replace URL and KEY with your values from Supabase Project Settings > API
 */
const SUPABASE_URL = 'https://iehpvhzztfbnpvcedipt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_S72QCCejWoMi-l-SqbhO1g_wyxxDCyT';

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
