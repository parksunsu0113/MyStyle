# body-info-form (MyStyle — 신체 정보 입력)

MyStyle 프로젝트(미림마이스터고 1-4 협업)에서 사용자의 **성별 · 키 · 몸무게 · 어깨너비 · 허벅지·가슴·허리·팔둘레 · 신발 사이즈**를 입력받는 화면입니다.
입력한 대로 왼쪽의 사람 그림(2D)의 체형이 바로 바뀝니다. React 19 + Vite로 만들었습니다.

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
├─ App.jsx / App.css            # 왼쪽 그림 · 오른쪽 폼 2단 레이아웃
├─ index.css                    # 전역 스타일
├─ constants/
│  └─ body.js                   # 입력 범위, 성별, 슬라이더 문구 등 공용 상수
└─ components/
   ├─ BodyInfoForm.jsx / .css   # 입력 폼 (검증 포함)
   └─ BodyFigure.jsx / .css     # 입력값에 따라 변하는 2D 체형 그림 (SVG)
```

## 폼이 넘겨주는 데이터

```js
{ height: 170, weight: 65, gender: 'female', shoulderWidth: 38, thigh: 53, chest: 84, waist: 68, arm: 26, shoeSize: 235 }
// gender: 'male' | 'female', shoulderWidth(어깨너비 25~70)·thigh(허벅지둘레 40~200)·chest(가슴둘레 60~200)·waist(허리둘레 50~250)·arm(팔둘레 15~60): cm, shoeSize(신발 사이즈 200~320): mm, 직접 안 정하면 추정값
```

AI(Claude 등)로 이어서 작업할 때는 [CLAUDE.md](CLAUDE.md)를 먼저 읽어 주세요.
