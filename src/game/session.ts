// 콘텐츠(Case) + 난이도(Flavor) → 실제로 플레이 가능한 퍼즐 세션.
// 엔진(generate)과 콘텐츠(Story/Case)를 잇는 어댑터.

import {
  Constraint,
  Shape,
  Group,
  RNG,
  generate,
  clueText,
  ClueCtx,
  DIFFICULTY,
  Flavor,
  makeRng,
} from '../engine';
import { Case } from '../content/types';
import { ORDINAL_ORDER } from '../content/materialPools';

export type SessionCat = {
  key: string;
  label: string;
  values: { name: string; icon: string; color?: string; desc?: string }[];
};

export type Session = {
  storyId: string;
  caseIndex: number;
  flavor: Flavor;
  N: number;
  K: number;
  entityLabel: string;
  entityNames: string[];
  cats: SessionCat[];
  shape: Shape; // 카테고리별 pool·유니크(중복/디코이) 구조
  noneOf: (number | null)[]; // 카테고리별 '없음' 값 index(없으면 null)
  solutionByEnt: number[][]; // [cat][ent] = val
  constraints: Constraint[]; // 공개 순서
  groups: Group[]; // 같은 값 그룹(테두리 색 + 입력 연동)
  clueTexts: string[];
  locks: { cat: number; ent: number }[]; // 선공개(잠금) 셀
  decision: Case['decision'];
  seed: number;
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

// 단서 문장용 표시 이름. 기본은 "아이콘 이름"("🥛 라떼")으로 보드와 눈이 맞게 하고,
// desc 가 있는 값은 확률 pct 로 상식 서술로 바꿔 부른다("멍멍 짖는 동물").
// 서술로 바꾼 값엔 아이콘을 붙이지 않는다(붙이면 답이 새서 번역하는 재미가 없다).
// 보드·팝오버는 항상 실제 이름을 쓴다.
export function knowledgeNames(
  cats: SessionCat[],
  pct: number,
  rng: { next: () => number }
): string[][] {
  return cats.map((cat) =>
    cat.values.map((v) =>
      v.desc && rng.next() < pct ? v.desc : `${v.icon} ${v.name}`
    )
  );
}

// storyId+case+flavor 로 안정적 시드 → 같은 판 재도전 시 동일 퍼즐.
export function seedFor(storyId: string, caseIndex: number, flavor: Flavor, salt = 0): number {
  let h = 2166136261 ^ salt;
  const s = `${storyId}:${caseIndex}:${flavor}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Shape 구성: cat0·cat1·순서형(cmp)은 유니크 앵커(위치 단서의 기준), 나머지 슬롯에만
// 난이도의 nonLatin 오프셋으로 비-라틴(중복 pool<N / 디코이 pool>N)을 배정한다.
// allowNone 이면 중복 축이 선택적 속성(단짝동물·부적 등)일 때 '없음' 값을 추가한다.
// noneOf[c] = 그 카테고리에서 '없음' 값의 index(없으면 null).
function buildShape(
  N: number,
  K: number,
  chosen: Case['categories'],
  ordinalCats: number[],
  nonLatin: number[],
  allowNone: boolean,
  rng: RNG
): { shape: Shape; noneOf: (number | null)[] } {
  const unique = new Array<boolean>(K).fill(true);
  const pool = new Array<number>(K).fill(N);
  const noneOf = new Array<number | null>(K).fill(null);
  const anchors = new Set<number>([0]);
  if (K >= 2) anchors.add(1);
  for (const o of ordinalCats) anchors.add(o);

  const slots: number[] = [];
  for (let c = 0; c < K; c++) if (!anchors.has(c)) slots.push(c);
  rng.shuffle(slots);
  // '없음' 허용 시 선택적 속성 슬롯을 앞으로 → 중복 축이 그쪽에 먼저 배정돼 '없음'이 실제로 등장.
  if (allowNone) slots.sort((a, b) => Number(!!chosen[b].optional) - Number(!!chosen[a].optional));

  nonLatin.forEach((off, i) => {
    if (i >= slots.length) return; // 비-라틴 슬롯 부족 → 조용히 스킵(더 라틴해질 뿐)
    const c = slots[i];
    const maxVals = chosen[c].values.length; // 콘텐츠가 실제로 가진 값 수(≤7)
    const p = clamp(N + off, 2, maxVals);
    if (p === N) return; // 값 부족으로 오프셋이 안 먹으면 유니크 유지
    unique[c] = false;
    pool[c] = p;
    // 중복 축(off<0)이 선택적 속성이면 '없음' 값을 도메인에 추가.
    // '없음' 축은 pool 을 N-2(슬랙 2)까지 줄여 없음 개수가 1~3 으로 넓게 변주된다
    // (2개 이상 비중 ↑). 전사라 없음도 최소 1번 등장(남는 값 없음). 실제값 ≥2 확보 위해
    // p>=4(N>=5) 일 때만 슬랙 2, 아니면 슬랙 1 로 폴백.
    if (allowNone && off < 0 && chosen[c].optional && p >= 3) {
      const np = p >= 4 ? p - 1 : p; // pool: p>=4 → N-2(슬랙2), else N-1(슬랙1)
      noneOf[c] = np - 1; // '없음' 인덱스(실제 값 뒤). reals = np-1
      pool[c] = np;
    }
  });
  return { shape: { N, K, pool, unique }, noneOf };
}

export function buildSession(
  storyId: string,
  c: Case,
  caseIndex: number,
  flavor: Flavor,
  seed: number
): Session {
  const spec = DIFFICULTY[flavor];
  const rng = makeRng(seed);

  const availEnts = c.entityNames.length;
  const minVals = Math.min(...c.categories.map((cat) => cat.values.length));
  const nTarget = spec.nRange[0] + rng.int(spec.nRange[1] - spec.nRange[0] + 1);
  const kTarget = spec.kRange[0] + rng.int(spec.kRange[1] - spec.kRange[0] + 1);
  const N = clamp(nTarget, 3, Math.min(availEnts, minVals));
  const K = clamp(kTarget, 2, c.categories.length);

  let chosen = c.categories.slice(0, K); // 값 슬라이스 전(디코이는 N 보다 많은 값이 필요)
  const entityNames = c.entityNames.slice(0, N);

  // '없음' 허용 난이도: 스토리에 선택적 속성(단짝동물·부적 등)이 있으면 비앵커 슬롯으로
  // 끌어와 실제로 '없음' 축이 되게 한다(스토리 자체 카테고리라 테마와 어긋나지 않음).
  if (spec.allowNone && K >= 3 && !chosen.some((cat, i) => i >= 2 && cat.optional)) {
    let target = -1; // 순서형·optional 아닌 첫 비앵커 슬롯
    for (let i = 2; i < K; i++)
      if (!ORDINAL_ORDER[chosen[i].key] && !chosen[i].optional) {
        target = i;
        break;
      }
    if (target >= 0) {
      const anchorOpt = chosen.findIndex((cat, i) => i < 2 && cat.optional);
      const beyondOpt = c.categories.findIndex((cat, i) => i >= K && cat.optional);
      if (anchorOpt >= 0) {
        chosen = chosen.slice();
        [chosen[target], chosen[anchorOpt]] = [chosen[anchorOpt], chosen[target]]; // 앵커의 optional 을 비앵커로
      } else if (beyondOpt >= 0) {
        chosen = chosen.slice();
        chosen[target] = c.categories[beyondOpt]; // K 밖의 optional 을 끌어옴
      }
    }
  }

  // 순서형 카테고리(값 index = 순위): key 로 판정. cmp 단서 생성 + 유니크 앵커 지정에 쓴다.
  const ordinalCats = chosen
    .map((cat, i) => (ORDINAL_ORDER[cat.key] ? i : -1))
    .filter((i) => i >= 0);

  const { shape, noneOf } = buildShape(N, K, chosen, ordinalCats, spec.nonLatin, !!spec.allowNone, rng);

  // 값은 카테고리별 pool 만큼 노출(디코이면 N 보다 많음). '없음' 축이면 실제 값 뒤에 '없음' 추가.
  const cats: SessionCat[] = chosen.map((cat, i) => {
    const realCount = noneOf[i] !== null ? (noneOf[i] as number) : shape.pool[i];
    const values = cat.values.slice(0, realCount);
    if (noneOf[i] !== null) values.push({ name: '없음', icon: '⊘' });
    return { key: cat.key, label: cat.label, values };
  });

  const puzzle = generate({ shape, weights: spec.weights, rng, ordinalCats }, 12);
  if (!puzzle) {
    // 폴백: 최소 라틴 퍼즐(전부 유니크).
    const N0 = 3;
    const K0 = 2;
    const fbShape: Shape = { N: N0, K: K0, pool: [N0, N0], unique: [true, true] };
    const fbCats: SessionCat[] = chosen.slice(0, K0).map((cat) => ({
      key: cat.key,
      label: cat.label,
      values: cat.values.slice(0, N0),
    }));
    const easy = generate({ shape: fbShape, weights: DIFFICULTY.kind.weights, rng }, 12)!;
    return buildFromPuzzle(storyId, c, caseIndex, flavor, seed, fbCats, entityNames.slice(0, N0), easy, [null, null]);
  }
  return buildFromPuzzle(storyId, c, caseIndex, flavor, seed, cats, entityNames, puzzle, noneOf);
}

function buildFromPuzzle(
  storyId: string,
  c: Case,
  caseIndex: number,
  flavor: Flavor,
  seed: number,
  cats: SessionCat[],
  entityNames: string[],
  puzzle: { shape: Shape; solution: number[][]; constraints: Constraint[]; groups: Group[] },
  noneOf: (number | null)[]
): Session {
  const spec = DIFFICULTY[flavor];
  const rng = makeRng(seed ^ 0x9e3779b9);
  const { N, K } = puzzle.shape;

  // 단서 문장용 표시 이름: 일부 값은 상식 서술로 바꿔 부른다(잠금 rng 와 분리된 스트림).
  const names = knowledgeNames(cats, spec.knowledgePct, makeRng(seed ^ 0x51f15e5d));
  const clueCtx: ClueCtx = {
    entityLabel: c.entityLabel,
    entityNames,
    cats: cats.map((cat, i) => ({
      label: cat.label,
      values: names[i].map((n) => ({ name: n })),
      order: ORDINAL_ORDER[cat.key],
    })),
    noneVal: noneOf,
  };
  const clueTexts = puzzle.constraints.map((cn) => clueText(cn, clueCtx));

  // 새 모델의 정답은 이미 엔티티-인덱스(sol[cat][ent]=val).
  const solutionByEnt = puzzle.solution;

  // 자물쇠(선공개) 셀 선택: 난이도 lock 수만큼 무작위.
  const lockCount = clamp(
    spec.lockRange[0] + rng.int(spec.lockRange[1] - spec.lockRange[0] + 1),
    0,
    Math.max(0, N * K - 1)
  );
  const allCells: { cat: number; ent: number }[] = [];
  for (let cat = 0; cat < K; cat++) for (let ent = 0; ent < N; ent++) allCells.push({ cat, ent });
  rng.shuffle(allCells);
  const locks = allCells.slice(0, lockCount);

  return {
    storyId,
    caseIndex,
    flavor,
    N,
    K,
    entityLabel: c.entityLabel,
    entityNames,
    cats,
    shape: puzzle.shape,
    noneOf,
    solutionByEnt,
    constraints: puzzle.constraints,
    groups: puzzle.groups,
    clueTexts,
    locks,
    decision: c.decision,
    seed,
  };
}

// 초기 공개 단서 수(난이도 revealPct, 최소 1).
export function initialRevealCount(s: Session): number {
  const total = s.constraints.length;
  const spec = DIFFICULTY[s.flavor];
  return Math.max(1, Math.min(total, Math.ceil(total * spec.revealPct)));
}

const hasJong = (str: string) => {
  const c = str.charCodeAt(str.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return true;
  return (c - 0xac00) % 28 !== 0;
};

// 결정(지목): 암기가 아니라 '완성된 보드 + 단서 몇 개를 보고 추론'하게 한다.
// 카테고리 A의 값 X 를 가진 엔티티를 찾아, 그 엔티티의 카테고리 B 값을 고르는 교차 추론.
// clues: 정답을 좁히는, 해에 대해 항상 참인 스토리 말투 단서들(바로 묻지 않고 이걸 먼저 준다).
export function resolveDecision(s: Session): {
  prompt: string;
  answer: string;
  options: string[];
  clues: string[];
} {
  const ctx: ClueCtx = {
    entityLabel: s.entityLabel,
    entityNames: s.entityNames,
    cats: s.cats.map((c) => ({
      label: c.label,
      values: c.values.map((v) => ({ name: `${v.icon} ${v.name}` })),
    })),
  };

  const fromCat = 0;
  const toCat = Math.min(1, s.K - 1);
  // 참조할 엔티티를 시드로 결정(끝값에 치우치지 않게).
  const fromEnt = ((s.seed % s.N) + s.N) % s.N;
  const fromVal = s.solutionByEnt[fromCat][fromEnt];
  const fromV = s.cats[fromCat].values[fromVal];
  const fromName = `${fromV.icon} ${fromV.name}`;
  const fromLabel = s.cats[fromCat].label;

  if (toCat === fromCat) {
    // 카테고리가 하나뿐이면 위치 기반으로 폴백.
    const ansEnt = 0;
    const clues: string[] = [];
    // 오답 하나를 소거하는 단서.
    const wrong = s.solutionByEnt[fromCat][ansEnt];
    for (let e = 0; e < s.N; e++) {
      if (s.solutionByEnt[fromCat][e] !== wrong && e !== ansEnt) {
        clues.push(clueText({ t: 'neg', ent: ansEnt, cat: fromCat, val: s.solutionByEnt[fromCat][e] }, ctx));
        break;
      }
    }
    return {
      prompt: `가장 왼쪽 ${s.entityLabel}의 ${fromLabel}은(는)?`,
      answer: s.cats[fromCat].values[s.solutionByEnt[fromCat][ansEnt]].name,
      options: s.cats[fromCat].values.map((v) => v.name),
      clues,
    };
  }

  const toLabel = s.cats[toCat].label;
  const answerVal = s.solutionByEnt[toCat][fromEnt];

  // 정답을 좁히는 단서 2~3개(모두 해에 대해 참). 바로 묻지 않고 먼저 펼쳐 준다.
  const clues: string[] = [];
  // 1) 지목 대상을 제3의 특성으로 한 번 더 특정 → "범인은 이런 자다".
  for (let midCat = 0; midCat < s.K; midCat++) {
    if (midCat === fromCat || midCat === toCat) continue;
    const midVal = s.solutionByEnt[midCat][fromEnt];
    clues.push(clueText({ t: 'same', a: { cat: fromCat, val: fromVal }, b: { cat: midCat, val: midVal } }, ctx));
    break;
  }
  // 2) 오답 하나를 소거 → 선택지를 좁힌다.
  for (let v = 0; v < s.N; v++) {
    if (v !== answerVal) {
      clues.push(clueText({ t: 'neg', ent: fromEnt, cat: toCat, val: v }, ctx));
      break;
    }
  }

  const fromSubj = `${fromLabel}${hasJong(fromLabel) ? '이' : '가'}`;
  const toTopic = `${toLabel}${hasJong(toLabel) ? '은' : '는'}`;
  return {
    prompt: `${fromSubj} '${fromName}'인 ${s.entityLabel}의 ${toTopic}?`,
    answer: s.cats[toCat].values[answerVal].name,
    options: s.cats[toCat].values.map((v) => v.name),
    clues,
  };
}
