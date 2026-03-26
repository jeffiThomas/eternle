import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://erzpgprocyiubtlzkjdd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_NUAa9NAG4p_qZa0TR6YqqQ_6E_upJqr';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);