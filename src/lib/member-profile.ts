import type { Komika } from '@/lib/types';
import { supabase } from '@/lib/supabase';

export async function loadMemberKomikaProfile() {
  const { data, error } = await supabase.rpc('get_member_komika_profile');
  return { profile: data as Komika | null, error };
}
