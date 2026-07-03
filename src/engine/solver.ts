// Solver: 제약 전파(constraint propagation) + 백트래킹으로 해의 개수를 센다.
//
// 도메인 표현: dom[cat][val] 은 비트마스크. 비트 e 가 켜져 있으면
//   "값 val 이 엔티티 e 에 배정될 수 있음". N ≤ 7 이므로 number 하나로 충분.
//
// 정확성 원칙:
//   - 전파(propagate)는 반드시 sound 해야 한다. 즉 실제 정답에 포함된 후보를
//     절대 지우면 안 된다(그래야 count 가 틀리지 않는다).
//   - 최종 완전배치는 satisfies 로 다시 검증한다. 따라서 전파가 불완전해도
//     (BETWEEN/ONEOF 등) count 는 정확하다. 전파는 속도를 위한 가지치기일 뿐.

import { Constraint, satisfiesAll, Solution } from './constraints';

type Dom = number[][]; // dom[cat][val] = bitmask

function popcount(x: number): number {
  let n = 0;
  while (x) {
    x &= x - 1;
    n++;
  }
  return n;
}

function lowBit(mask: number): number {
  return 31 - Math.clz32(mask & -mask);
}

function makeFull(N: number, K: number): Dom {
  const full = (1 << N) - 1;
  const d: Dom = [];
  for (let c = 0; c < K; c++) {
    d[c] = new Array(N).fill(full);
  }
  return d;
}

function cloneDom(d: Dom): Dom {
  return d.map((row) => row.slice());
}

function extract(d: Dom, N: number, K: number): Solution {
  const pos: Solution = [];
  for (let c = 0; c < K; c++) {
    pos[c] = new Array(N);
    for (let v = 0; v < N; v++) pos[c][v] = lowBit(d[c][v]);
  }
  return pos;
}

// dom[cat][val] 에서 ent 후보 제거. 실제로 켜져있던 비트가 꺼졌을 때만 true.
function remove(d: Dom, cat: number, val: number, ent: number): boolean {
  const before = d[cat][val];
  const after = before & ~(1 << ent);
  d[cat][val] = after;
  return after !== before;
}

// dom[cat][val] 을 mask 와의 교집합으로 축소. 변화가 있으면 true.
function keepOnly(d: Dom, cat: number, val: number, mask: number): boolean {
  const before = d[cat][val];
  const after = before & mask;
  d[cat][val] = after;
  return after !== before;
}

function anyBelow(mask: number, e: number): boolean {
  return (mask & ((1 << e) - 1)) !== 0;
}
function anyAbove(mask: number, e: number, N: number): boolean {
  const upper = ((1 << N) - 1) & ~((1 << (e + 1)) - 1);
  return (mask & upper) !== 0;
}

// 하나의 제약을 도메인에 반영(sound pruning). 변화가 있으면 true.
function applyConstraint(c: Constraint, d: Dom, N: number): boolean {
  const full = (1 << N) - 1;
  switch (c.t) {
    case 'pos':
      return keepOnly(d, c.cat, c.val, 1 << c.ent);
    case 'neg':
      return remove(d, c.cat, c.val, c.ent);
    case 'same': {
      const inter = d[c.a.cat][c.a.val] & d[c.b.cat][c.b.val];
      let ch = keepOnly(d, c.a.cat, c.a.val, inter);
      ch = keepOnly(d, c.b.cat, c.b.val, inter) || ch;
      return ch;
    }
    case 'diff': {
      let ch = false;
      const da = d[c.a.cat][c.a.val];
      const db = d[c.b.cat][c.b.val];
      if (popcount(da) === 1) ch = remove(d, c.b.cat, c.b.val, lowBit(da)) || ch;
      if (popcount(db) === 1) ch = remove(d, c.a.cat, c.a.val, lowBit(db)) || ch;
      return ch;
    }
    case 'left': {
      const da = d[c.a.cat][c.a.val];
      const db = d[c.b.cat][c.b.val];
      if (da === 0 || db === 0) return false;
      const maxB = 31 - Math.clz32(db); // 최상위 비트
      const minA = lowBit(da);
      // a 는 maxB 미만이어야 하고, b 는 minA 초과여야 한다.
      let ch = keepOnly(d, c.a.cat, c.a.val, (1 << maxB) - 1);
      ch = keepOnly(d, c.b.cat, c.b.val, full & ~((1 << (minA + 1)) - 1)) || ch;
      return ch;
    }
    case 'nbr': {
      const da = d[c.a.cat][c.a.val];
      const db = d[c.b.cat][c.b.val];
      const nbrOfB = ((db << 1) | (db >> 1)) & full;
      const nbrOfA = ((da << 1) | (da >> 1)) & full;
      let ch = keepOnly(d, c.a.cat, c.a.val, nbrOfB);
      ch = keepOnly(d, c.b.cat, c.b.val, nbrOfA) || ch;
      return ch;
    }
    case 'dist': {
      const da = d[c.a.cat][c.a.val];
      const db = d[c.b.cat][c.b.val];
      const okA = ((db << c.d) | (db >> c.d)) & full;
      const okB = ((da << c.d) | (da >> c.d)) & full;
      let ch = keepOnly(d, c.a.cat, c.a.val, okA);
      ch = keepOnly(d, c.b.cat, c.b.val, okB) || ch;
      return ch;
    }
    case 'between': {
      const dm = d[c.mid.cat][c.mid.val];
      const dx = d[c.x.cat][c.x.val];
      const dy = d[c.y.cat][c.y.val];
      let maskMid = 0;
      let maskX = 0;
      let maskY = 0;
      for (let e = 0; e < N; e++) {
        const bit = 1 << e;
        // mid = e 가 성립하려면 x,y 가 e 를 양쪽에서 감싸야 한다.
        if (dm & bit) {
          const ok =
            (anyBelow(dx, e) && anyAbove(dy, e, N)) ||
            (anyBelow(dy, e) && anyAbove(dx, e, N));
          if (ok) maskMid |= bit;
        }
        // x = e 가 endpoint 로 성립하려면 mid 가 e 와 (다른 반대쪽 y) 사이.
        if (dx & bit) {
          const ok =
            (anyBelow(dm, e) && anyBelowStrictY(dy, dm)) ||
            (anyAbove(dm, e, N) && anyAboveStrictY(dy, dm));
          if (ok) maskX |= bit;
        }
        if (dy & bit) {
          const ok =
            (anyBelow(dm, e) && anyBelowStrictY(dx, dm)) ||
            (anyAbove(dm, e, N) && anyAboveStrictY(dx, dm));
          if (ok) maskY |= bit;
        }
      }
      let ch = keepOnly(d, c.mid.cat, c.mid.val, maskMid);
      ch = keepOnly(d, c.x.cat, c.x.val, maskX) || ch;
      ch = keepOnly(d, c.y.cat, c.y.val, maskY) || ch;
      return ch;
    }
    case 'cmp': {
      // rank(a) < rank(b): a 엔티티의 ocat 순위 < b 엔티티의 ocat 순위.
      // A/B = a,b 를 가질 수 있는 엔티티 집합. 순위는 ocat 도메인에서 읽는다.
      // 전파는 sound 만 하면 된다(리프 satisfies 가 정확성 담당). 지지 없는 후보 제거 +
      // A,B 가 단일 엔티티로 확정됐을 때 순위 경계 pruning.
      if (d[c.a.cat][c.a.val] === 0 || d[c.b.cat][c.b.val] === 0) return false;
      const rmin = (e: number) => {
        for (let v = 0; v < N; v++) if (d[c.ocat][v] & (1 << e)) return v;
        return -1;
      };
      const rmax = (e: number) => {
        for (let v = N - 1; v >= 0; v--) if (d[c.ocat][v] & (1 << e)) return v;
        return -1;
      };
      let ch = false;
      // (1) A 가지치기: e 가 a 이려면 어떤 f∈B(≠e) 가 rmax(f) > rmin(e) 를 만족해야.
      const A = d[c.a.cat][c.a.val];
      const B = d[c.b.cat][c.b.val];
      let keepA = 0;
      for (let e = 0; e < N; e++) {
        if (!(A & (1 << e))) continue;
        const emin = rmin(e);
        if (emin < 0) continue; // ocat 순위가 없는 엔티티 → a 후보에서 탈락
        for (let f = 0; f < N; f++) {
          if (f !== e && B & (1 << f) && rmax(f) > emin) {
            keepA |= 1 << e;
            break;
          }
        }
      }
      ch = keepOnly(d, c.a.cat, c.a.val, keepA) || ch;
      // (2) B 가지치기: f 가 b 이려면 어떤 e∈A(≠f) 가 rmin(e) < rmax(f) 를 만족해야.
      const A2 = d[c.a.cat][c.a.val];
      let keepB = 0;
      for (let f = 0; f < N; f++) {
        if (!(B & (1 << f))) continue;
        const fmax = rmax(f);
        if (fmax < 0) continue;
        for (let e = 0; e < N; e++) {
          if (e !== f && A2 & (1 << e) && rmin(e) < fmax) {
            keepB |= 1 << f;
            break;
          }
        }
      }
      ch = keepOnly(d, c.b.cat, c.b.val, keepB) || ch;
      // (3) A,B 가 각각 단일 엔티티면 순위 경계를 ocat 도메인에 밀어 넣는다.
      const A3 = d[c.a.cat][c.a.val];
      const B3 = d[c.b.cat][c.b.val];
      if (popcount(A3) === 1 && popcount(B3) === 1) {
        const ea = lowBit(A3);
        const eb = lowBit(B3);
        if (ea === eb) {
          d[c.a.cat][c.a.val] = 0; // 같은 엔티티는 순위가 같아 모순
          return true;
        }
        const raMin = rmin(ea);
        const rbMax = rmax(eb);
        // rank(ea) < rank(eb) ≤ rbMax → ea 는 rbMax 이상 순위 불가.
        for (let v = rbMax; v < N; v++) ch = remove(d, c.ocat, v, ea) || ch;
        // rank(eb) > rank(ea) ≥ raMin → eb 는 raMin 이하 순위 불가.
        for (let v = 0; v <= raMin; v++) ch = remove(d, c.ocat, v, eb) || ch;
      }
      return ch;
    }
    case 'end':
      return keepOnly(d, c.cat, c.val, 1 << (c.side === 'first' ? 0 : N - 1));
    case 'ends': {
      const endsMask = 1 | (1 << (N - 1));
      let ch = keepOnly(d, c.catA, c.valA, endsMask);
      ch = keepOnly(d, c.catB, c.valB, endsMask) || ch;
      const da = d[c.catA][c.valA];
      const db = d[c.catB][c.valB];
      if (popcount(da) === 1) ch = remove(d, c.catB, c.valB, lowBit(da)) || ch;
      if (popcount(db) === 1) ch = remove(d, c.catA, c.valA, lowBit(db)) || ch;
      return ch;
    }
    case 'oneof': {
      let forcedTrue = 0;
      const possible: { cat: number; val: number; ent: number }[] = [];
      for (const o of c.options) {
        const dm = d[o.cat][o.val];
        const isTrue = dm === 1 << o.ent;
        const canBeTrue = (dm & (1 << o.ent)) !== 0;
        if (isTrue) forcedTrue++;
        else if (canBeTrue) possible.push(o);
      }
      let ch = false;
      if (forcedTrue > c.k || forcedTrue + possible.length < c.k) {
        // 모순: 어떤 도메인을 비워 신호.
        d[c.options[0].cat][c.options[0].val] = 0;
        return true;
      }
      if (forcedTrue === c.k) {
        for (const o of possible) ch = remove(d, o.cat, o.val, o.ent) || ch;
      } else if (forcedTrue + possible.length === c.k) {
        for (const o of possible) ch = keepOnly(d, o.cat, o.val, 1 << o.ent) || ch;
      }
      return ch;
    }
  }
}

// BETWEEN 보조: endpoint 쪽 가지치기는 느슨하게(sound) 처리한다.
// 반대편 endpoint 후보와 mid 후보가 모두 존재하면 support 로 인정.
// (정확한 필터링은 leaf 의 satisfies 검증이 담당하므로 여기선 over-prune 만 피한다.)
function anyBelowStrictY(dOther: number, dMid: number): boolean {
  return dOther !== 0 && dMid !== 0;
}
function anyAboveStrictY(dOther: number, dMid: number): boolean {
  return dOther !== 0 && dMid !== 0;
}

// 카테고리 내 all-different (naked/hidden single). 변화가 있으면 true.
function allDifferent(d: Dom, N: number, K: number): boolean {
  let ch = false;
  for (let c = 0; c < K; c++) {
    // naked single: 값 val 이 한 엔티티로 확정 → 같은 cat 다른 값에서 제거.
    for (let v = 0; v < N; v++) {
      if (popcount(d[c][v]) === 1) {
        const e = lowBit(d[c][v]);
        for (let v2 = 0; v2 < N; v2++) {
          if (v2 !== v) ch = remove(d, c, v2, e) || ch;
        }
      }
    }
    // hidden single: 엔티티 e 를 가질 수 있는 값이 하나뿐 → 그 값으로 확정.
    for (let e = 0; e < N; e++) {
      const bit = 1 << e;
      let only = -1;
      let cnt = 0;
      for (let v = 0; v < N; v++) {
        if (d[c][v] & bit) {
          cnt++;
          only = v;
        }
      }
      if (cnt === 1) ch = keepOnly(d, c, only, bit) || ch;
    }
  }
  return ch;
}

function hasContradiction(d: Dom, N: number, K: number): boolean {
  for (let c = 0; c < K; c++)
    for (let v = 0; v < N; v++) if (d[c][v] === 0) return true;
  return false;
}

// 변화가 없을 때까지 전파. 모순이면 false.
function propagate(d: Dom, cs: Constraint[], N: number, K: number): boolean {
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of cs) changed = applyConstraint(c, d, N) || changed;
    changed = allDifferent(d, N, K) || changed;
    if (hasContradiction(d, N, K)) return false;
  }
  return true;
}

export type SolveResult = { count: number; solution?: Solution };

// cap 개까지만 세면 충분(유일성 판정은 cap=2).
export function solve(
  constraints: Constraint[],
  N: number,
  K: number,
  cap = 2
): SolveResult {
  let first: Solution | null = null;

  function rec(d: Dom): number {
    if (!propagate(d, constraints, N, K)) return 0;
    // 도메인 크기 > 1 인 셀 중 가장 작은 것을 분기 대상으로.
    let bc = -1,
      bv = -1,
      best = 99;
    for (let c = 0; c < K; c++)
      for (let v = 0; v < N; v++) {
        const pc = popcount(d[c][v]);
        if (pc > 1 && pc < best) {
          best = pc;
          bc = c;
          bv = v;
        }
      }
    if (bc === -1) {
      // 모두 단일값 → 완전 배치. satisfies 로 최종 검증.
      const pos = extract(d, N, K);
      if (satisfiesAll(constraints, pos, N)) {
        if (!first) first = pos;
        return 1;
      }
      return 0;
    }
    let total = 0;
    const mask = d[bc][bv];
    for (let e = 0; e < N; e++) {
      if (mask & (1 << e)) {
        const d2 = cloneDom(d);
        d2[bc][bv] = 1 << e;
        total += rec(d2);
        if (total >= cap) return cap;
      }
    }
    return total;
  }

  const count = Math.min(rec(makeFull(N, K)), cap);
  return { count, solution: first ?? undefined };
}

// 현재 단서들로 '전파(추론)만으로 확정되는' 칸 격자. grid[cat][ent] = 확정값 | null.
// 아직 못 정하는 칸은 null. (막힘 감지·자동 단서 공개에 사용)
export function deduceGrid(constraints: Constraint[], N: number, K: number): (number | null)[][] {
  const d = makeFull(N, K);
  const grid: (number | null)[][] = [];
  for (let c = 0; c < K; c++) grid[c] = new Array(N).fill(null);
  if (!propagate(d, constraints, N, K)) return grid; // 모순(정상 생성에선 없음)
  for (let c = 0; c < K; c++)
    for (let e = 0; e < N; e++) {
      // 엔티티 e 가 가질 수 있는 값이 하나뿐이면 확정.
      let only = -1;
      let cnt = 0;
      for (let v = 0; v < N; v++)
        if (d[c][v] & (1 << e)) {
          cnt++;
          only = v;
        }
      if (cnt === 1) grid[c][e] = only;
    }
  return grid;
}

export type DeduceResult = { solved: boolean; solution?: Solution };

// 백트래킹(추측 분기) 없이 '제약 전파'만으로 판이 완전히 결정되는지 판정한다.
// 사람이 순수 논리(찍기 없이)로 풀 수 있는지의 보수적 모델 —
// 전파는 사람의 추론보다 약하거나 같으므로, solved===true 면 사람도 반드시 풀 수 있다.
// solved===true 는 유일해도 함의한다(전파는 sound → 도메인이 모두 단일값이면 배치가 유일).
export function deduce(constraints: Constraint[], N: number, K: number): DeduceResult {
  const d = makeFull(N, K);
  if (!propagate(d, constraints, N, K)) return { solved: false };
  for (let c = 0; c < K; c++)
    for (let v = 0; v < N; v++) if (popcount(d[c][v]) !== 1) return { solved: false };
  const pos = extract(d, N, K);
  if (!satisfiesAll(constraints, pos, N)) return { solved: false };
  return { solved: true, solution: pos };
}
