/**
 * [파일 역할] 추후 Supabase DB 연동을 위한 데이터 입출력 연결(브릿지) 모듈
 * - 현재는 Supabase를 연결하지 않은 상태이므로 기본값 반환 / 빈 저장 처리만 수행합니다.
 * - 나중에 Supabase 연결 시 아래 두 함수 내부에 supabase.from(...).select / insert 코드만 채우면
 *   코디 페이지 UI나 API 코드를 수정하지 않고 바로 DB와 연동됩니다.
 */

import type {
  AppliedBodySpec,
  GenderOption,
  OutfitRecommendation,
} from '../types/coordinate';

/** DB(예: profiles/users 테이블)에서 받아올 사용자 신체 정보 타입 */
export interface UserBodySpecFromDB {
  gender: GenderOption;
  height: number | null;
  weight: number | null;
}

/** 생성된 코디 결과를 DB(예: coordi_history 테이블)로 보낼 때 사용하는 페이로드 타입 */
export interface SaveCoordiHistoryPayload {
  placeName: string;
  categoryName: string;
  recommendation: OutfitRecommendation;
  imageBase64: string;
  appliedBodySpec: AppliedBodySpec;
}

/**
 * [1. DB에서 사용자 신체 정보 받아오는 곳]
 * - 현재: 미선택/미입력 기본값 반환
 * - 추후 Supabase 연결 예시:
 *   const { data } = await supabase
 *     .from('profiles')
 *     .select('gender, height, weight')
 *     .eq('id', userId)
 *     .single();
 *   return {
 *     gender: data?.gender ?? 'unselected',
 *     height: data?.height ?? null,
 *     weight: data?.weight ?? null,
 *   };
 */
export async function fetchUserBodySpecFromDB() {
  return {
    gender: 'female',
    height: 162,
    weight: 51,
  };
}
/*
export async function fetchUserBodySpecFromDB(): Promise<UserBodySpecFromDB> {
  return {
    gender: 'male', 
    height: 178,    // 100 ~ 240 사이 숫자 (기본 평균 적용 시 null)
    weight: 70,     // 25 ~ 220 사이 숫자 (기본 평균 적용 시 null)
  };
  */

/**
 * [2. 생성된 코디 기록을 DB로 보내는 곳]
 * - 현재: Supabase 미연결 상태이므로 별도 네트워크 전송 없이 종료
 * - 추후 Supabase 연결 예시:
 *   await supabase.from('coordi_history').insert({
 *     place_name: payload.placeName,
 *     category_name: payload.categoryName,
 *     top: payload.recommendation.top,
 *     bottom: payload.recommendation.bottom,
 *     outer_item: payload.recommendation.outer,
 *     shoes: payload.recommendation.shoes,
 *     accessories: payload.recommendation.accessories,
 *     reason: payload.recommendation.reason,
 *     image_data: payload.imageBase64,
 *     applied_gender: payload.appliedBodySpec.gender,
 *     applied_height: payload.appliedBodySpec.height,
 *     applied_weight: payload.appliedBodySpec.weight,
 *   });
 */
export async function saveCoordiHistoryToDB(
  _payload: SaveCoordiHistoryPayload
): Promise<void> {
  // Supabase 연동 시 위 주석 참고하여 insert 로직을 구현하세요.
}
