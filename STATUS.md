# STATUS — logic_game

_마지막 업데이트: 2026-07-12 (같은 값 그룹 = 연동 칸 기능)_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 라이브: https://takwonkim.github.io/logic-game/ (main 배포).
- **브랜치 `feature/linked-cells`**: 같은 값 그룹을 테두리 색으로 미리 표시 + 입력 연동(한 칸→그룹 전체).
  단서는 그룹이 함의하는 만큼 자동 감소(난이도 유지). 전체 jest **58 green · tsc 클린**.
- 로컬(8082)에서 검증: 그룹 주황 테두리·잠금 그룹 동시공개·입력 연동(B·F 각인→설렘 동시) 확인.
- **⚠️ origin/main 보다 1커밋 앞섬** → 머지·push 필요(사용자).

## 마지막 결정

- **같은 값 그룹(Group)**: 별도 타입(Constraint union 불변). solver `propagate/deduce/solve` 에 groups
  파라미터 + 도메인 교집합 전파. generator 가 정답서 그룹 계산 → deduce 에 상시 주입해 단서 최소화.
- **난이도 유지**: 그룹이 count 등 함의 단서를 대체 → 40/40 퍼즐이 그룹 없인 안 풀림(측정). 평균 단서 16.9·그룹 3.8.
- **UI**: 그룹별 GROUP_COLORS 테두리(격자·카드). setValue/힌트/잠금 모두 fillLinked 로 그룹 동시 채움.
- 직전: 격자 뷰 기본값(7bb467d), 없음 2+ 확대, quick-wins 병합 — 모두 배포됨.

## 다음 할 일

- [ ] **머지·push**(사용자): `git checkout main && git merge feature/linked-cells && git push` → 자동 배포.
- [ ] 배포 후 라이브에서 그룹 테두리·연동 재확인(10분 캐시 주의).

## 최근 5개 변경 (최신순)

- 07-12 — 같은 값 그룹=연동 칸: 테두리 색+입력 연동+단서 자동감소. 58 green. (feature/linked-cells)
- 07-12 — 격자 뷰 기본값(7bb467d): viewMode 'cards'→'grid'. 배포됨.
- 07-12 — quick-wins 병합(0a357ae): 그리드 뷰·웹반응형·승리연출·아바타. 배포됨.
- 07-12 — 없음 2+ 확대(c2bbd7e): 슬랙2(pool=N-2) → 2+ 비중 20%→48%.
- 07-08 — 디코이 제거+전사(1f826e5): 남는 값 0. 중복은 유지.
