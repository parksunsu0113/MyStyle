import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import { signedUrl } from '@/lib/storage';
import type { WardrobeCategory } from './upload';

type Client = SupabaseClient<Database>;

export type WardrobeItem = {
  id: string;
  name: string;
  feature: string;
  category: WardrobeCategory;
  /** 상품 이미지가 있으면 그것, 없으면 원본 사진 */
  imageUrl: string | null;
  createdAt: string;
};

/** 내 옷 목록 (최신순, RLS로 본인 것만) */
export async function listWardrobeWith(supabase: Client): Promise<WardrobeItem[]> {
  const { data, error } = await supabase
    .from('wardrobe_items')
    .select('id, name, feature, category, original_image_path, product_image_path, created_at')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return Promise.all(
    (data ?? []).map(async (row) => ({
      id: row.id,
      name: row.name,
      feature: row.feature,
      category: row.category as WardrobeCategory,
      imageUrl: await signedUrl(supabase, 'wardrobe-images', row.product_image_path ?? row.original_image_path),
      createdAt: row.created_at,
    })),
  );
}

/** 옷 삭제: Storage 파일 먼저, 그다음 행. 없는 id면 아무것도 안 함 */
export async function deleteWardrobeWith(supabase: Client, userId: string, id: string): Promise<void> {
  const { data, error } = await supabase
    .from('wardrobe_items')
    .select('original_image_path, product_image_path')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return;
  const paths = [data.original_image_path, data.product_image_path].filter((p): p is string => !!p);
  if (paths.length) {
    const { error: rmError } = await supabase.storage.from('wardrobe-images').remove(paths);
    if (rmError) throw rmError;
  }
  const { error: delError } = await supabase.from('wardrobe_items').delete().eq('id', id).eq('user_id', userId);
  if (delError) throw delError;
}
