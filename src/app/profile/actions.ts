'use server';

import { revalidatePath } from 'next/cache';
import { getApiUser } from '@/lib/auth/session';
import { saveProfileWith, type SaveProfileResult } from '@/lib/profile';

export async function saveProfile(input: unknown): Promise<SaveProfileResult> {
  const session = await getApiUser();
  if (!session) return { ok: false, errors: { form: '로그인이 필요해요. 다시 로그인해 주세요.' } };
  const result = await saveProfileWith(session.supabase, session.user.id, input);
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}
