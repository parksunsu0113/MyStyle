/**
 * App.jsx — 앱 최상위 컴포넌트
 *
 * [현재 상태] 신체 정보 입력 폼(BodyInfoForm)만 있는 단계.
 *   폼에서 제출된 값을 result state에 저장하고, 확인용으로 JSON을 화면에 그대로 출력한다.
 *
 * [다음 작업 예정]
 *   - 아래 <pre> JSON 출력은 "임시 디버그용"이다.
 *     다음 단계(체형 분석 / 스타일 추천 화면 등)가 만들어지면
 *     result를 그 컴포넌트에 넘기고 <pre>는 삭제하면 된다.
 *   - 화면이 여러 개가 되면 단계(step) state나 react-router로 화면 전환을 관리할 것.
 */
import { useState } from 'react';
import BodyInfoForm from './components/BodyInfoForm';

export default function App() {
  // 폼 제출 결과: null(아직 제출 안 함) 또는 { height: number, weight: number, gender: 'male'|'female' }
  const [result, setResult] = useState(null);

  return (
    <main>
      <BodyInfoForm onSubmit={setResult} />

      {/* TODO: 임시 확인용 출력 — 다음 화면이 생기면 제거 */}
      {result && (
        <pre style={{ maxWidth: 400, margin: '0 auto', textAlign: 'left' }}>
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </main>
  );
}
