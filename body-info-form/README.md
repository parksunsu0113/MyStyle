# body-info-form (MyStyle — 신체 정보 입력)

MyStyle 프로젝트(미림마이스터고 1-4 협업)에서 사용자의 **키 · 몸무게 · 성별**을 입력받는 화면입니다.
React 19 + Vite로 만들었습니다.

## 실행 방법

```bash
npm install     # 처음 한 번
npm run dev     # 개발 서버 실행 → 터미널에 나오는 주소(보통 http://localhost:5173)로 접속
npm run build   # 배포용 빌드 (dist/ 폴더 생성)
npm run lint    # 코드 검사 (oxlint)
```

## 폴더 구조

```
src/
├─ main.jsx                     # 진입점 (App 렌더링)
├─ App.jsx                      # 최상위 컴포넌트, 폼 결과를 받아 둠
├─ index.css                    # 전역 스타일
└─ components/
   ├─ BodyInfoForm.jsx          # 키·몸무게·성별 입력 폼 (검증 포함)
   └─ BodyInfoForm.css          # 폼 스타일
```

## 폼이 넘겨주는 데이터

```js
{ height: 170, weight: 65, gender: 'female' }   // gender: 'male' | 'female'
```

AI(Claude 등)로 이어서 작업할 때는 [CLAUDE.md](CLAUDE.md)를 먼저 읽어 주세요.
