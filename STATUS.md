# STATUS — logic_game

_마지막 업데이트: 2026-07-08 01:20_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 웹 배포 완료: https://takwonkim.github.io/logic-game/
- **현재 브랜치 `feature/nonbijective-engine`**: 레퍼런스(Profile Perfect류) 난이도 매칭을 위해 엔진을 비-라틴으로 재설계 중.
  - 목표: 값 중복 + 디코이 + 다중값 퍼즐을 만들되 **유일해·무추측(찍기 없음) 보장은 유지**(사용자 결정: 소울 지키기).
- **엔진 레이어 완료·검증**(커밋 31b5ae9, 992d191): constraints(sol[cat][ent]=val + count + Shape) · solver(엔티티-인덱스 전파) · clueText(count) · generator(비-라틴). 비-라틴 테스트 14개 전부 통과.
- **미완**: session/난이도/콘텐츠 배선 + 구 테스트 스위트(구 라틴 API) 마이그레이션 → 브랜치 전체는 아직 미컴파일.
- 병행 브랜치 `feature/quick-wins`: UI quick win 4종 완료·미머지(별도).

## 마지막 결정

- **엔진 완전 재설계**(라틴 방진 포기) + **유일해·무추측 유지**. 앵커 규칙: 위치형=unique 카테고리만, same=a(unique앵커)/b(임의), 중복 카테고리는 pos/neg/count/same-b 로 결박.
- 핵심 리스크(비-라틴이 유일해+무추측으로 풀리나?)는 손테스트+generator테스트로 **해소됨**.
- GitHub public repo, 커밋 Claude 트레일러 유지(사용자 승인).

## 다음 할 일

- [ ] (사용자 결정 필요) 난이도별 카테고리 구성: 어떤 축을 중복/디코이로, 디코이·중복 강도. → 레퍼런스 "느낌" 정의.
- [ ] difficulty.ts: 난이도별 Shape(unique/repeat/decoy) 파라미터 추가.
- [ ] session.ts: generate 새 시그니처 배선 + 콘텐츠→Shape 생성.
- [ ] 콘텐츠 풀: 카테고리별 unique/repeat 종류 + 디코이 값.
- [ ] 구 테스트 스위트 재생성(solver/generator/session/cmp/knowledge/difficulty.balance — 라틴 가정 재정의).
- [ ] UI: ValueSheet 라틴-가드 완화(값 중복 허용).

## 최근 5개 변경 (최신순)

- 07-08 01:20 — generator 비-라틴 재작성 + count 단서 문구(992d191). 중복+디코이 퍼즐 유일해·무추측·최소성 검증(generator.nonbij.test 8 pass).
- 07-08 00:50 — 엔진 코어 재설계 커밋(31b5ae9): constraints/solver 엔티티-인덱스 + count 전파. 손테스트 6 pass(중복·디코이·count).
- 07-08 00:36 — (quick-wins 브랜치) UI quick win 4종 구현.
- 07-07 23:49 — 레퍼런스 303p 플레이 PDF 전수 판독 + 배포본 대조 → 정밀 비교·갭 백로그.
- 07-04 10:05 — GitHub public repo + Pages 배포 성공.
