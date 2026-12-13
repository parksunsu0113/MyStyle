import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import { signedUrl } from '@/lib/storage';
import { normalizeRecommendation, type OutfitRecommendation } from './types';

type Db = SupabaseClient<Database>;

export interface CoordiHistoryItem {
  id: string;
  placeName: string;
  categoryName: string;
  createdAt: string;
  recommendation: OutfitRecommendation;
  imageUrl: string | null;
}

const BUCKET = 'coordi-images';
const LIST_LIMIT = 60;

/** 내 코디 기록 최신순 (RLS로 본인 행만 보임) + 이미지 서명 URL */
export async function listCoordiWith(supabase: Db): Promise<CoordiHistoryItem[]> {
  const { data, error } = await supabase
    .from('coordi_history')
    .select('id, place_name, category_name, created_at, recommendation, image_path')
    .order('created_at', { ascending: false })
    .limit(LIST_LIMIT);
  if (error) throw new Error(`코디 기록 조회 실패: ${error.message}`);
  return Promise.all(
    (data ?? []).map(async (row) => ({
      id: row.id,
      placeName: row.place_name,
      categoryName: row.category_name,
      createdAt: row.created_at,
      recommendation: normalizeRecommendation(row.recommendation),
      imageUrl: await signedUrl(supabase, BUCKET, row.image_path),
    })),
  );
}

/** 코디 기록 1개 삭제: Storage 이미지가 있으면 먼저 지우고 행을 지운다. 없는 행이면 아무것도 안 함 */
export async function deleteCoordiWith(supabase: Db, userId: string, id: string): Promise<void> {
  const { data: row, error } = await supabase
    .from('coordi_history')
    .select('image_path')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(`코디 기록 조회 실패: ${error.message}`);
  if (!row) return;
  if (row.image_path) {
    const { error: removeError } = await supabase.storage.from(BUCKET).remove([row.image_path]);
    if (removeError) throw new Error(`이미지 삭제 실패: ${removeError.message}`);
  }
  const { error: deleteError } = await supabase.from('coordi_history').delete().eq('id', id).eq('user_id', userId);
  if (deleteError) throw new Error(`코디 기록 삭제 실패: ${deleteError.message}`);
}
