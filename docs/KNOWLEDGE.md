# 재사용 지식

- GitHub README는 정적 문서다. 갱신 시각과 검사 시각을 구분해야 한다.
- GitHub의 picture/source와 prefers-color-scheme를 사용하면 저장소 내부의 라이트·다크 SVG를 선택할 수 있다. 카드별 280px 폭과 텍스트 표로 작은 화면에서 확인한다. 원격 GitHub 렌더와 모바일 실기기는 별도 확인이 필요하다.
- GitHub Actions schedule의 기본 브랜치 제약을 피하기 위해 이 프로젝트는 외부 스케줄러 진입점을 제공한다. main에는 파일을 추가하지 않는다.
- Git blob을 ast/json으로 읽는 것은 소스 실행과 다르다. package manager install과 build는 임의 코드 실행 가능성이 있어 현재 검사에서 수행하지 않는다.
- 정적 import 후보 판정은 런타임 resolver와 같지 않다. 확정된 구문 오류와 검토 후보를 구분한다.
- SHA 재사용, 오류 fingerprint, 원자적 원장 저장, 관리 마커 보존은 서로 다른 문제를 해결한다. 하나가 다른 것을 보장한다고 가정하지 않는다.
