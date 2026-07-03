// Generator: 유일해가 보장되고, 단서 하나하나가 추론에 꼭 필요한 퍼즐을 만든다.
//
// 절차 (명세 4.2):
//   1. 무작위 정답 배치(라틴 방진) 생성.
//   2. 정답 하에서 참인 모든 후보 constraint 생성 + 모호성 필터.
//   3. 난이도 가중치 순서로 하나씩 추가하며 '전파(추론)만으로' 풀리면 멈춤(찍기 불필요 보장).
//   4. minimize: 빼도 여전히 전파로 풀리면 제거 → 남은 단서 전부가 추론에 필수.
//   5. 재확인. 실패 시 재시도, 그래도 안 되면 더 쉬운 파라미터로 폴백.

import { Constraint, satisfies, Solution } from './constraints';
import { deduce } from './solver';
import { isUnambiguous, clueKey } from './clueText';
import { RNG } from './rng';

// 타입별 생성/공개 난이도 가중치. 0 이면 그 타입은 사용하지 않음.
export type Weights = Partial<Record<Constraint['t'], number>>;

export type GenParams = {
  N: number;
  K: number;
  weights: Weights;
  rng: RNG;
  // ONEOF 후보를 몇 개나 시도할지(고급 난이도용).
  oneofTries?: number;
  // 순서형 카테고리 index 목록(값 index 가 순위). cmp 단서는 이 카테고리에서만 만든다.
  ordinalCats?: number[];
};

export type Puzzle = {
  N: number;
  K: number;
  solution: Solution; // pos[cat][val] = ent
  constraints: Constraint[]; // 공개 순서(reveal order)로 정렬됨
  meta: { attempts: number; candidateCount: number };
};

// 무작위 순열 생성: perm[val] = ent.
function randomPermutation(N: number, rng: RNG): number[] {
  const a = Array.from({ length: N }, (_, i) => i);
  return rng.shuffle(a);
}

function buildSolution(N: number, K: number, rng: RNG): Solution {
  const pos: Solution = [];
  for (let c = 0; c < K; c++) pos[c] = randomPermutation(N, rng);
  return pos;
}

// 정답 하에서 참인 모든 후보 constraint 를 생성한다.
function candidatesFor(pos: Solution, N: number, K: number, params: GenParams): Constraint[] {
  const out: Constraint[] = [];
  const w = params.weights;
  const has = (t: Constraint['t']) => (w[t] ?? 0) > 0;

  const ent = (cat: number, val: number) => pos[cat][val];
  // valueAt[cat][e] = val
  const valueAt: number[][] = [];
  for (let c = 0; c < K; c++) {
    valueAt[c] = new Array(N);
    for (let v = 0; v < N; v++) valueAt[c][pos[c][v]] = v;
  }

  // POS / NEG / END
  for (let c = 0; c < K; c++)
    for (let v = 0; v < N; v++) {
      const e = ent(c, v);
      if (has('pos')) out.push({ t: 'pos', cat: c, val: v, ent: e });
      if (has('neg'))
        for (let e2 = 0; e2 < N; e2++)
          if (e2 !== e) out.push({ t: 'neg', cat: c, val: v, ent: e2 });
      if (has('end') && e === 0) out.push({ t: 'end', cat: c, val: v, side: 'first' });
      if (has('end') && e === N - 1) out.push({ t: 'end', cat: c, val: v, side: 'last' });
    }

  // 서로 다른 카테고리 쌍에 대한 관계형 후보.
  for (let ca = 0; ca < K; ca++)
    for (let va = 0; va < N; va++) {
      const ea = ent(ca, va);
      for (let cb = 0; cb < K; cb++)
        for (let vb = 0; vb < N; vb++) {
          if (ca === cb) continue; // 같은 카테고리 값끼리는 항상 서로 다른 엔티티 → 무의미
          const eb = ent(cb, vb);
          const a = { cat: ca, val: va };
          const b = { cat: cb, val: vb };
          if (ea === eb) {
            if (has('same')) out.push({ t: 'same', a, b });
          } else {
            if (has('diff')) out.push({ t: 'diff', a, b });
          }
          const dist = Math.abs(ea - eb);
          if (ea < eb && has('left')) out.push({ t: 'left', a, b });
          if (dist === 1 && has('nbr') && ca < cb) out.push({ t: 'nbr', a, b });
          if (dist >= 2 && has('dist') && ca < cb)
            out.push({ t: 'dist', a, b, d: dist });
          if (has('ends') && ((ea === 0 && eb === N - 1) || (ea === N - 1 && eb === 0)) && ca < cb)
            out.push({ t: 'ends', catA: ca, valA: va, catB: cb, valB: vb });
        }
    }

  // BETWEEN: mid 가 x,y 사이인 삼중.
  if (has('between')) {
    for (let cm = 0; cm < K; cm++)
      for (let vm = 0; vm < N; vm++) {
        const em = ent(cm, vm);
        if (em === 0 || em === N - 1) continue; // 끝값은 사이에 못 옴
        // 왼쪽 끝값 하나, 오른쪽 끝값 하나를 x,y 로.
        const xVal = valueAt[cm][0]; // 같은 카테고리 양 끝 사용(항상 명확)
        const yVal = valueAt[cm][N - 1];
        out.push({
          t: 'between',
          mid: { cat: cm, val: vm },
          x: { cat: cm, val: xVal },
          y: { cat: cm, val: yVal },
        });
      }
  }

  // CMP: 순서형 카테고리 순위 비교. 서로 다른 두 엔티티를 다른 속성으로 지목해
  // "'A'는 'B'보다 (ocat) 순위가 낮다"를 만든다. 각 무순서 쌍당 낮은 쪽을 a 로 한 번만.
  if (has('cmp') && (params.ordinalCats?.length ?? 0) > 0) {
    for (const o of params.ordinalCats!) {
      for (let ca = 0; ca < K; ca++) {
        if (ca === o) continue;
        for (let va = 0; va < N; va++) {
          for (let cb = ca; cb < K; cb++) {
            if (cb === o) continue;
            for (let vb = cb === ca ? va + 1 : 0; vb < N; vb++) {
              const ea = ent(ca, va);
              const eb = ent(cb, vb);
              if (ea === eb) continue; // 같은 엔티티 → 순위 비교 무의미
              const ra = valueAt[o][ea];
              const rb = valueAt[o][eb];
              const lo = ra < rb ? { cat: ca, val: va } : { cat: cb, val: vb };
              const hi = ra < rb ? { cat: cb, val: vb } : { cat: ca, val: va };
              out.push({ t: 'cmp', ocat: o, a: lo, b: hi });
            }
          }
        }
      }
    }
  }

  // ONEOF: 고급. POS-literal 몇 개를 섞어 정확히 k 개 참인 후보.
  if (has('oneof')) {
    const tries = params.oneofTries ?? 6;
    const cells: { cat: number; val: number }[] = [];
    for (let c = 0; c < K; c++) for (let v = 0; v < N; v++) cells.push({ cat: c, val: v });
    for (let t = 0; t < tries; t++) {
      const shuffled = params.rng.shuffle(cells.slice());
      const m = 3;
      const opts = shuffled.slice(0, m).map((cell) => {
        // 절반쯤은 참(정답 ent), 절반쯤은 거짓(다른 ent)이 되도록.
        const trueEnt = ent(cell.cat, cell.val);
        const makeTrue = params.rng.next() < 0.5;
        let e = trueEnt;
        if (!makeTrue) {
          e = (trueEnt + 1 + params.rng.int(N - 1)) % N;
        }
        return { cat: cell.cat, val: cell.val, ent: e };
      });
      let k = 0;
      for (const o of opts) if (ent(o.cat, o.val) === o.ent) k++;
      if (k >= 1 && k <= m - 1) out.push({ t: 'oneof', options: opts, k });
    }
  }

  return out;
}

// 공개 순서: 직접·쉬운 단서 먼저, 고급 단서 나중.
const REVEAL_RANK: Record<Constraint['t'], number> = {
  pos: 0,
  end: 1,
  same: 2,
  diff: 3,
  left: 4,
  nbr: 4,
  ends: 5,
  dist: 6,
  cmp: 6,
  between: 7,
  neg: 3,
  oneof: 9,
};

function generateOnce(params: GenParams): Puzzle | null {
  const { N, K, rng } = params;
  const pos = buildSolution(N, K, rng);

  // 후보 생성 → 모호성 필터 → 중복 문장 제거.
  let cands = candidatesFor(pos, N, K, params).filter((c) => isUnambiguous(c, N));
  // 정답 하에서 참인지 방어적 확인(생성 규칙상 항상 참이어야 함).
  cands = cands.filter((c) => satisfies(c, pos, N));

  const seen = new Set<string>();
  cands = cands.filter((c) => {
    const key = clueKey(c);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const candidateCount = cands.length;

  // 가중치 기반 무작위 정렬(Efraimidis–Spirakis). 가중치가 높은 타입일수록
  // '확률적으로' 앞에 오되 결정적으로 앞을 독점하지 않게 하여, 직접단서(POS)만으로
  // 유일해가 되는 걸 막고 관계형 단서가 섞이도록 한다.
  const weightOf = (c: Constraint) => params.weights[c.t] ?? 0;
  cands = cands
    .map((c) => ({ c, key: Math.pow(rng.next(), 1 / weightOf(c)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.c);

  // '전파(추론)만으로' 풀릴 때까지 하나씩 추가. 찍기 없이 사람이 풀 수 있는 판을 보장.
  // (전체 후보엔 항상 모든 POS 단서가 있으므로 이 루프는 반드시 성립한다.)
  const chosen: Constraint[] = [];
  for (const c of cands) {
    chosen.push(c);
    if (deduce(chosen, N, K).solved) break;
  }
  if (!deduce(chosen, N, K).solved) return null;

  // minimize: 빼도 여전히 전파로 풀리면 제거 → 남은 단서 전부가 추론에 필수.
  let minimized = chosen.slice();
  let removedSomething = true;
  while (removedSomething) {
    removedSomething = false;
    for (let i = 0; i < minimized.length; i++) {
      const without = minimized.slice(0, i).concat(minimized.slice(i + 1));
      if (deduce(without, N, K).solved) {
        minimized = without;
        removedSomething = true;
        break;
      }
    }
  }

  if (!deduce(minimized, N, K).solved) return null;

  // 공개 순서로 정렬.
  minimized.sort((a, b) => REVEAL_RANK[a.t] - REVEAL_RANK[b.t]);

  return {
    N,
    K,
    solution: pos,
    constraints: minimized,
    meta: { attempts: 1, candidateCount },
  };
}

// 재시도 포함. maxAttempts 회 실패하면 null.
export function generate(params: GenParams, maxAttempts = 8): Puzzle | null {
  for (let i = 0; i < maxAttempts; i++) {
    const p = generateOnce(params);
    if (p) {
      p.meta.attempts = i + 1;
      return p;
    }
  }
  return null;
}
