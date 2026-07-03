# 로직 퍼즐 스토리 (Logic Grid Puzzle — Story Mode)

단서를 논리 소거로 엮어 **유일한 정답**을 찾는 추론 퍼즐 게임. RN + Expo + TypeScript.

## 실행

```bash
npm install
npx expo start        # Expo Go(iOS/Android)에서 QR 스캔
npx expo start --web  # 브라우저 미리보기
```

## 테스트 (엔진)

```bash
npm test
```

- 5개 맛 × 각 100개 퍼즐 = **500개 전부 유일해 + 단서 전부 참 + 각 단서 필수 + 모호성 0**
- **스토리 100개** × 6판 통합 검증(유일해 세션 + 결정 옵션 유효, 맛 라운드로빈 + 지옥맛 피날레)

## 구조

```
src/
  engine/    constraints·solver·generator·clueText·difficulty·rng + __tests__
  content/   types, materialPools, storyTemplates(12테마), stories/(정성 S001~S020 + 생성 80)
  game/      session.ts (엔진↔콘텐츠 어댑터) + __tests__
  state/     gameStore(zustand), progressStore(AsyncStorage)
  ui/        Board, ValueSheet, ClueTray, TopBar, DecisionScene, Cutscene, GameOver, DifficultyPicker
  screens/   Home, StorySelect, Game, Result
App.tsx      store 기반 화면 라우팅
```

## 빌드 & 스토어 제출 (EAS)

`eas.json` 에 development / preview / production 프로파일이 준비돼 있다.
아이콘·스플래시는 `scripts/gen-assets.js` 로 코드 렌더(외부 이미지 없음) — `npm run gen:assets`.

```bash
npm i -g eas-cli          # 최초 1회
eas login                 # Expo 계정 로그인

# 개발용 dev client
eas build --profile development --platform ios     # 또는 android

# 내부 배포용(설치 파일)
npm run build:preview      # ios simulator/android internal

# 스토어 제출용 프로덕션 빌드
npm run build:android      # AAB
npm run build:ios          # IPA (Apple 계정/인증서 필요, EAS가 관리)

# 스토어 업로드
npm run submit:android     # Google Play (서비스 계정 키 필요)
npm run submit:ios         # App Store Connect (Apple 계정 필요)
```

- 실제 제출에는 Apple Developer / Google Play 계정과 자격증명이 필요하다.
  자격증명은 EAS 가 원격에서 관리(`eas credentials`)하거나 대화형으로 생성한다.
- 번들 ID: iOS `com.logicpuzzle.story`, Android `com.logicpuzzle.story` (배포 전 본인 소유로 변경).
- `app.json` 의 `version` 과 `eas.json` 의 `autoIncrement` 로 빌드 번호 자동 증가.

## 접근성

- **색+아이콘 병행**: 모든 값은 색상뿐 아니라 이모지 아이콘을 함께 표시(색맹 대비).
- **큰 탭 타깃**: 셀·버튼 모두 넉넉한 크기. OS 글꼴 확대 설정을 그대로 따른다(기본 `allowFontScaling`).
- **스크린리더**: 보드 셀·버튼·선택지에 `accessibilityRole`/`accessibilityLabel` 지정.
- **모션**: 현재 모션 애니메이션이 없어 reduced-motion 은 기본 충족. (reanimated 도입 시 게이팅 예정.)

## 설계 원칙

- **유일해 보장**: generator 가 유일해가 될 때까지 단서를 추가하고, 빼도 유일하면 제거(minimize).
  solver 는 제약 전파 + 백트래킹으로 해 개수를 세고, 완전 배치는 항상 satisfies 로 재검증.
- **모호한 단서 금지**: 제약식(데이터)을 결정론적으로 한국어로 번역, 두 가지 해석 여지가 있으면 후보에서 제외.
- **난이도**: 맛(착한~지옥)이 N·K·자물쇠·공개율·하트·힌트·재시작범위·단서타입 가중치를 결정.

## 알려진 한계 / 다음 단계

- 스토리 100개(정성 20 + 템플릿 80) — 명세 권장 비율 충족.
- 유일해·최소성은 보장하나 "singles만으로 손풀이"는 미보장.
- 사운드(expo-av)는 미구현(선택 항목). 실기기 밸런스 튜닝은 추후.
