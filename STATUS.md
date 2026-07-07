# STATUS — logic_game

_마지막 업데이트: 2026-07-08 03:30_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 웹 배포: https://takwonkim.github.io/logic-game/
- **브랜치 `feature/nonbijective-engine`**: 레퍼런스(Profile Perfect류) 난이도 매칭 — 엔진 비-라틴 재설계.
  - 소울 유지: 값 중복·디코이·없음을 넣되 **유일해·무추측(찍기 없음) 보장**.
- **엔진 코어**(31b5ae9, 992d191) + **Stage 1a 배선·테스트**(f3ae9ca, faae41c, edf40b4): 난이도별 중복/디코이 + count 단서.
- **Stage 1b '없음' 완료**(방금): 선택적 속성(단짝동물·부적/보석 = animal/gem 풀)이 hell 중복 축이면 '⊘없음' 값 추가.
  clueText 특수문구(없어요/있어요), UI 무변경(⊘없음=일반 값). 전체 jest **56 green · tsc 클린**.
  - 샘플: "'에메랄드'인 파티원은 펫이 없어요"(same-none), "복어님의 장식보석은 있어요"(neg-none).
- **→ 사용자 사인오프 대기**(없음 포함 최종 체감 + 아래 튜닝).
- 병행 브랜치 `feature/quick-wins`: UI quick win 4종 완료·미머지(별도).

## 마지막 결정

- 난이도별 비-라틴(사용자 승인): cat0·cat1·순서형=유니크 앵커. normal=중복1, spicy/hell=중복1+디코이1. hell N 6~7.
- **'없음' 구현(사용자 승인 fast-follow)**: 콘텐츠 flag `optional`(animal·gem 풀), hell만 `allowNone`. '없음'은 세션이 합성한 값(⊘, 콘텐츠·스토리 무편집). 엔진은 값 하나로 처리 → 무추측 유지.
- 레퍼런스 하드(IMG_4548): N6·K6, 유니크2+디코이(액세서리 '없음'), COUNT 단서. 우리는 최소 무추측 유지(소울).
- 복합/서사 단서(종류-count, 두발달린 절친)는 Stage 3.

## 다음 할 일

- [ ] 사용자 사인오프: 없음 포함 체감(웹 재배포 or 로컬) + ①hell N 6고정 여부 ②relShare(hell 초기공개 관계형 우선) ③없음을 spicy 로도 확장할지.
- [ ] (선택) Board 에 '없음' 셀 대각선 슬래시 렌더(현재 ⊘없음 텍스트로 충분).
- [ ] Stage 2: 다중값 셀(값 집합). Stage 3: 복합/서사 단서.
- [ ] `feature/quick-wins` 머지 여부 결정(별도).

## 최근 5개 변경 (최신순)

- 07-08 03:30 — Stage 1b '없음' 부분배치: optional 풀(animal/gem) + hell allowNone + 합성 ⊘없음 값 + clueText 없어요/있어요. jest 56 green. UI 무변경.
- 07-08 02:45 — 구 API 테스트 5종 마이그레이션 → 전체 55 green. count 단서 문구 자연화(둘이에요).
- 07-08 02:10 — Stage 1a 배선(f3ae9ca): 난이도별 중복/디코이 + session/gameStore/ValueSheet. 스모크 360세션.
- 07-08 01:20 — generator 비-라틴 재작성 + count(992d191).
- 07-08 00:50 — 엔진 코어 재설계(31b5ae9): 엔티티-인덱스 + count.
