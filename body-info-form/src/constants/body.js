/**
 * body.js — 신체 정보 관련 공용 상수
 * 입력 폼(BodyInfoForm)과 체형 그림(BodyFigure)이 같은 기준을 쓰도록 한곳에 모아 둠.
 */

/** 숫자 입력 허용 범위와 단위. 범위 밖 값은 폼에서 에러, 그림에서는 기본 체형으로 처리 */
export const LIMITS = {
  height: { min: 50, max: 250, unit: 'cm' },
  weight: { min: 10, max: 300, unit: 'kg' },
  // 아래 치수들: 슬라이더·직접 입력칸 범위 (직접 입력한 값도 이 범위 안이어야 반영됨)
  shoulderWidth: { min: 25, max: 70, unit: 'cm' }, // 어깨너비
  thigh: { min: 40, max: 200, unit: 'cm' }, // 허벅지둘레
  chest: { min: 60, max: 200, unit: 'cm' }, // 가슴둘레
  waist: { min: 50, max: 250, unit: 'cm' }, // 허리둘레
  arm: { min: 15, max: 60, unit: 'cm' }, // 팔둘레 (위팔 가장 굵은 곳)
  shoeSize: { min: 200, max: 320, unit: 'mm', step: 5 }, // 신발 사이즈 (슬라이더는 5mm 간격, 직접 입력은 1mm 단위)
};

/** 성별을 입력하지 않았거나 키가 비었을 때 쓰는 기본 키 */
export const DEFAULT_HEIGHT = { male: 173, female: 161, '': 167 };

/**
 * 둘레 슬라이더(가슴둘레, 허리둘레) 설정. 값은 cm.
 * 체형 슬라이더와 마찬가지로, 직접 정하기 전에는 키·몸무게·성별로 추정한 값을 쓴다 (utils/bodySize.js).
 */
export const GIRTH_SLIDERS = [
  { name: 'chest', label: '가슴둘레' },
  { name: 'waist', label: '허리둘레' },
  { name: 'arm', label: '팔둘레' },
];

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
 * 체형 슬라이더(어깨넓이, 하체 굵기) 설정. 값은 cm (어깨너비, 허벅지둘레).
 * 화면 슬라이더는 스케치대로 왼쪽이 넓음/두꺼움이라서, 폼에서 (min + max - 값)으로 뒤집어 표시한다.
 * label: 박스 제목, measureLabel: cm 입력칸 앞에 붙는 이름
 */
export const SHAPE_SLIDERS = [
  { name: 'shoulderWidth', label: '어깨넓이', measureLabel: '어깨너비', leftText: '넓습니다!', rightText: '좁습니다..' },
  { name: 'thigh', label: '하체 굵기', measureLabel: '허벅지둘레', leftText: '두껍습니다..', rightText: '얇습니다!!' },
];


/** 직접 정하지 않으면 추정값을 쓰는 치수들 (폼 state·넘기는 데이터의 키 이름). 단위는 LIMITS 참고 */
export const MEASURE_KEYS = ['shoulderWidth', 'thigh', 'chest', 'waist', 'arm', 'shoeSize'];
