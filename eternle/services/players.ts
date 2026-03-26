import { supabase } from '@/lib/supabase';

export async function createPlayer(displayName: string) {
  const { data, error } = await supabase
    .from('players')
    .insert({ display_name: displayName })
    .select()
    .single();

  if (error) throw error;
  return data as { id: string; display_name: string; created_at: string };
}