# STATUS — logic_game

_마지막 업데이트: 2026-07-04 10:05_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 순수 단일 논리그리드 + 즉시채점.
- **Profile Perfect(Lion Studios) 모티브** — 상식 서술 단서, 프로필 카드 보드, 관계단서 중심 가중치.
- 찍기 없이 풀림 보장 + 자동 단서공개 + 값선택 팝오버 + 메모 + 양판소 서사 + 햅틱·사운드·애니메이션 + 난이도 단조.
- 엔진 + UI + 스토리 100개 + EAS + 아이콘 + 접근성. 테스트 41개·tsc 클린.
- **웹 배포 완료**: https://takwonkim.github.io/logic-game/ (GitHub Pages).
- git: remote = github.com/takwonkim/logic-game (public). main push 시 Actions가 테스트→빌드→배포 자동 실행.

## 마지막 결정

- **GitHub public repo + Pages 배포** (사용자 승인: 코드 공개 OK, 커밋의 Claude 트레일러도 그대로 유지).
- 진행도는 AsyncStorage(웹=localStorage) — 브라우저별 저장, 계정 동기화 없음. 중간 판 상태는 미저장이나 시드 고정이라 같은 판 재생성.
- Pages 경로: app.json `experiments.baseUrl: "/logic-game"` (repo명과 일치해야 함).
- 상식 서술(desc)은 콘텐츠+세션 레이어 문장 치환만 — 엔진 무변경. desc 치환 값엔 아이콘 금지(답 누출).
- 보드는 엔티티별 프로필 카드 가로 배열, 카드 좌→우 = 위치 단서 순서. 메모 유지.

## 다음 할 일

- [ ] (사용자) 배포 주소에서 새 카드 UI·상식 단서 확인 → 밸런스/문구 피드백.
- [ ] (선택) 데일리 챌린지(날짜=시드 한 줄), 순서형 풀 확장.
- [ ] (사용자) EAS 로그인 후 `npm run build:preview` 실기기 확인 → 스토어 제출.

## 최근 5개 변경 (최신순)

- 07-04 10:05 — GitHub public repo 생성(takwonkim/logic-game) + 전체 커밋 push + Pages 활성화. Actions 배포 성공, https://takwonkim.github.io/logic-game/ HTTP 200 확인
- 07-04 09:50 — Pages 배포 설정 커밋(3b76020): app.json baseUrl + .github/workflows/deploy.yml(테스트→빌드→배포)
- 07-04 03:47 — Profile Perfect 벤치마킹 반영: 상식 서술 단서(desc, 11풀×7값+knowledgePct) + 프로필 카드 보드 + 관계단서 가중 강화 + 단서 단어에 아이콘 + 번역투 문구 정리. 테스트 41개·tsc 클린
- 07-03 11:20 — 순서형 비교 단서(cmp) 신규: 가격/요일/행성/나이대 순위 비교. engine+session 배선, age 풀+2테마. 테스트 35개·tsc 클린
- 07-03 00:40 — SVG 삽화(SceneArt) 컷신 적용. 지목 퀴즈 개편. 테스트 30개·tsc 클린
