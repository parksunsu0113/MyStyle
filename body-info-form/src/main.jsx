/**
 * main.jsx — React 진입점 (Vite 기본 구조)
 * index.html의 <div id="root"> 에 <App />을 렌더링한다.
 * StrictMode: 개발 모드에서 잠재적 문제를 경고해 줌 (개발 중 컴포넌트가 두 번 렌더링되는 건 정상).
 * 전역 스타일은 index.css, 컴포넌트 스타일은 각 컴포넌트 옆 .css 파일에 둔다.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
