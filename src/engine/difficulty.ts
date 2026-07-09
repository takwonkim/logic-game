// 난이도(맛) 파라미터. 명세 4.3 표를 데이터로 옮긴 것.
// "무엇을 다루는가"는 콘텐츠(스토리), "얼마나 어렵게"는 여기서 결정한다.

import { Weights } from './generator';
import { RNG } from './rng';

export type Flavor = 'kind' | 'mild' | 'normal' | 'spicy' | 'hell';

export type FlavorSpec = {
  revealPct: number; // 초기 공개 비율
  nRange: [number, number];
  kRange: [number, number];
  lockRange: [number, number]; // 자물쇠 셀 개수
  hints: number;
  hearts: number; // 판당 허용 오답
  wrongCount: 'attempt' | 'cell'; // 확인당 1 / 틀린 칸당 1
  restartScope: 'case' | 'story';
  weights: Weights;
  // 단서 속 값 이름을 상식 서술(desc)로 바꿔 부를 확률("멍멍 짖는 동물").
  knowledgePct: number;
  // 비-유니크(중복) 카테고리들의 pool 오프셋. 항목 1개 = 비-유니크 축 1개.
  // 음수만 사용: 중복(pool<N, 값이 겹치되 전사라 남는 값은 없음). 0/양수(디코이)는 쓰지 않는다.
  // 빈 배열 = 전부 라틴. cat0·cat1·순서형(cmp) 축은 앵커라 항상 유니크 → 그 외 슬롯에만 적용.
  nonLatin: number[];
  // "없음" 허용: 중복 축이 선택적 속성(단짝동물·부적 등)이면 '없음' 값을 추가한다.
  allowNone?: boolean;
};

export const DIFFICULTY: Record<Flavor, FlavorSpec> = {
  kind: {
    // 쉬워도 "조금은 추론"하도록: 직접단서(POS)를 줄이고 관계형(same/end/nbr) 비중을 높임.
    revealPct: 0.65,
    nRange: [3, 3],
    kRange: [2, 2],
    lockRange: [0, 0],
    hints: 5,
    hearts: 5,
    wrongCount: 'attempt',
    restartScope: 'case',
    weights: { pos: 3, same: 6, end: 4, neg: 2, nbr: 3 },
    knowledgePct: 0,
    nonLatin: [],
  },
  mild: {
    revealPct: 0.5,
    nRange: [3, 4],
    kRange: [3, 3],
    lockRange: [0, 1],
    hints: 4,
    hearts: 4,
    wrongCount: 'attempt',
    restartScope: 'case',
    // 순한맛: 직접단서 비중을 남기되 관계형(same/diff)을 섞는다. 보통맛보다 관계형 비중이 낮아야 함.
    weights: { pos: 4, same: 4, end: 3, neg: 3, diff: 3, nbr: 3, left: 2 },
    knowledgePct: 0.15,
    nonLatin: [],
  },
  normal: {
    revealPct: 0.4,
    nRange: [4, 5],
    kRange: [3, 3],
    lockRange: [1, 1],
    hints: 3,
    hearts: 3,
    wrongCount: 'attempt',
    restartScope: 'case',
    weights: { pos: 2, same: 6, end: 2, diff: 4, neg: 3, nbr: 4, left: 4, cmp: 5, count: 5 },
    knowledgePct: 0.3,
    // 중복 1축: "둘이 같은 값"을 처음 도입(+count 단서).
    nonLatin: [-1],
  },
  spicy: {
    revealPct: 0.25,
    nRange: [5, 6],
    kRange: [3, 4],
    lockRange: [1, 2],
    hints: 2,
    hearts: 2,
    wrongCount: 'cell',
    restartScope: 'case',
    weights: {
      pos: 1,
      same: 4,
      end: 1,
      diff: 3,
      neg: 2,
      nbr: 4,
      left: 4,
      dist: 5,
      between: 4,
      cmp: 5,
      count: 5,
    },
    knowledgePct: 0.45,
    // 중복 2축(값이 겹치되 남는 값은 없음 — 전사). 디코이(안 쓰는 값)는 쓰지 않는다.
    nonLatin: [-1, -1],
    // 중복 축이 선택적 속성이면 '없음'(spicy 도 hard 계열).
    allowNone: true,
  },
  hell: {
    revealPct: 0.15,
    // N=6 고정(레퍼런스 하드 N6 정렬). 매 hell 이 중복 2축+없음을 갖추게.
    nRange: [6, 6],
    kRange: [4, 5],
    lockRange: [2, 3],
    hints: 1,
    hearts: 2,
    wrongCount: 'cell',
    restartScope: 'story',
    // 지옥맛: 최난도 관계형(dist/between/ends/oneof) 위주. 직접단서(pos/neg) 최소.
    weights: {
      pos: 1,
      same: 3,
      end: 1,
      diff: 3,
      neg: 1,
      nbr: 3,
      left: 3,
      dist: 5,
      between: 4,
      ends: 4,
      cmp: 5,
      oneof: 3,
      count: 4,
    },
    knowledgePct: 0.6,
    // 중복 2축(전사 — 겹치되 남는 값 없음). 디코이는 쓰지 않는다(레퍼런스도 '남는 값' 없음).
    nonLatin: [-1, -1],
    // 중복 축이 선택적 속성이면 '없음' 값 추가(레퍼런스 액세서리형).
    allowNone: true,
  },
};

function pickInRange(range: [number, number], rng: RNG): number {
  return range[0] + rng.int(range[1] - range[0] + 1);
}

export function pickParams(flavor: Flavor, rng: RNG): { N: number; K: number; locks: number } {
  const spec = DIFFICULTY[flavor];
  return {
    N: pickInRange(spec.nRange, rng),
    K: pickInRange(spec.kRange, rng),
    locks: pickInRange(spec.lockRange, rng),
  };
}
