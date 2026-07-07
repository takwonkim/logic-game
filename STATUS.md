# STATUS — logic_game

_마지막 업데이트: 2026-07-08 05:10_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 라이브: https://takwonkim.github.io/logic-game/ (main 배포).
- **브랜치 `feature/nonbijective-engine`** (9커밋): 비-라틴 엔진으로 레퍼런스 난이도 매칭.
  - 소울 유지: 값 중복·디코이·없음을 넣되 **유일해·무추측 보장**. 전체 jest **56 green · tsc 클린**.
- **완료**: 엔진 코어 → Stage 1a(중복/디코이/count) → Stage 1b(없음) → 튜닝 → **없음 콘텐츠 보강(5%→39%)**.
- **⚠️ origin보다 3커밋 앞섬**(b7031c3·7dca9e4·93b8d9f). 사용자 마지막 push=bf3eb6b → **재-push 필요**(사용자 터미널).
- **draft PR 미생성**(gh 미설치 — 웹 원클릭 URL 준비됨). main 머지 시 Actions 자동 배포.

## 마지막 결정

- 없음 콘텐츠 보강: `buildCase`가 `cat()`를 우회해 optional이 빠졌던 게 원인 → `ThemeDef.optionalKeys` 라우팅.
  5개 테마(detective/space/garden/orchestra/wizardcup)에 자연 축 지정. 전 테마 "…없어요" 자연 문구 확인.
- 난이도 비-라틴: cat0·cat1·순서형=유니크 앵커. normal=중복1, spicy/hell=중복1+디코이1+없음, hell N6고정.
- '없음'=선택적 속성(animal/gem 풀 optional) 축의 합성 ⊘값. 엔진은 일반 값으로 처리 → 무추측 유지.
- relShare 무변경(hell 초기공개 이미 68% 관계형; 발판 유지).

## 다음 할 일

- [ ] **재-push**: origin보다 3커밋 앞섬. 사용자 터미널에서 `git push`(브랜치 push는 사용자 인증 필요).
- [ ] main 머지 → 자동 배포(웹 PR 머지 or 로컬 push). 사용자 인증 필요.
- [ ] (선택) Board '없음' 셀 대각선 슬래시. Stage 2 다중값. Stage 3 서사 단서.
- [ ] `feature/quick-wins` 머지 여부(별도).

## 최근 5개 변경 (최신순)

- 07-08 05:10 — 없음 콘텐츠 보강(93b8d9f): buildCase optional 라우팅 + 5테마 optionalKeys. 없음 등장 5%→39%(spicy 35/hell 39).
- 07-08 04:10 — 튜닝(b7031c3): hell N=6 고정, 없음 spicy 확장, 카테고리 스왑으로 없음 등장 1%→5%.
- 07-08 03:30 — Stage 1b 없음(bf3eb6b): optional 풀 + 합성 ⊘값 + clueText 없어요/있어요. 브랜치 origin push.
- 07-08 02:45 — 구 API 테스트 5종 마이그레이션 → 55 green. count 문구 자연화.
- 07-08 02:10 — Stage 1a 배선(f3ae9ca): 난이도별 중복/디코이 + session/store/UI.
