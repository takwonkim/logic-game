// Generator: 유일해가 보장되고, 단서 하나하나가 추론에 꼭 필요한 퍼즐을 만든다.
//
// 절차:
//   1. 무작위 정답 배치 생성 — unique 카테고리는 순열, 중복 카테고리는 pool 위의 임의 함수(중복·디코이 허용).
//   2. 정답 하에서 참인 모든 후보 constraint 생성 + 앵커 규칙 + 모호성 필터.
//   3. 난이도 가중치 순서로 하나씩 추가하며 '전파(추론)만으로' 풀리면 멈춤(찍기 불필요 보장).
//   4. minimize: 빼도 여전히 전파로 풀리면 제거 → 남은 단서 전부가 추론에 필수.
//   5. 재확인. 실패 시 재시도.
//
// 앵커 규칙(constraints.ts 헤더 참조):
//   - 위치형(left/nbr/dist/between/end/ends/cmp/diff)의 값 참조는 unique 카테고리만.
//   - same 은 a = unique 앵커, b = 임의 카테고리("A의 X는 Y다") → 중복 카테고리를 결합.
//   - 중복 카테고리는 pos/neg/count/(same 의 b) 로만 다룬다.

import { Constraint, satisfies, Solution, Shape, Ref, entOf, countVal, Group } from './constraints';
import { deduce } from './solver';
import { isUnambiguous, clueKey } from './clueText';
import { RNG } from './rng';

// 타입별 생성/공개 난이도 가중치. 0 이면 그 타입은 사용하지 않음.
export type Weights = Partial<Record<Constraint['t'], number>>;

export type GenParams = {
  shape: Shape;
  weights: Weights;
  rng: RNG;
  // ONEOF 후보를 몇 개나 시도할지(고급 난이도용).
  oneofTries?: number;
  // 순서형 카테고리 index 목록(값 index 가 순위). cmp 단서는 이 카테고리에서만 만든다.
  // 순서가 유일해야 하므로 반드시 unique 카테고리여야 한다.
  ordinalCats?: number[];
};

export type Puzzle = {
  shape: Shape;
  solution: Solution; // sol[cat][ent] = val
  constraints: Constraint[]; // 공개 순서(reveal order)로 정렬됨
  groups: Group[]; // 같은 값 그룹(항상 노출되는 힌트). 단서 최소화의 기반.
  meta: { attempts: number; candidateCount: number };
};

// 정답에서 '같은 값' 그룹(크기 ≥2) 추출. 중복(non-unique) 카테고리에만 존재한다.
function groupsOf(sol: Solution, shape: Shape): Group[] {
  const out: Group[] = [];
  for (let c = 0; c < shape.K; c++) {
    if (shape.unique[c]) continue;
    const byVal = new Map<number, number[]>();
    for (let e = 0; e < shape.N; e++) {
      const v = sol[c][e];
      const arr = byVal.get(v);
      if (arr) arr.push(e);
      else byVal.set(v, [e]);
    }
    for (const ents of byVal.values()) if (ents.length >= 2) out.push({ cat: c, ents });
  }
  return out;
}

// 정답 생성: unique 카테고리 = 순열, 중복 카테고리 = pool 위 전사(surjective) 함수.
// 전사 보장 → 픽커에 뜬 값이 전부 최소 1번 쓰인다("남는 값" 없음). pool ≤ N 전제(디코이 없음).
function buildSolution(shape: Shape, rng: RNG): Solution {
  const sol: Solution = [];
  for (let c = 0; c < shape.K; c++) {
    const p = shape.pool[c];
    if (shape.unique[c]) {
      // 유니크(all-different): pool=N 순열.
      sol[c] = rng.shuffle(Array.from({ length: p }, (_, i) => i)).slice(0, shape.N);
    } else {
      // 중복 축: 각 값을 최소 1번 깔고(전사) 남은 칸은 무작위로 채운 뒤 섞는다.
      const arr = Array.from({ length: p }, (_, v) => v);
      for (let e = p; e < shape.N; e++) arr.push(rng.int(p));
      sol[c] = rng.shuffle(arr);
    }
  }
  return sol;
}

// 정답 하에서 참인 모든 후보 constraint 를 생성한다(앵커 규칙 준수).
function candidatesFor(sol: Solution, shape: Shape, params: GenParams): Constraint[] {
  const out: Constraint[] = [];
  const { N, K } = shape;
  const uniq = shape.unique;
  const w = params.weights;
  const has = (t: Constraint['t']) => (w[t] ?? 0) > 0;

  // POS: 모든 셀. NEG: 모든 셀의 나머지 값들.
  for (let c = 0; c < K; c++)
    for (let e = 0; e < N; e++) {
      const v = sol[c][e];
      if (has('pos')) out.push({ t: 'pos', cat: c, val: v, ent: e });
      if (has('neg'))
        for (let u = 0; u < shape.pool[c]; u++)
          if (u !== v) out.push({ t: 'neg', cat: c, val: u, ent: e });
    }

  // END: unique 카테고리 양 끝값.
  if (has('end'))
    for (let c = 0; c < K; c++) {
      if (!uniq[c]) continue;
      out.push({ t: 'end', cat: c, val: sol[c][0], side: 'first' });
      out.push({ t: 'end', cat: c, val: sol[c][N - 1], side: 'last' });
    }

  // COUNT: 중복 카테고리에서 실제로 쓰인 각 값의 개수(디코이 k=0 은 생략).
  if (has('count'))
    for (let c = 0; c < K; c++) {
      if (uniq[c]) continue;
      const seen = new Set<number>();
      for (let e = 0; e < N; e++) {
        const v = sol[c][e];
        if (seen.has(v)) continue;
        seen.add(v);
        out.push({ t: 'count', cat: c, val: v, k: countVal(sol, c, v) });
      }
    }

  // SAME: a = unique 앵커, b = 임의 카테고리(자기 자신 제외). "A의 [cat b]는 [값]".
  if (has('same'))
    for (let ca = 0; ca < K; ca++) {
      if (!uniq[ca]) continue;
      for (let ea = 0; ea < N; ea++) {
        const a: Ref = { cat: ca, val: sol[ca][ea] };
        for (let cb = 0; cb < K; cb++) {
          if (cb === ca) continue;
          out.push({ t: 'same', a, b: { cat: cb, val: sol[cb][ea] } });
        }
      }
    }

  // 위치형(left/nbr/dist/ends/diff): unique 카테고리 값들 사이에서만.
  const uref: Ref[] = [];
  for (let c = 0; c < K; c++) if (uniq[c]) for (let v = 0; v < N; v++) uref.push({ cat: c, val: v });
  for (let i = 0; i < uref.length; i++) {
    const a = uref[i];
    const ea = entOf(sol, a);
    for (let j = 0; j < uref.length; j++) {
      if (i === j) continue;
      const b = uref[j];
      const eb = entOf(sol, b);
      // LEFT: 비대칭 → 방향이 맞는 순서쌍에서 한 번.
      if (has('left') && ea < eb) out.push({ t: 'left', a, b });
      if (i < j) {
        // 대칭 관계 → 무순 쌍당 한 번(i<j).
        const dist = Math.abs(ea - eb);
        if (has('nbr') && dist === 1) out.push({ t: 'nbr', a, b });
        if (has('dist') && dist >= 2) out.push({ t: 'dist', a, b, d: dist });
        if (has('ends') && ((ea === 0 && eb === N - 1) || (ea === N - 1 && eb === 0)))
          out.push({ t: 'ends', catA: a.cat, valA: a.val, catB: b.cat, valB: b.val });
        // DIFF: 서로 다른 카테고리이고 서로 다른 엔티티일 때만(같은 엔티티면 same).
        if (has('diff') && a.cat !== b.cat && ea !== eb) out.push({ t: 'diff', a, b });
      }
    }
  }

  // BETWEEN: 한 unique 카테고리 안에서 양 끝값을 x,y 로, 가운데 값들을 mid 로.
  if (has('between'))
    for (let c = 0; c < K; c++) {
      if (!uniq[c]) continue;
      const x: Ref = { cat: c, val: sol[c][0] };
      const y: Ref = { cat: c, val: sol[c][N - 1] };
      for (let em = 1; em < N - 1; em++) out.push({ t: 'between', mid: { cat: c, val: sol[c][em] }, x, y });
    }

  // CMP: 순서형 unique 카테고리 ocat 의 순위(값 index) 비교. a,b 는 ocat 이 아닌 unique 값.
  if (has('cmp') && (params.ordinalCats?.length ?? 0) > 0)
    for (const o of params.ordinalCats!) {
      if (!uniq[o]) continue;
      for (let i = 0; i < uref.length; i++)
        for (let j = i + 1; j < uref.length; j++) {
          const a = uref[i];
          const b = uref[j];
          if (a.cat === o || b.cat === o) continue;
          const ea = entOf(sol, a);
          const eb = entOf(sol, b);
          if (ea === eb) continue; // 같은 엔티티 → 순위 비교 무의미
          const ra = sol[o][ea];
          const rb = sol[o][eb];
          if (ra === rb) continue; // 동순위(불가하지만 방어)
          const lo = ra < rb ? a : b;
          const hi = ra < rb ? b : a;
          out.push({ t: 'cmp', ocat: o, a: lo, b: hi });
        }
    }

  // ONEOF: 고급. 임의 셀 몇 개를 골라 참/거짓을 섞어 정확히 k 개 참인 후보.
  if (has('oneof')) {
    const tries = params.oneofTries ?? 6;
    const cells: { cat: number; ent: number }[] = [];
    for (let c = 0; c < K; c++) for (let e = 0; e < N; e++) cells.push({ cat: c, ent: e });
    for (let t = 0; t < tries; t++) {
      const shuffled = params.rng.shuffle(cells.slice());
      const m = 3;
      const opts = shuffled.slice(0, m).map((cell) => {
        const trueVal = sol[cell.cat][cell.ent];
        const makeTrue = params.rng.next() < 0.5;
        let v = trueVal;
        if (!makeTrue && shape.pool[cell.cat] > 1)
          v = (trueVal + 1 + params.rng.int(shape.pool[cell.cat] - 1)) % shape.pool[cell.cat];
        return { cat: cell.cat, val: v, ent: cell.ent };
      });
      let k = 0;
      for (const o of opts) if (sol[o.cat][o.ent] === o.val) k++;
      if (k >= 1 && k <= m - 1) out.push({ t: 'oneof', options: opts, k });
    }
  }

  return out;
}

// 공개 순서: 직접·쉬운 단서 먼저, 고급 단서 나중.
const REVEAL_RANK: Record<Constraint['t'], number> = {
  pos: 0,
  end: 1,
  count: 2,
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
  const { shape, rng } = params;
  const sol = buildSolution(shape, rng);

  // 같은 값 그룹은 '주어진 힌트'(테두리 색으로 항상 노출)라 solver 에 항상 넣는다.
  // 그 위에서 단서를 최소화 → 그룹이 함의하는 단서(count 등)가 자동으로 빠져 난이도 유지.
  const groups = groupsOf(sol, shape);

  // 후보 생성 → 모호성 필터 → 정답 하 참 확인 → 중복 문장 제거.
  let cands = candidatesFor(sol, shape, params).filter((c) => isUnambiguous(c, shape.N));
  cands = cands.filter((c) => satisfies(c, sol, shape.N));

  const seen = new Set<string>();
  cands = cands.filter((c) => {
    const key = clueKey(c);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const candidateCount = cands.length;

  // 가중치 기반 무작위 정렬(Efraimidis–Spirakis).
  const weightOf = (c: Constraint) => params.weights[c.t] ?? 0;
  cands = cands
    .map((c) => ({ c, key: Math.pow(rng.next(), 1 / weightOf(c)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.c);

  // '전파(추론)만으로' 풀릴 때까지 하나씩 추가.
  // (전체 후보엔 항상 모든 POS 단서가 있으므로 이 루프는 반드시 성립한다.)
  const chosen: Constraint[] = [];
  for (const c of cands) {
    chosen.push(c);
    if (deduce(chosen, shape, groups).solved) break;
  }
  if (!deduce(chosen, shape, groups).solved) return null;

  // minimize: 빼도 여전히 (그룹 + 나머지 단서로) 전파로 풀리면 제거 → 남은 단서 전부 필수.
  let minimized = chosen.slice();
  let removedSomething = true;
  while (removedSomething) {
    removedSomething = false;
    for (let i = 0; i < minimized.length; i++) {
      const without = minimized.slice(0, i).concat(minimized.slice(i + 1));
      if (deduce(without, shape, groups).solved) {
        minimized = without;
        removedSomething = true;
        break;
      }
    }
  }

  if (!deduce(minimized, shape, groups).solved) return null;

  // 공개 순서로 정렬.
  minimized.sort((a, b) => REVEAL_RANK[a.t] - REVEAL_RANK[b.t]);

  return {
    shape,
    solution: sol,
    constraints: minimized,
    groups,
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
