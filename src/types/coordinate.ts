/**
 * [파일 역할] 프론트엔드와 백엔드(/api/coordinate)가 함께 사용하는 공용 타입 정의 파일
 * - 장소 정보(SelectedPlace), 코디 요청 데이터(CoordinateRequestBody),
 *   AI 추천 결과(OutfitRecommendation), API 최종 응답(CoordinateApiResponse) 구조를 정의합니다.
 */

export type GenderOption = 'male' | 'female' | 'unselected';

/** 지도에서 사용자가 선택한 장소 정보 */
export interface SelectedPlace {
  id: string;
  placeName: string;
  categoryName: string;
  addressName?: string;
  roadAddressName?: string;
  lat: number;
  lng: number;
}

export interface CoordinateRequestBody {
  placeName: string;
  categoryName?: string;
  gender?: GenderOption;
  height?: number | string | null;
  weight?: number | string | null;
}

export interface OutfitRecommendation {
  top: string;
  bottom: string;
  outer: string;
  shoes: string;
  accessories: string;
  reason: string;
}

export interface AppliedBodySpec {
  gender: GenderOption;
  genderLabel: string;
  height: number;
  weight: number;
  isDefaultApplied: boolean;
  bodyNote: string;
}

export interface CoordinateApiResponse {
  recommendation: OutfitRecommendation;
  imageBase64: string;
  appliedBodySpec: AppliedBodySpec;
  imagePromptEn: string;
}

export interface SavedCoordinateItem {
  id: string;
  createdAt: string;
  placeName: string;
  categoryName: string;
  recommendation: OutfitRecommendation;
  imageBase64: string;
  appliedBodySpec: AppliedBodySpec;
}
