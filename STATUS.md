# STATUS — logic_game

_마지막 업데이트: 2026-07-03 11:20_

## 지금 상태

- 논리 추론 퍼즐 게임(RN + Expo + TS). 순수 단일 논리그리드 + 즉시채점.
- **Profile Perfect(Lion Studios) 모티브. 순서형 비교 단서(cmp) 신규 추가** — "'A'는 'B'보다 더 저렴해요" 식 속성 순위 비교.
- 찍기 없이 풀림 보장 + 자동 단서공개 + 값선택 팝오버 + 양판소 서사 + 햅틱·사운드·애니메이션 + 난이도 단조.
- 엔진 + UI + 스토리 100개 + EAS + 아이콘 + 접근성. 테스트 35개·tsc 클린.
- git: "Initial commit" 하나뿐, src 등 전부 미커밋 WIP. remote 없음.

## 마지막 결정

- 상대적 단서 = **순서형 속성 비교(cmp)** 로 확정(위치형 left/nbr/between은 이미 있었음). Profile Perfect 후반 난이도 핵심.
- cmp 의미: a 엔티티의 ocat 순위(값 index) < b 엔티티. 순서형 카테고리는 key 로 판정(session), 비교어는 `ORDINAL_ORDER`.
- 순서형 풀: price(더 저렴해요)·day(더 이른 요일)·planet(태양에 더 가까워요) + 신규 age(더 어려요). age는 detective·cafe에 배선.
- solver 전파는 sound + 단일확정 시 순위경계 pruning. 정확성은 리프 satisfies가 보장(brute-force 테스트로 검증).

## 다음 할 일

- [ ] (사용자) cmp 변경 검토 → 커밋 여부 결정(현재 미커밋으로 둠).
- [ ] (선택) 순서형 풀 더 확장(키·층·학년 등), cmp 난이도 가중치 튜닝.
- [ ] (사용자) EAS 로그인 후 `npm run build:preview` 실기기 확인 → 스토어 제출.

## 최근 5개 변경 (최신순)

- 07-03 11:20 — 순서형 비교 단서(cmp) 신규: 가격/요일/행성/나이대 순위 비교("'A'는 'B'보다 더 저렴해요"). engine(constraints/solver/clueText/generator/difficulty)+session 배선, age 풀+2테마. brute-force soundness·생성 유일해 테스트. 35개·tsc 클린
- 07-03 00:40 — SVG 삽화(SceneArt) 컷신 적용. 지목 퀴즈 개편(보드+스토리 단서 먼저 제시→선택). 값선택 '사용 중' 취소선. 테스트 30개·tsc 클린
- 07-03 00:00 — 스토리 서사 대폭 확장: 12테마 템플릿 + 손글씨 20편 intros·briefs 재작성. tsc 클린
- 07-02 18:05 — 단서 공개 UX: 새 단서 카드 슬라이드-인. 헤더에 만족 수(✅ x/total). 보드+단서 가운데 정렬. tsc 클린
- 07-02 17:30 — 특수 카테고리 전면 제거 + 즉시 채점: 오답 하트-1, 정답확인 버튼 제거. session/store/UI 정리. 테스트 30개·tsc 클린
