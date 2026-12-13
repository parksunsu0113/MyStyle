import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';

/** 하루(KST) 사용 상한 — 실제 상한은 DB 함수 consume_quota 안에 고정, 여기 값은 화면 안내용 */
export const QUOTA = { coordinate: 20, scan: 30 } as const;
export type QuotaKind = keyof typeof QUOTA;

/** 1회 사용을 기록한다. 상한을 넘으면 false (기록 안 됨) */
export async function consumeQuota(supabase: SupabaseClient<Database>, kind: QuotaKind): Promise<boolean> {
  const { data, error } = await supabase.rpc('consume_quota', { p_kind: kind });
  if (error) throw new Error(`사용량 확인 실패: ${error.message}`);
  return data === true;
}
