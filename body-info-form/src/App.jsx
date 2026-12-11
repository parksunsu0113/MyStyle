/**
 * App.jsx — 앱 최상위 컴포넌트
 *
 * [화면 구성] 스케치(왼쪽 사람 그림 / 오른쪽 입력 폼) 그대로 2단 배치. 모바일에서는 위아래로 쌓임.
 *   - preview: 폼에서 입력 중인 값 → BodyFigure가 실시간으로 체형을 그림
 *   - result : "저장" 버튼으로 제출된 최종 값
 *
 * [다음 작업 예정]
 *   - 아래 <pre> JSON 출력은 "임시 디버그용"이다.
 *     다음 단계(스타일 추천 화면 등)가 만들어지면 result를 그 컴포넌트에 넘기고 <pre>는 삭제.
 *   - 화면이 여러 개가 되면 단계(step) state나 react-router로 화면 전환을 관리할 것.
 */
import { useState } from 'react';
import BodyFigure from './components/BodyFigure';
import BodyInfoForm from './components/BodyInfoForm';
import './App.css';

export default function App() {
  // 입력 중인 값 (BodyInfoForm의 onChange 데이터 형식). 처음엔 빈 객체 → 그림은 기본 체형
  const [preview, setPreview] = useState({});
  // 제출 결과: null(아직 제출 안 함) 또는 { height, weight, gender, shoulderWidth, thigh, chest, waist, arm, shoeSize }
  const [result, setResult] = useState(null);

  return (
    <main className="app">
      <div className="app__layout">
        <section className="app__card app__figure">
          <BodyFigure {...preview} />
        </section>
        <section className="app__card">
          {/* setPreview는 매 렌더 같은 함수라서 폼의 useEffect가 무한 반복되지 않음 */}
          <BodyInfoForm onChange={setPreview} onSubmit={setResult} />
        </section>
      </div>

      {/* TODO: 임시 확인용 출력 — 다음 화면이 생기면 제거 */}
      {result && <pre className="app__debug">{JSON.stringify(result, null, 2)}</pre>}
    </main>
  );
}
