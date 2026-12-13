/**
 * [파일 역할] 카카오맵 JavaScript SDK(window.kakao.maps) 전용 TypeScript 타입 선언 파일
 * - 카카오맵 스크립트는 실행 시 외부에서 로드되므로, TypeScript가 window.kakao 객체를 인식할 수 있도록 타입을 정의합니다.
 */

export interface KakaoPlaceResult {
  id: string;
  place_name: string;
  category_name: string;
  category_group_name?: string;
  address_name: string;
  road_address_name?: string;
  x: string; // longitude
  y: string; // latitude
}

export interface KakaoLatLngInstance {
  getLat(): number;
  getLng(): number;
}

export interface KakaoMapInstance {
  setCenter(latlng: KakaoLatLngInstance): void;
  setLevel(level: number): void;
  panTo(latlng: KakaoLatLngInstance): void;
  relayout?: () => void;
}

export interface KakaoMarkerInstance {
  setMap(map: KakaoMapInstance | null): void;
  getPosition(): KakaoLatLngInstance;
}

export interface KakaoCustomOverlayInstance {
  setMap(map: KakaoMapInstance | null): void;
}

declare global {
  interface Window {
    kakao?: {
      maps: {
        load(callback: () => void): void;
        LatLng: new (lat: number, lng: number) => KakaoLatLngInstance;
        Map: new (
          container: HTMLElement,
          options: { center: KakaoLatLngInstance; level: number }
        ) => KakaoMapInstance;
        Marker: new (options: {
          position: KakaoLatLngInstance;
          map?: KakaoMapInstance;
        }) => KakaoMarkerInstance;
        CustomOverlay: new (options: {
          position: KakaoLatLngInstance;
          content: string | HTMLElement;
          yAnchor?: number;
          map?: KakaoMapInstance;
        }) => KakaoCustomOverlayInstance;
        event: {
          addListener(
            target: KakaoMarkerInstance,
            type: string,
            handler: () => void
          ): void;
        };
        services: {
          Status: {
            OK: string;
            ZERO_RESULT: string;
            ERROR: string;
          };
          Places: new () => {
            keywordSearch(
              keyword: string,
              callback: (
                result: KakaoPlaceResult[],
                status: string
              ) => void
            ): void;
          };
        };
      };
    };
  }
}

export {};
