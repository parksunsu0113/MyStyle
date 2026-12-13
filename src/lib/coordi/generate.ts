import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/lib/supabase/database.types';
import type { BodyInfo } from '@/lib/body/limits';
import { fillMissing } from '@/lib/body/estimate';
import { signedUrl, sniffImage } from '@/lib/storage';
import { COORDI_SCHEMA, buildPrompts, fallbackImagePrompt, type CoordiAiResponse } from './prompts';
import type { CoordiResultData, OutfitRecommendation, SelectedPlace } from './types';

export interface CoordiDeps {
  supabase: SupabaseClient<Database>;
  userId: string;
  body: BodyInfo;
  generateJson: <T>(opts: { system: string; user: string; schema: object }) => Promise<T>;
  generateImage: (prompt: string, opts: { width: number; height: number }) => Promise<Buffer>;
  newId?: () => string;
}

const BUCKET = 'coordi-images';
const IMAGE_SIZE = { width: 576, height: 1024 }; // 9:16

function normalize(rec: Partial<OutfitRecommendation> | undefined): OutfitRecommendation {
  const s = (x: unknown) => (typeof x === 'string' ? x.trim() : '');
  return {
    top: s(rec?.top),
    bottom: s(rec?.bottom),
    outer: s(rec?.outer),
    shoes: s(rec?.shoes),
    accessories: s(rec?.accessories),
    reason: s(rec?.reason),
  };
}

/**
 * 장소 + 저장된 신체 정보로 코디 글(Gemini)과 마네킹 이미지(Cloudflare)를 만들고 기록을 저장한다.
 * - 글 생성 실패(AiError)는 그대로 throw, 아무것도 저장하지 않는다.
 * - 이미지 생성·업로드 실패는 글만 저장한다 (image_path null).
 */
export async function createCoordi(deps: CoordiDeps, place: SelectedPlace): Promise<CoordiResultData> {
  const { supabase, userId } = deps;
  const filled = fillMissing(deps.body);
  const prompts = buildPrompts(place, filled);

  const ai = await deps.generateJson<CoordiAiResponse>({ ...prompts, schema: COORDI_SCHEMA });
  const recommendation = normalize(ai?.recommendation);
  const imagePrompt = (ai?.imagePromptEn?.trim() || fallbackImagePrompt(recommendation, filled)).slice(0, 1500);

  const id = deps.newId ? deps.newId() : crypto.randomUUID();
  let imagePath: string | null = null;
  try {
    const image = await deps.generateImage(imagePrompt, IMAGE_SIZE);
    const { ext, contentType } = sniffImage(image);
    const path = `${userId}/${id}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, image, { contentType, upsert: false });
    if (error) throw new Error(error.message);
    imagePath = path;
  } catch (e) {
    console.warn('[coordi] 이미지 없이 저장:', e instanceof Error ? e.message : e);
  }

  const { error: insertError } = await supabase.from('coordi_history').insert({
    id,
    user_id: userId,
    place_name: place.placeName,
    category_name: place.categoryName || '일반 장소',
    place_lat: Number.isFinite(place.lat) ? place.lat : null,
    place_lng: Number.isFinite(place.lng) ? place.lng : null,
    recommendation: recommendation as unknown as NonNullable<Json>,
    body_snapshot: { ...filled.values, estimated: filled.estimated } as unknown as NonNullable<Json>,
    image_path: imagePath,
  });
  if (insertError) {
    if (imagePath) await supabase.storage.from(BUCKET).remove([imagePath]);
    throw new Error(`코디 기록 저장 실패: ${insertError.message}`);
  }

  return { id, recommendation, imageUrl: await signedUrl(supabase, BUCKET, imagePath) };
}
