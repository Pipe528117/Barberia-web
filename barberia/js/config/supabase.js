import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

const SUPABASE_URL = 'https://jvjhbauuvfdgbzxmpqmp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AW-iBGPhv_KcJVWeyaUDZg_sgEnVIdO';

export const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

export const ok = ({ data, error }) => { if (error) throw error; return data; };