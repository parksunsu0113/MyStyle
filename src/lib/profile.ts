import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import type { BodyInfo, Gender } from '@/lib/body/limits';
import { validateBody, type BodyErrors } from '@/lib/body/validate';

type Db = SupabaseClient<Database>;
type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export type SaveProfileResult = { ok: true } | { ok: false; errors: BodyErrors & { form?: string } };

export function rowToBody(row: ProfileRow): BodyInfo {
  return {
    gender: row.gender as Gender,
    height: Number(row.height),
    weight: Number(row.weight),
    shoulderWidth: row.shoulder_width,
    thigh: row.thigh,
    chest: row.chest,
    waist: row.waist,
    arm: row.arm,
    shoeSize: row.shoe_size,
  };
}

export async function saveProfileWith(supabase: Db, userId: string, input: unknown): Promise<SaveProfileResult> {
  const v = validateBody(input);
  if (!v.ok) return { ok: false, errors: v.errors };
  const b = v.value;
  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      gender: b.gender,
      height: b.height,
      weight: b.weight,
      shoulder_width: b.shoulderWidth,
      thigh: b.thigh,
      chest: b.chest,
      waist: b.waist,
      arm: b.arm,
      shoe_size: b.shoeSize,
    },
    { onConflict: 'id' },
  );
  if (error) return { ok: false, errors: { form: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' } };
  return { ok: true };
}

export async function getProfileWith(supabase: Db, userId: string): Promise<BodyInfo | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  return data ? rowToBody(data) : null;
}
