/**
 * body.js — 신체 정보 관련 공용 상수
 * 입력 폼(BodyInfoForm)과 체형 그림(BodyFigure)이 같은 기준을 쓰도록 한곳에 모아 둠.
 */

/** 숫자 입력 허용 범위와 단위. 범위 밖 값은 폼에서 에러, 그림에서는 기본 체형으로 처리 */
export const LIMITS = {
  height: { min: 50, max: 250, unit: 'cm' },
  weight: { min: 10, max: 300, unit: 'kg' },
  chest: { min: 60, max: 150, unit: 'cm' }, // 가슴둘레 슬라이더 범위
  waist: { min: 50, max: 140, unit: 'cm' }, // 허리둘레 슬라이더 범위
};

/** 성별을 입력하지 않았거나 키가 비었을 때 쓰는 기본 키 */
export const DEFAULT_HEIGHT = { male: 173, female: 161, '': 167 };

/**
 * 둘레 슬라이더(가슴둘레, 허리둘레) 설정. 값은 cm.
 * 사용자가 슬라이더를 움직이기 전에는 키·몸무게·성별로 추정한 값을 쓴다 (utils/bodySize.js).
 */
export const GIRTH_SLIDERS = [
  { name: 'chest', label: '가슴둘레' },
  { name: 'waist', label: '허리둘레' },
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
 * 체형 슬라이더(어깨넓이, 하체 굵기) 설정.
 * 데이터 값은 0~100이고 "클수록 넓다/두껍다"는 뜻.
 * 화면 슬라이더는 스케치대로 왼쪽이 넓음/두꺼움이라서, 폼에서 (100 - 값)으로 뒤집어 표시한다.
 * measure / measureLabel: 슬라이더 오른쪽 위에 보여 줄 cm 값의 데이터 이름과 문구
 *   (cm 값은 utils/bodySize.js의 measureShape()로 계산 — 그림과 같은 기준)
 */
export const SHAPE_SLIDERS = [
  {
    name: 'shoulder', label: '어깨넓이', leftText: '넓습니다!', rightText: '좁습니다..',
    measure: 'shoulderWidth', measureLabel: '어깨너비',
  },
  {
    name: 'lowerBody', label: '하체 굵기', leftText: '두껍습니다..', rightText: '얇습니다!!',
    measure: 'thigh', measureLabel: '허벅지둘레',
  },
];

/** 슬라이더 기본값 (보통 체형) */
export const DEFAULT_SHAPE = 50;
