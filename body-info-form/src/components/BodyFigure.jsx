/**
 * ============================================================================
 * BodyFigure.jsx — 입력값에 따라 체형이 바뀌는 2D 사람 그림 (SVG)
 * ============================================================================
 * [역할] BodyInfoForm에서 받은 값으로 사람 실루엣을 그린다. 값이 바뀌면 부드럽게 변형됨.
 *
 * [입력값 → 그림에 반영되는 방식]
 *   - gender    : 남자 = 어깨 넓고 허리·골반 일자 + 짧은 머리 / 여자 = 허리 잘록, 골반 넓음 + 긴 머리
 *                 선택 안 함 = 중간 체형, 머리카락 없음
 *   - height    : 그림 전체 크기(키). 왼쪽 눈금자 1칸 = 50cm
 *   - weight    : 키와 함께 BMI를 계산해서 몸통·팔·다리 두께(fat)에 반영
 *   - shoulderWidth : 어깨너비 cm → 추정값보다 크면 어깨가 넓어짐 (shapeParam으로 sh 계산)
 *   - thigh     : 허벅지둘레 cm → 추정값보다 크면 골반·허벅지·종아리가 두꺼워짐 (shapeParam으로 lo 계산)
 *   - chest     : 가슴둘레 cm → 추정값(estimateMeasures)보다 크면 가슴 폭이 넓어지고 팔이 바깥으로 밀림
 *   - waist     : 허리둘레 cm → 추정값보다 크면 허리가 두꺼워짐
 *                 (추정값과 같으면 키·몸무게로 그린 기본 체형 그대로. 몸 위에 점선 타원으로 위치 표시)
 *   - arm       : 팔둘레 cm → 추정값보다 크면 팔(위팔·아래팔)이 두꺼워짐
 *   - shoeSize  : 신발 사이즈 mm → 추정값보다 크면 발이 커짐
 *   키·몸무게가 비었거나 범위 밖(입력 중)이면 기본 체형(BMI 21)으로 그린다.
 *
 * [그리는 방법]
 *   - 몸통: 곡선(Q) path를 채워서 그림
 *   - 다리: 곡선 path를 채워서 그림 (허벅지→무릎→종아리로 갈수록 가늘어짐)
 *   - 팔: 두께표(ARM_PROFILE)대로 근육 굴곡을 준 곡선 도형 (smoothPath로 점을 부드럽게 이음)
 *   - 키: 발바닥 기준으로 전체를 scale (SVG transform)
 *   - 애니메이션: useSmooth()가 매 프레임 목표값으로 조금씩 다가가며 다시 그림
 *
 * [수정 시 참고] 체형 비율은 buildShape()의 숫자를 조절하면 된다.
 *   좌표계: viewBox 240×420, 몸 중심선 x=CX, 바닥 y=GROUND, scale 1 = 키 200cm
 * ============================================================================
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { bmiToFat, clamp, estimateMeasures, lerp, resolveBody, shapeParam } from '../utils/bodySize';
import './BodyFigure.css';

const CX = 120; // 몸 중심선 x 좌표
const GROUND = 400; // 바닥(발바닥) y 좌표
const FULL_HEIGHT = 378; // scale 1일 때 머리끝~발바닥 길이 (= 200cm)

/**
 * 손 모양 — 차렷 자세의 옆모습 손
 * 팔을 내리고 손바닥이 허벅지(몸 안쪽)를 향하고 손등은 바깥 옆을 향하는 자세.
 * 정면에서 보면 손의 "두께" 방향이 보이고, 엄지는 앞쪽에 겹쳐 보이며,
 * 손가락은 힘을 빼서 손바닥 쪽(몸 안쪽)으로 살짝 말려 있다.
 *
 * 기준점 (0,0) = 손목 중앙, 아래(+y)가 손끝 방향.
 * +x = 몸 바깥쪽(손등), -x = 몸 안쪽(손바닥·엄지 쪽).
 * 화면에 그릴 때 아래팔 각도만큼 회전시키고, 왼쪽 손은 좌우 반전해서 씀.
 * 크기: 손목~손끝 약 34 (= 키 200cm 기준 약 18cm)
 */
const HAND_PATH = [
  'M -3.6 -6', // 손목 (팔 끝 둥근 부분을 덮도록 위로 올려 시작)
  'C -3.6 2 -4.3 7 -4.5 11', // 손바닥 아래쪽 도톰한 부분
  'C -5.2 14 -5.6 17 -5 19.5', // 엄지 (손바닥 앞쪽으로 살짝 튀어나옴)
  'C -4.6 21 -3.8 21.6 -3.4 22', // 엄지 끝 → 손가락으로
  'C -3.4 26 -2.8 30 -1.4 33', // 손가락 안쪽 (손바닥 쪽으로 말림)
  'C -0.6 34.4 1 34 1.6 32.6', // 손가락 끝
  'C 2.8 29 3.6 23 3.7 17.5', // 손가락 바깥쪽 (손등 쪽)
  'C 3.8 15.5 4 14.5 3.9 13', // 손가락 마디(주먹 관절) 살짝 볼록
  'C 3.7 8 3.6 1 3.6 -6 Z', // 손등 → 손목
].join(' ');
/** 손 안쪽 선: 엄지 윤곽선 + 겹쳐진 손가락 경계선 (윤곽만으로는 밋밋해서 추가) */
const HAND_LINES = [
  'M 0.2 6.5 C -0.6 11 -2 15.5 -3.4 21.6', // 엄지가 손바닥에서 갈라지는 선
  'M 3.2 19 C 2.6 24 1.2 29 -0.4 32.8', // 검지와 나머지 손가락이 겹친 경계
].join(' ');

/**
 * 발 모양 (정면에서 본 발: 발목에서 발가락 쪽으로 넓어짐)
 * 기준점 (0,0) = 발목 중앙, y=19가 바닥. +x = 몸 바깥쪽(새끼발가락), -x = 안쪽(엄지발가락).
 */
const FOOT_PATH = [
  'M -5.5 -2',
  'C -5.8 5 -6.8 10 -8 13', // 안쪽 복사뼈 ~ 발 안쪽
  'C -9.2 15.5 -9.6 18.8 -7.5 19', // 엄지발가락
  'L 8.5 19', // 발가락 끝 (바닥)
  'C 11.5 19 12.6 16.8 10.8 14.5', // 새끼발가락
  'C 8.4 11 6.2 6 5.5 -2 Z', // 발 바깥쪽 ~ 바깥 복사뼈
].join(' ');
/** 발가락 사이 구분선 */
const FOOT_LINES = 'M -3.8 15.8 L -3.8 18.8 M -0.4 16.2 L -0.4 18.8 M 2.8 16.2 L 2.8 18.8 M 5.8 15.8 L 5.8 18.8';
const ANKLE_Y = 381; // 발목 y (발 기준점)

/** 골반이 가장 넓은 곳의 y 좌표 (몸통과 다리 바깥선이 만나는 지점) */
const HIP_Y = 192;

/** 팔 관절의 y 좌표 */
const ARM_Y = { shoulder: 94, elbow: 155, wrist: 210 };

/**
 * 팔 두께 변화표 (근육 모양). [t, 바깥쪽 배율, 안쪽 배율]
 * t: 관절 사이 위치 (0 = 위 관절, 1 = 아래 관절)
 * 배율: 기본 반폭(위팔 ua/2, 아래팔 fa/2)에 곱하는 값. 클수록 그 위치가 두꺼움
 */
const ARM_PROFILE = {
  // 위팔: 어깨 근육(삼각근)이 바깥으로 둥글게 → 이두근이 안쪽으로 살짝 → 팔꿈치에서 가늘어짐
  upper: [
    [0, 1.3, 0.85],
    [0.15, 1.32, 0.95],
    [0.45, 1.05, 1.08],
    [0.78, 0.92, 0.96],
  ],
  // 아래팔: 팔꿈치 바로 아래 근육이 볼록 → 손목으로 갈수록 가늘어짐
  fore: [
    [0, 0.9, 0.9],
    [0.25, 1.12, 1.05],
    [0.55, 0.95, 0.92],
    [0.85, 0.75, 0.72],
    [1, 0.7, 0.68],
  ],
};

/**
 * 점 목록을 지나가는 부드러운 곡선 path 문자열로 변환 (Catmull-Rom → 베지어 곡선).
 * @param {[number, number][]} pts
 */
function smoothPath(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** 가슴둘레를 표시하는 y 좌표 (겨드랑이 바로 아래) */
const CHEST_Y = 120;
/** 허리둘레를 표시하는 y 좌표 (몸통에서 가장 잘록한 곳) */
const WAIST_Y = 150;

/**
 * 목표값 객체(target)를 향해 매 프레임 20%씩 다가가는 값을 반환 → 부드러운 변형 애니메이션.
 * target은 useMemo로 만든 객체여야 한다 (매 렌더 새 객체면 애니메이션이 계속 재시작됨).
 */
function useSmooth(target) {
  const [current, setCurrent] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    let frame;
    const step = () => {
      const prev = currentRef.current;
      const next = {};
      let done = true;
      for (const key of Object.keys(target)) {
        const diff = target[key] - prev[key];
        if (Math.abs(diff) > 0.001) {
          next[key] = prev[key] + diff * 0.2;
          done = false;
        } else {
          next[key] = target[key];
        }
      }
      currentRef.current = next;
      setCurrent(next);
      if (!done) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return current;
}

/**
 * 체형 파라미터 → SVG 좌표 계산.
 * @param {{f:number, fat:number, sh:number, lo:number, cr:number, wr:number}} p
 *   f: 여성스러움 0(남)~1(여), fat: 몸 두께 배율(1=보통), sh: 어깨 0~1, lo: 하체 0~1
 *   cr / wr: 가슴·허리둘레 배율 (입력한 둘레 ÷ 추정 둘레, 1 = 기본 체형)
 *   ar / fr: 팔둘레·신발 사이즈 배율 (위와 같은 방식)
 * 모든 너비 값은 "중심선에서 한쪽까지의 거리"(반폭)이다.
 */
function buildShape({ f, fat, sh, lo, cr = 1, wr = 1, ar = 1, fr = 1 }) {
  const nw = 8 + (fat - 1) * 6; // 목 반폭
  const sw = lerp(47, 40, f) * lerp(0.82, 1.18, sh) + (fat - 1) * 8; // 어깨 반폭
  const wa = lerp(29, 23, f) * fat * wr; // 허리 반폭 (여자일수록 잘록, 허리둘레 반영)
  // 가슴: 기본 가슴 반폭(sw - 13)에 비해 늘어난/줄어든 양. 몸통 위쪽과 팔 위치를 이만큼 옮긴다
  const chestDelta = (sw - 13) * (cr - 1);
  const ch = sw - 13 + chestDelta; // 가슴 반폭 (CHEST_Y 위치)
  const hp = lerp(31, 37, f) * (1 + (fat - 1) * 0.7) * lerp(0.88, 1.15, lo); // 골반 반폭

  const ua = 13 * (0.6 + 0.4 * fat) * ar; // 위팔 두께 (팔둘레 반영)
  const fa = ua * 0.8; // 아래팔 두께

  const legScale = (0.7 + 0.3 * fat) * lerp(0.85, 1.2, lo); // 하체 슬라이더 + 체중 반영
  const kneeHalf = 9 * legScale; // 무릎 반폭
  const calfHalf = 11 * legScale; // 종아리 가장 두꺼운 곳 반폭
  const ankleHalf = 5.5; // 발목 반폭
  const kneeX = hp * 0.42 + 2; // 무릎 중심 x (중심선에서 거리)
  const ankleX = kneeX * 0.85; // 발목 중심 x

  // 세로 위치(y) 기준점 — 몸 비율을 바꾸려면 여기를 조절
  // 머리 22~62 / 어깨 86 / 가슴 120(CHEST_Y) / 허리 150(WAIST_Y) / 골반 192(HIP_Y) / 가랑이 205 / 무릎 295 / 발목 381(ANKLE_Y) / 바닥 400

  // 몸통 윤곽: 목 왼쪽 → 왼쪽 어깨 → 허리 → 골반 → 가랑이 → 오른쪽으로 대칭
  const L = (dx) => CX - dx;
  const R = (dx) => CX + dx;
  const torso = [
    `M ${L(nw)} 56`,
    `L ${L(nw)} 70`,
    `Q ${L(nw)} 82 ${L(sw - 10)} 85.5`, // 승모근 경사 (어깨 끝 둥근 부분은 팔 도형이 그림)
    `Q ${L(sw - 4 + chestDelta * 0.6)} 87 ${L(sw - 4 + chestDelta * 0.6)} 100`,
    `Q ${L(sw - 4 + chestDelta * 0.8)} 112 ${L(ch)} ${CHEST_Y}`, // 겨드랑이·가슴 (팔 안쪽으로 들어가야 팔과 몸 사이 틈이 생김)
    // 가슴→허리: 조절점을 둘 중 넓은 쪽에 둬서 갈비뼈/배처럼 둥글게 이어짐 (뾰족한 V자 방지)
    `Q ${L(Math.max(ch, wa) + 1)} 135 ${L(wa)} ${WAIST_Y}`, // 허리
    // 허리 → 골반: S자 곡선. 골반 가장 넓은 곳(HIP_Y)에서 방향이 수직이 되게 해서
    // 다리 바깥선(같은 지점에서 수직으로 시작)과 꺾임 없이 하나의 곡선으로 이어짐
    `C ${L(wa)} 166 ${L(hp)} ${HIP_Y - 17} ${L(hp)} ${HIP_Y}`,
    `L ${L(hp - 1)} 205`,
    `L ${R(hp - 1)} 205`,
    `L ${R(hp)} ${HIP_Y}`,
    `C ${R(hp)} ${HIP_Y - 17} ${R(wa)} 166 ${R(wa)} ${WAIST_Y}`,
    `Q ${R(Math.max(ch, wa) + 1)} 135 ${R(ch)} ${CHEST_Y}`,
    `Q ${R(sw - 4 + chestDelta * 0.8)} 112 ${R(sw - 4 + chestDelta * 0.6)} 100`,
    `Q ${R(sw - 4 + chestDelta * 0.6)} 87 ${R(sw - 10)} 85.5`,
    `Q ${R(nw)} 82 ${R(nw)} 70`,
    `L ${R(nw)} 56 Z`,
  ].join(' ');

  // 다리 윤곽 (side: -1 왼쪽, 1 오른쪽): 골반 바깥 → 무릎 → 발목 → 안쪽으로 올라와 가랑이
  const leg = (side) => {
    const X = (dx) => CX + side * dx;
    return [
      `M ${X(hp)} ${HIP_Y}`,
      // 바깥 허벅지: 골반에서 수직으로 내려오다가 무릎 쪽으로 부드럽게 좁아짐
      `C ${X(hp)} ${HIP_Y + 28} ${X(lerp(kneeX + kneeHalf, hp, 0.45))} 262 ${X(kneeX + kneeHalf)} 295`,
      `Q ${X(kneeX + calfHalf * 1.15)} 322 ${X(ankleX + ankleHalf)} ${ANKLE_Y}`, // 바깥 종아리
      `L ${X(ankleX - ankleHalf)} ${ANKLE_Y}`,
      `Q ${X(kneeX - calfHalf * 0.9)} 322 ${X(kneeX - kneeHalf)} 295`, // 안쪽 종아리
      `Q ${X(1.5)} 255 ${X(0.5)} 205`, // 안쪽 허벅지
      `L ${X(0.5)} ${HIP_Y} Z`,
    ].join(' ');
  };

  // 팔: 어깨 → 팔꿈치 → 손목. 몸(가슴·허리)이 두꺼워지면 팔이 몸통에 묻히지 않게 바깥으로 밀어냄
  const shoulderX = sw - 5 + chestDelta * 0.6;
  const elbowX = Math.max(sw + chestDelta, wa + ua / 2 + 3);
  const wristX = Math.max(sw - 3, hp + fa / 2 + 3);

  // 팔 윤곽 (side: -1 왼쪽, 1 오른쪽)
  // 팔 중심선(어깨 → 팔꿈치 → 손목)을 따라가며, 위치마다 정해 둔 두께만큼 바깥/안쪽으로 점을 찍고
  // 그 점들을 부드러운 곡선(smoothPath)으로 이어서 근육 굴곡이 있는 팔을 만든다.
  const arm = (side) => {
    const S = [shoulderX, ARM_Y.shoulder];
    const E = [elbowX, ARM_Y.elbow];
    const W = [wristX, ARM_Y.wrist];
    const outer = [];
    const inner = [];
    // 위팔(S→E)과 아래팔(E→W) 각각 ARM_PROFILE의 위치(t)마다 바깥/안쪽 점 계산
    for (const [from, to, profile, half] of [
      [S, E, ARM_PROFILE.upper, ua / 2],
      [E, W, ARM_PROFILE.fore, fa / 2],
    ]) {
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const nx = (to[1] - from[1]) / len; // 진행 방향에 수직인 방향(바깥쪽) — 팔이 거의 세로라 대부분 x방향
      const ny = -(to[0] - from[0]) / len;
      for (const [t, out, inn] of profile) {
        const cx = lerp(from[0], to[0], t);
        const cy = lerp(from[1], to[1], t);
        outer.push([cx + nx * half * out, cy + ny * half * out]);
        inner.push([cx - nx * half * inn, cy - ny * half * inn]);
      }
    }
    // 바깥선(위→아래)과 안쪽선(아래→위)을 각각 곡선으로 그리고, 손목에서는 직선으로 연결
    // (손목을 곡선으로 돌리면 혹처럼 튀어나옴 → 직선으로 자르고 그 부분은 손이 덮음)
    // 맨 앞에 어깨 꼭대기 점을 추가 → 몸통 어깨선에서 팔로 끊김 없이 이어짐
    // 끝은 몸통 안쪽 점으로 닫음(몸통에 가려짐)
    const toScreen = ([dx, y]) => [CX + side * dx, y];
    const outerPts = [[sw - 15, 89], [sw - 5 + chestDelta * 0.5, 87.4], ...outer].map(toScreen);
    const innerPts = inner.reverse().map(toScreen);
    return `${smoothPath(outerPts)} ${smoothPath(innerPts).replace('M', 'L')} L ${CX + side * (shoulderX - 8)} ${ARM_Y.shoulder - 4} Z`;
  };

  // 손 각도: 아래팔(팔꿈치→손목) 방향으로 손을 회전. 오른쪽 손 기준 각도(도), 왼쪽은 부호 반대
  const handAngle =
    (Math.atan2(-(wristX - elbowX), ARM_Y.wrist - ARM_Y.elbow) * 180) / Math.PI;
  // 손·발 크기: 몸이 두꺼울수록 살짝 커짐
  const handScale = clamp(fa / 10.4, 0.9, 1.25) * 1.05;
  const footScale = clamp(0.9 + 0.1 * fat, 0.95, 1.1) * fr; // 신발 사이즈 반영

  return { torso, leg, arm, wristX, ankleX, handAngle, handScale, footScale, ch, wa };
}

/**
 * @param {object} props  BodyInfoForm의 onChange 데이터와 같은 형식
 * @param {number|null} props.height
 * @param {number|null} props.weight
 * @param {'male'|'female'|''} props.gender
 * @param {number} [props.shoulderWidth] 어깨너비 cm (없으면 추정값)
 * @param {number} [props.thigh]    허벅지둘레 cm (없으면 추정값)
 * @param {number} [props.chest]    가슴둘레 cm (없으면 추정값)
 * @param {number} [props.waist]    허리둘레 cm (없으면 추정값)
 * @param {number} [props.arm]      팔둘레 cm (없으면 추정값)
 * @param {number} [props.shoeSize] 신발 사이즈 mm (없으면 추정값)
 */
export default function BodyFigure({
  height = null,
  weight = null,
  gender = '',
  shoulderWidth,
  thigh,
  chest,
  waist,
  arm,
  shoeSize,
}) {
  // ── 1) 입력값 정리: 비었거나 입력 중인 값은 기본값으로 ──
  const { h, bmi, hasHeight, hasWeight } = resolveBody({ gender, height, weight }); // 몸무게 없으면 BMI 21
  // 둘레: 추정값 대비 배율. 직접 정하지 않았으면 추정값 그대로라 배율 1
  const body = { gender, height, weight };
  const est = estimateMeasures(body);
  const cr = clamp((chest ?? est.chest) / est.chest, 0.75, 1.35); // 그림이 무너지지 않게 변형 폭 제한 (데이터는 입력값 그대로)
  const wr = clamp((waist ?? est.waist) / est.waist, 0.7, 1.7);
  const ar = clamp((arm ?? est.arm) / est.arm, 0.6, 1.8);
  const fr = clamp((shoeSize ?? est.shoeSize) / est.shoeSize, 0.8, 1.3);
  // 어깨·하체: cm → 그림 파라미터 (추정값이면 0.5)
  const sh = shapeParam(body, 'shoulderWidth', shoulderWidth ?? est.shoulderWidth);
  const lo = shapeParam(body, 'thigh', thigh ?? est.thigh);

  // ── 2) 그림용 파라미터 (목표값) ──
  const target = useMemo(
    () => ({
      f: gender === 'female' ? 1 : gender === 'male' ? 0 : 0.5,
      fat: bmiToFat(bmi), // BMI 21 = 1.0 (utils/bodySize.js)
      sh,
      lo,
      cr,
      wr,
      ar,
      fr,
      s: clamp(h, 100, 215) / 200, // 키 → 크기 배율 (그림이 화면을 벗어나지 않게 제한)
      maleHair: gender === 'male' ? 1 : 0,
      femaleHair: gender === 'female' ? 1 : 0,
    }),
    [gender, bmi, sh, lo, h, cr, wr, ar, fr],
  );

  // ── 3) 애니메이션 적용된 현재값으로 좌표 계산 ──
  const p = useSmooth(target);
  const shape = buildShape(p);
  const topY = GROUND - FULL_HEIGHT * p.s; // 머리끝 y (키 표시선 위치)

  return (
    <div className="body-figure">
      <svg
        className="body-figure__svg"
        viewBox="0 0 240 420"
        role="img"
        aria-label={`키 ${h}cm 체형 미리보기`}
      >
        {/* 눈금자: 50cm 간격 */}
        {[50, 100, 150, 200].map((cm) => {
          const y = GROUND - (FULL_HEIGHT * cm) / 200;
          return (
            <g key={cm} className="body-figure__ruler">
              <line x1="30" x2="232" y1={y} y2={y} />
              <text x="4" y={y + 4}>{cm}</text>
            </g>
          );
        })}

        {/* 바닥 그림자 */}
        <ellipse className="body-figure__shadow" cx={CX} cy={GROUND} rx={50 + shape.ankleX} ry="6" />

        {/* 사람: 발바닥(CX, GROUND)을 기준으로 키만큼 확대/축소 */}
        <g transform={`translate(${CX} ${GROUND}) scale(${p.s}) translate(${-CX} ${-GROUND})`}>
          {/* 여자 긴 머리 (뒤쪽 머리카락이라 몸보다 먼저 그림) */}
          <path
            className="body-figure__hair"
            opacity={p.femaleHair}
            d={`M ${CX - 22} 42 Q ${CX - 25} 16 ${CX} 17 Q ${CX + 25} 16 ${CX + 22} 42
                L ${CX + 27} 96 Q ${CX} 104 ${CX - 27} 96 Z`}
          />

          {/* 몸 (팔·다리·몸통·머리 모두 같은 색 → 하나의 실루엣처럼 보임) */}
          <g className="body-figure__body">
            {[-1, 1].map((side) => (
              <g key={side}>
                {/* 다리 (채운 도형이라 선 굵기 없음) */}
                <path d={shape.leg(side)} strokeWidth="0" />
                {/* 발: 발목 위치로 옮기고, 왼쪽 발은 좌우 반전(scale -1) → 엄지발가락이 안쪽 */}
                <g
                  transform={`translate(${CX + side * shape.ankleX} ${ANKLE_Y}) scale(${side * shape.footScale} ${shape.footScale})`}
                >
                  <path d={FOOT_PATH} strokeWidth="0" />
                  <path className="body-figure__detail" d={FOOT_LINES} />
                </g>
                {/* 팔 (어깨~손목, 근육 굴곡이 있는 곡선 도형) */}
                <path d={shape.arm(side)} strokeWidth="0" />
                {/* 손: 손목으로 옮기고 → 아래팔 각도만큼 회전 → 왼쪽 손은 좌우 반전(손바닥이 몸 안쪽) */}
                <g
                  transform={`translate(${CX + side * shape.wristX} ${ARM_Y.wrist - 1}) rotate(${side * shape.handAngle}) scale(${side * shape.handScale} ${shape.handScale})`}
                >
                  <path d={HAND_PATH} strokeWidth="0" />
                  <path className="body-figure__detail" d={HAND_LINES} />
                </g>
              </g>
            ))}
            <path d={shape.torso} />
            <circle cx={CX} cy="42" r="20" />
          </g>

          {/* 가슴·허리 둘레 위치 표시 (점선 타원) */}
          <ellipse className="body-figure__measure" cx={CX} cy={CHEST_Y} rx={shape.ch + 1} ry="3.5" />
          <ellipse className="body-figure__measure" cx={CX} cy={WAIST_Y} rx={shape.wa + 1} ry="3.5" />

          {/* 앞머리 (남녀 공통, 성별 선택 안 하면 숨김) */}
          <path
            className="body-figure__hair"
            opacity={Math.max(p.maleHair, p.femaleHair)}
            d={`M ${CX - 21} 44 Q ${CX - 23} 20 ${CX} 20 Q ${CX + 23} 20 ${CX + 21} 44
                Q ${CX + 16} 30 ${CX} 30 Q ${CX - 16} 30 ${CX - 21} 44 Z`}
          />
        </g>

        {/* 키 표시선 */}
        <g className="body-figure__marker">
          <line x1="150" x2="232" y1={topY} y2={topY} />
          <text x="232" y={topY - 5} textAnchor="end">{Math.round(h)}cm</text>
        </g>
      </svg>

      {/* 그림 아래 요약 문구 */}
      <p className="body-figure__caption">
        {hasHeight && hasWeight
          ? `${height}cm · ${weight}kg · BMI ${bmi.toFixed(1)}`
          : '키와 몸무게를 입력하면 체형이 반영돼요'}
      </p>
    </div>
  );
}
