# STATUS — logic_game

_마지막 업데이트: 2026-07-08 06:20_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 라이브: https://takwonkim.github.io/logic-game/ (main 배포).
- **브랜치 `feature/nonbijective-engine`** (12커밋): 비-라틴 엔진으로 레퍼런스 난이도 매칭.
  - 소울 유지: 값 중복·없음을 넣되 **유일해·무추측 보장**. 전체 jest **57 green · tsc 클린**.
- **완료**: 엔진 코어 → 중복/count → 없음 → 튜닝 → 없음 보강(39%) → 디코이 제거+전사(남는 값 0) → **없음 개수 변주(0/1/2)**.
- **⚠️ origin보다 7커밋 앞섬**. 사용자 마지막 push=bf3eb6b → **재-push 필요**(사용자 터미널).
- 로컬 미리보기: `npm run web` 서버 localhost:8081 가동 중(새 코드). draft PR 미생성(웹 원클릭 URL 준비됨).

## 마지막 결정

- **디코이 폐기**: 픽커에 뜨고 아무도 안 쓰는 '남는 값'이 혼란 → 제거. 값 겹침(중복)은 유지.
  - buildSolution 중복 축을 **전사(surjective)**: pool 값 전부 최소 1번. spicy·hell nonLatin [-1,1]→[-1,-1].
- **없음 개수 변주**: 없음 축 pool=N-1(슬랙1) → 없음 0/1/2 로 갈림(300 hell: 60/32/8%). 전사 유지(없음도 ≥1).
- 없음 콘텐츠 보강: `buildCase`의 optional 누락 → `ThemeDef.optionalKeys` 라우팅. 5개 테마.
- '없음'=선택적 속성 축의 합성 ⊘값. 엔진은 일반 값 처리 → 무추측 유지.

## 다음 할 일

- [ ] **재-push**: origin보다 5커밋 앞섬. 사용자 터미널 `git push`(브랜치 push 사용자 인증).
- [ ] main 머지 → 자동 배포. 사용자 인증 필요.
- [ ] (선택) 없음 2+ 비중 더 키우기(pool=N-2). Board '없음' 셀 대각선 슬래시. 정렬 그리드 뷰(quick-wins 브랜치).

## 최근 5개 변경 (최신순)

- 07-08 06:20 — 없음 개수 변주(3de5f57): 정확히 1개 → 0/1/2(60/32/8%). 없음축 pool=N-1 슬랙. jest 57 green.
- 07-08 06:00 — 디코이 제거+전사(1f826e5): 남는 값 0. 중복(맑음×2)은 유지. 불변식 600+세션 통과.
- 07-08 05:10 — 없음 콘텐츠 보강(93b8d9f): buildCase optional 라우팅 + 5테마. 없음 5%→39%.
- 07-08 04:10 — 튜닝(b7031c3): hell N=6 고정, 없음 spicy 확장.
- 07-08 03:30 — Stage 1b 없음(bf3eb6b): optional 풀 + 합성 ⊘값 + clueText. origin push.
