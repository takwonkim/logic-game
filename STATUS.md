# STATUS — logic_game

_마지막 업데이트: 2026-07-08 04:10_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 라이브: https://takwonkim.github.io/logic-game/ (main 배포).
- **브랜치 `feature/nonbijective-engine`** (origin에 push됨, 7커밋): 비-라틴 엔진으로 레퍼런스 난이도 매칭.
  - 소울 유지: 값 중복·디코이·없음을 넣되 **유일해·무추측 보장**. 전체 jest **56 green · tsc 클린**.
- **완료**: 엔진 코어 → Stage 1a(중복/디코이/count) → Stage 1b(없음) → 튜닝(hell N=6, 없음 spicy 확장, 없음 등장 보장).
- **draft PR 미생성**(gh 미설치 — 웹 원클릭 URL 준비됨). main 머지 시 Actions 자동 배포.
- **결정 대기**: 없음 빈도(5%, 콘텐츠 상한) — 이대로 배포 vs 콘텐츠 보강.
- 병행 브랜치 `feature/quick-wins`: UI quick win 4종 완료·미머지(별도).

## 마지막 결정

- 난이도 비-라틴: cat0·cat1·순서형=유니크 앵커. normal=중복1, spicy=중복1+디코이1+없음, hell=중복1+디코이1+없음, N6고정.
- '없음'=선택적 속성(animal/gem 풀 optional) 축의 합성 ⊘값. 스토리에 optional 있으면 비앵커 슬롯으로 끌어와 발동.
  → **없음 빈도 5%가 콘텐츠 상한**(optional 카테고리 보유 케이스가 31/600뿐). 더 늘리려면 테마/케이스에 pet·부적 추가.
- relShare 무변경(hell 초기공개 이미 68% 관계형; 발판 유지).
- 레퍼런스 하드(IMG_4548): N6·K6, 유니크2+디코이(액세서리 없음), COUNT. 우리는 최소 무추측(소울).

## 다음 할 일

- [ ] 없음 빈도 결정: 5% 유지하고 배포 vs pet·부적을 더 많은 테마에 넣어 흔하게(콘텐츠 작업).
- [ ] main 머지 → 자동 배포(웹 PR 머지 or 로컬 push). 사용자 인증 필요(브랜치 push는 완료).
- [ ] (선택) Board '없음' 셀 대각선 슬래시. Stage 2 다중값. Stage 3 서사 단서.
- [ ] `feature/quick-wins` 머지 여부(별도).

## 최근 5개 변경 (최신순)

- 07-08 04:10 — 튜닝(b7031c3): hell N=6 고정, 없음 spicy 확장, 카테고리 스왑으로 없음 등장 1%→5%(콘텐츠 상한). relShare 유지.
- 07-08 03:30 — Stage 1b 없음(bf3eb6b): optional 풀 + 합성 ⊘값 + clueText 없어요/있어요. 브랜치 origin push.
- 07-08 02:45 — 구 API 테스트 5종 마이그레이션 → 55 green. count 문구 자연화.
- 07-08 02:10 — Stage 1a 배선(f3ae9ca): 난이도별 중복/디코이 + session/store/UI.
- 07-08 00:50 — 엔진 코어 재설계(31b5ae9): 엔티티-인덱스 + count.
