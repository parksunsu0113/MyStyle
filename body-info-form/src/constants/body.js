/**
 * body.js — 신체 정보 관련 공용 상수
 * 입력 폼(BodyInfoForm)과 체형 그림(BodyFigure)이 같은 기준을 쓰도록 한곳에 모아 둠.
 */

/** 숫자 입력 허용 범위와 단위. 범위 밖 값은 폼에서 에러, 그림에서는 기본 체형으로 처리 */
export const LIMITS = {
  height: { min: 50, max: 250, unit: 'cm' },
  weight: { min: 10, max: 300, unit: 'kg' },
};

/**
 * 성별 선택지.
 * value: 데이터로 넘어가는 실제 값 ('male' | 'female')
 * label: 화면에 보이는 글자
 */
export const GENDERS = [
  { value: 'male', label: '남자' },
  { value: 'female', label: '여자' },
];

/**
 * 체형 슬라이더(어깨넓이, 하체 굵기) 설정.
 * 데이터 값은 0~100이고 "클수록 넓다/두껍다"는 뜻.
 * 화면 슬라이더는 스케치대로 왼쪽이 넓음/두꺼움이라서, 폼에서 (100 - 값)으로 뒤집어 표시한다.
 */
export const SHAPE_SLIDERS = [
  { name: 'shoulder', label: '어깨넓이', leftText: '넓습니다!', rightText: '좁습니다..' },
  { name: 'lowerBody', label: '하체 굵기', leftText: '두껍습니다..', rightText: '얇습니다!!' },
];

/** 슬라이더 기본값 (보통 체형) */
export const DEFAULT_SHAPE = 50;
