'use server';

import { revalidatePath } from 'next/cache';
import { getApiUser } from '@/lib/auth/session';
import { deleteCoordiWith } from '@/lib/coordi/history';

export type DeleteCoordiResult = { ok: true } | { ok: false; error: string };

/** 코디 기록 삭제 (행 + Storage 이미지) */
export async function deleteCoordi(id: string): Promise<DeleteCoordiResult> {
  const session = await getApiUser();
  if (!session) return { ok: false, error: '로그인이 필요해요.' };
  if (typeof id !== 'string' || !id) return { ok: false, error: '잘못된 요청이에요.' };
  try {
    await deleteCoordiWith(session.supabase, session.user.id, id);
  } catch (e) {
    console.error('[history] 삭제 실패', e);
    return { ok: false, error: '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.' };
  }
  revalidatePath('/history');
  return { ok: true };
}
