# STATUS — logic_game

_마지막 업데이트: 2026-07-08 02:45_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 웹 배포 완료: https://takwonkim.github.io/logic-game/
- **현재 브랜치 `feature/nonbijective-engine`**: 레퍼런스(Profile Perfect류) 난이도 매칭 위해 엔진을 비-라틴으로 재설계.
  - 목표: 값 중복 + 디코이 퍼즐을 만들되 **유일해·무추측(찍기 없음) 보장 유지**(사용자 결정: 소울 지키기).
- **엔진 코어 완료**(31b5ae9, 992d191): constraints(sol[cat][ent]=val + count + Shape) · solver(엔티티-인덱스) · clueText(count) · generator(비-라틴).
- **Stage 1a 완료**(f3ae9ca 배선 + 테스트 마이그레이션): difficulty(nonLatin) · session(buildShape) · gameStore · ValueSheet. Board.tsx 라틴-안전(무변경).
  - **전체 jest 55 green · tsc 클린.** 스모크 360세션 전부 무추측 복원+유일해, 비-라틴 180·중복184·디코이144·폴백0.
  - **→ 사용자 사인오프 대기**(난이도 체감 + 아래 튜닝 포인트).
- 병행 브랜치 `feature/quick-wins`: UI quick win 4종 완료·미머지(별도).

## 마지막 결정

- **난이도별 비-라틴 구성**(사용자 승인, 07-08): cat0·cat1·순서형=유니크 앵커. normal=중복1축, spicy/hell=중복1+디코이1. hell N은 6~7(디코이는 pool≤7 제약상 N=6일 때만 — 사인오프 시 6 고정 여부 결정).
- **'없음/부분배치' 셀은 fast-follow**(사용자 선택): 이번 패스는 repeat+decoy만. 레퍼런스 하드의 액세서리형 '없음'은 다음.
- 레퍼런스 하드(IMG_4548 16쪽): N6·K6, 유니크2(이름·환경)+디코이(액세서리 8값·'없음'), 단서26·하트2·유료힌트, COUNT 단서 확인. 우리는 최소 무추측 유지(소울).
- 복합/서사 단서(종류-count, 두발달린 절친, 비슷한 크기)는 Stage 3.

## 다음 할 일

- [ ] 사용자 사인오프: 난이도 체감(웹 재배포 or 로컬) + ①hell N 6고정 여부 ②relShare 튜닝(hell 초기공개가 pos/end 편중 → 관계형 단서 먼저 공개할지).
- [ ] fast-follow: '없음/부분배치' 값 메커니즘(엔진=값 하나, UI 슬래시 렌더 + clueText '없음' 문구).
- [ ] Stage 2: 다중값 셀(값 집합). Stage 3: 복합/서사 단서.
- [ ] `feature/quick-wins` 머지 여부 결정(별도).

## 최근 5개 변경 (최신순)

- 07-08 02:45 — 구 API 테스트 5종 마이그레이션(solver/generator/cmp/session/difficulty.balance) → Shape API. 전체 jest 55 green. relShare는 kind→spicy 단조+hell 엔드포인트 갭으로 완화(공개율 낮은 hell 아티팩트).
- 07-08 02:10 — Stage 1a 배선(f3ae9ca): 난이도별 중복/디코이 + session/gameStore/ValueSheet. 스모크 360세션 무추측+유일해.
- 07-08 01:20 — generator 비-라틴 재작성 + count 단서 문구(992d191).
- 07-08 00:50 — 엔진 코어 재설계(31b5ae9): constraints/solver 엔티티-인덱스 + count. 손테스트 6 pass.
- 07-07 23:49 — 레퍼런스 303p+16쪽 PDF 판독 → 비교·난이도 매칭 설계.
