// Solver: 제약 전파(constraint propagation) + 백트래킹으로 해의 개수를 센다.
//
// 도메인 표현(재설계): dm[cat][ent] 은 비트마스크. 비트 v 가 켜져 있으면
//   "엔티티 ent 의 카테고리 cat 값으로 v 가 가능". pool[cat] ≤ 7 이므로 number 하나로 충분.
//   (엔티티마다 값 하나 = 각 dm[cat][ent] 가 결국 단일 비트로 좁혀짐)
//
// 정확성 원칙:
//   - 전파(propagate)는 반드시 sound. 실제 정답에 포함된 후보는 절대 지우지 않는다.
//   - 최종 완전배치는 satisfies 로 재검증한다. 전파가 불완전(느슨)해도 count 는 정확.
//   - 위치형(left/nbr/… 등 값 참조)은 unique 카테고리만 참조 → "값 v 를 가질 수 있는
//     엔티티 마스크"를 dm 에서 파생해 옛 방식대로 전파한 뒤 dm 에 반영(reflect)한다.

import { Constraint, satisfiesAll, Solution, Shape, Group, satisfiesGroups } from './constraints';

type Dm = number[][]; // dm[cat][ent] = valmask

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
function highBit(mask: number): number {
  return 31 - Math.clz32(mask);
}

function makeFull(shape: Shape): Dm {
  const dm: Dm = [];
  for (let c = 0; c < shape.K; c++) {
    dm[c] = new Array(shape.N).fill((1 << shape.pool[c]) - 1);
  }
  return dm;
}
function cloneDm(d: Dm): Dm {
  return d.map((row) => row.slice());
}

function extract(dm: Dm, shape: Shape): Solution {
  const sol: Solution = [];
  for (let c = 0; c < shape.K; c++) {
    sol[c] = new Array(shape.N);
    for (let e = 0; e < shape.N; e++) sol[c][e] = lowBit(dm[c][e]);
  }
  return sol;
}

// 값 val 을 가질 수 있는 엔티티 마스크.
function entMask(dm: Dm, cat: number, val: number, N: number): number {
  let m = 0;
  for (let e = 0; e < N; e++) if ((dm[cat][e] >> val) & 1) m |= 1 << e;
  return m;
}
// keep 에 없는 엔티티에서 val 후보 제거. 변화가 있으면 true.
function reflectVal(dm: Dm, cat: number, val: number, keep: number, N: number): boolean {
  let ch = false;
  for (let e = 0; e < N; e++) {
    if (((keep >> e) & 1) === 0 && (dm[cat][e] >> val) & 1) {
      dm[cat][e] &= ~(1 << val);
      ch = true;
    }
  }
  return ch;
}
// dm[cat][ent] 를 mask 와 교집합으로 축소. 변화가 있으면 true.
function keepOnlyEnt(dm: Dm, cat: number, ent: number, mask: number): boolean {
  const before = dm[cat][ent];
  const after = before & mask;
  dm[cat][ent] = after;
  return after !== before;
}
function removeVal(dm: Dm, cat: number, ent: number, val: number): boolean {
  const before = dm[cat][ent];
  dm[cat][ent] = before & ~(1 << val);
  return dm[cat][ent] !== before;
}

// 하나의 제약을 도메인에 반영(sound pruning). 변화가 있으면 true.
function applyConstraint(c: Constraint, dm: Dm, shape: Shape): boolean {
  const N = shape.N;
  const full = (1 << N) - 1;
  switch (c.t) {
    case 'pos':
      return keepOnlyEnt(dm, c.cat, c.ent, 1 << c.val);
    case 'neg':
      return removeVal(dm, c.cat, c.ent, c.val);
    case 'count': {
      let forced = 0;
      let possibleMask = 0;
      let possible = 0;
      for (let e = 0; e < N; e++) {
        const dv = dm[c.cat][e];
        if ((dv >> c.val) & 1) {
          possibleMask |= 1 << e;
          possible++;
          if (dv === 1 << c.val) forced++;
        }
      }
      if (forced > c.k || possible < c.k) {
        dm[c.cat][0] = 0; // 모순 신호
        return true;
      }
      let ch = false;
      if (forced === c.k) {
        for (let e = 0; e < N; e++)
          if ((possibleMask >> e) & 1 && dm[c.cat][e] !== 1 << c.val) ch = removeVal(dm, c.cat, e, c.val) || ch;
      } else if (possible === c.k) {
        for (let e = 0; e < N; e++) if ((possibleMask >> e) & 1) ch = keepOnlyEnt(dm, c.cat, e, 1 << c.val) || ch;
      }
      return ch;
    }
    case 'same': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      let canB = 0;
      for (let e = 0; e < N; e++) if ((dm[c.b.cat][e] >> c.b.val) & 1) canB |= 1 << e;
      const keepA = ea & canB;
      let ch = reflectVal(dm, c.a.cat, c.a.val, keepA, N);
      if (popcount(keepA) === 1) ch = keepOnlyEnt(dm, c.b.cat, lowBit(keepA), 1 << c.b.val) || ch;
      return ch;
    }
    case 'diff': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      const eb = entMask(dm, c.b.cat, c.b.val, N);
      let ch = false;
      if (popcount(ea) === 1) ch = reflectVal(dm, c.b.cat, c.b.val, eb & ~ea, N) || ch;
      if (popcount(eb) === 1) ch = reflectVal(dm, c.a.cat, c.a.val, ea & ~eb, N) || ch;
      return ch;
    }
    case 'left': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      const eb = entMask(dm, c.b.cat, c.b.val, N);
      if (ea === 0 || eb === 0) return false;
      const maxB = highBit(eb);
      const minA = lowBit(ea);
      let ch = reflectVal(dm, c.a.cat, c.a.val, ea & ((1 << maxB) - 1), N); // a < maxB
      ch = reflectVal(dm, c.b.cat, c.b.val, eb & (full & ~((1 << (minA + 1)) - 1)), N) || ch; // b > minA
      return ch;
    }
    case 'nbr': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      const eb = entMask(dm, c.b.cat, c.b.val, N);
      const nbrOfB = ((eb << 1) | (eb >> 1)) & full;
      const nbrOfA = ((ea << 1) | (ea >> 1)) & full;
      let ch = reflectVal(dm, c.a.cat, c.a.val, ea & nbrOfB, N);
      ch = reflectVal(dm, c.b.cat, c.b.val, eb & nbrOfA, N) || ch;
      return ch;
    }
    case 'dist': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      const eb = entMask(dm, c.b.cat, c.b.val, N);
      const okA = ((eb << c.d) | (eb >> c.d)) & full;
      const okB = ((ea << c.d) | (ea >> c.d)) & full;
      let ch = reflectVal(dm, c.a.cat, c.a.val, ea & okA, N);
      ch = reflectVal(dm, c.b.cat, c.b.val, eb & okB, N) || ch;
      return ch;
    }
    case 'between': {
      // mid 만 정밀하게 가지치기(sound). x,y 는 손대지 않음(leaf satisfies 가 정확성 담당).
      const emid = entMask(dm, c.mid.cat, c.mid.val, N);
      const ex = entMask(dm, c.x.cat, c.x.val, N);
      const ey = entMask(dm, c.y.cat, c.y.val, N);
      const anyBelow = (mask: number, e: number) => (mask & ((1 << e) - 1)) !== 0;
      const anyAbove = (mask: number, e: number) => (mask & (full & ~((1 << (e + 1)) - 1))) !== 0;
      let maskMid = 0;
      for (let e = 0; e < N; e++) {
        if (!((emid >> e) & 1)) continue;
        if ((anyBelow(ex, e) && anyAbove(ey, e)) || (anyBelow(ey, e) && anyAbove(ex, e))) maskMid |= 1 << e;
      }
      return reflectVal(dm, c.mid.cat, c.mid.val, maskMid, N);
    }
    case 'cmp': {
      const ea = entMask(dm, c.a.cat, c.a.val, N);
      const eb = entMask(dm, c.b.cat, c.b.val, N);
      if (ea === 0 || eb === 0) return false;
      const rmin = (e: number) => (dm[c.ocat][e] === 0 ? -1 : lowBit(dm[c.ocat][e]));
      const rmax = (e: number) => (dm[c.ocat][e] === 0 ? -1 : highBit(dm[c.ocat][e]));
      let keepA = 0;
      for (let e = 0; e < N; e++) {
        if (!((ea >> e) & 1)) continue;
        const emin = rmin(e);
        if (emin < 0) continue;
        for (let f = 0; f < N; f++)
          if (f !== e && (eb >> f) & 1 && rmax(f) > emin) {
            keepA |= 1 << e;
            break;
          }
      }
      let ch = reflectVal(dm, c.a.cat, c.a.val, keepA, N);
      const ea2 = entMask(dm, c.a.cat, c.a.val, N);
      let keepB = 0;
      for (let f = 0; f < N; f++) {
        if (!((eb >> f) & 1)) continue;
        const fmax = rmax(f);
        if (fmax < 0) continue;
        for (let e = 0; e < N; e++)
          if (e !== f && (ea2 >> e) & 1 && rmin(e) < fmax) {
            keepB |= 1 << f;
            break;
          }
      }
      ch = reflectVal(dm, c.b.cat, c.b.val, keepB, N) || ch;
      const ea3 = entMask(dm, c.a.cat, c.a.val, N);
      const eb3 = entMask(dm, c.b.cat, c.b.val, N);
      if (popcount(ea3) === 1 && popcount(eb3) === 1) {
        const pa = lowBit(ea3);
        const pb = lowBit(eb3);
        if (pa === pb) {
          dm[c.a.cat][pa] = 0;
          return true;
        }
        const raMin = rmin(pa);
        const rbMax = rmax(pb);
        for (let v = rbMax; v < shape.pool[c.ocat]; v++) if ((dm[c.ocat][pa] >> v) & 1) ch = removeVal(dm, c.ocat, pa, v) || ch;
        for (let v = 0; v <= raMin; v++) if ((dm[c.ocat][pb] >> v) & 1) ch = removeVal(dm, c.ocat, pb, v) || ch;
      }
      return ch;
    }
    case 'end':
      return reflectVal(dm, c.cat, c.val, c.side === 'first' ? 1 : 1 << (N - 1), N);
    case 'ends': {
      const endsMask = 1 | (1 << (N - 1));
      let ch = reflectVal(dm, c.catA, c.valA, endsMask, N);
      ch = reflectVal(dm, c.catB, c.valB, endsMask, N) || ch;
      const ea = entMask(dm, c.catA, c.valA, N);
      const eb = entMask(dm, c.catB, c.valB, N);
      if (popcount(ea) === 1) ch = reflectVal(dm, c.catB, c.valB, eb & ~ea, N) || ch;
      if (popcount(eb) === 1) ch = reflectVal(dm, c.catA, c.valA, ea & ~eb, N) || ch;
      return ch;
    }
    case 'oneof': {
      let forcedTrue = 0;
      const possible: { cat: number; val: number; ent: number }[] = [];
      for (const o of c.options) {
        const dv = dm[o.cat][o.ent];
        if (dv === 1 << o.val) forcedTrue++;
        else if ((dv >> o.val) & 1) possible.push(o);
      }
      if (forcedTrue > c.k || forcedTrue + possible.length < c.k) {
        dm[c.options[0].cat][c.options[0].ent] = 0;
        return true;
      }
      let ch = false;
      if (forcedTrue === c.k) {
        for (const o of possible) ch = removeVal(dm, o.cat, o.ent, o.val) || ch;
      } else if (forcedTrue + possible.length === c.k) {
        for (const o of possible) ch = keepOnlyEnt(dm, o.cat, o.ent, 1 << o.val) || ch;
      }
      return ch;
    }
  }
}

// unique 카테고리의 all-different(각 값 ≤ 1회, pool=N 이므로 정확히 1회).
function allDifferentUnique(dm: Dm, shape: Shape): boolean {
  let ch = false;
  const N = shape.N;
  for (let c = 0; c < shape.K; c++) {
    if (!shape.unique[c]) continue;
    // naked single: 엔티티가 값 v 로 확정 → 같은 cat 다른 엔티티에서 v 제거.
    for (let e = 0; e < N; e++) {
      if (popcount(dm[c][e]) === 1) {
        const v = lowBit(dm[c][e]);
        for (let e2 = 0; e2 < N; e2++) if (e2 !== e && (dm[c][e2] >> v) & 1) ch = removeVal(dm, c, e2, v) || ch;
      }
    }
    // hidden single: 값 v 를 가질 수 있는 엔티티가 하나뿐 → 그 엔티티를 v 로 확정.
    for (let v = 0; v < shape.pool[c]; v++) {
      let only = -1;
      let cnt = 0;
      for (let e = 0; e < N; e++)
        if ((dm[c][e] >> v) & 1) {
          cnt++;
          only = e;
        }
      if (cnt === 1) ch = keepOnlyEnt(dm, c, only, 1 << v) || ch;
    }
  }
  return ch;
}

function hasContradiction(dm: Dm, shape: Shape): boolean {
  for (let c = 0; c < shape.K; c++) for (let e = 0; e < shape.N; e++) if (dm[c][e] === 0) return true;
  return false;
}

// 같은 값 그룹: 그룹 내 엔티티들의 도메인을 교집합으로 통일(sound). 하나가 좁혀지면
// 그룹 전체가 함께 좁혀지고, 확정되면 함께 확정된다.
function applyGroups(dm: Dm, groups: Group[]): boolean {
  let ch = false;
  for (const g of groups) {
    let common = ~0;
    for (const e of g.ents) common &= dm[g.cat][e];
    for (const e of g.ents)
      if (dm[g.cat][e] !== common) {
        dm[g.cat][e] = common;
        ch = true;
      }
  }
  return ch;
}

function propagate(dm: Dm, cs: Constraint[], shape: Shape, groups: Group[] = []): boolean {
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of cs) changed = applyConstraint(c, dm, shape) || changed;
    changed = allDifferentUnique(dm, shape) || changed;
    changed = applyGroups(dm, groups) || changed;
    if (hasContradiction(dm, shape)) return false;
  }
  return true;
}

export type SolveResult = { count: number; solution?: Solution };

// cap 개까지만 세면 충분(유일성 판정은 cap=2). groups: 같은 값 그룹(주어진 힌트).
export function solve(constraints: Constraint[], shape: Shape, cap = 2, groups: Group[] = []): SolveResult {
  let first: Solution | null = null;

  function rec(dm: Dm): number {
    if (!propagate(dm, constraints, shape, groups)) return 0;
    let bc = -1;
    let be = -1;
    let best = 99;
    for (let c = 0; c < shape.K; c++)
      for (let e = 0; e < shape.N; e++) {
        const pc = popcount(dm[c][e]);
        if (pc > 1 && pc < best) {
          best = pc;
          bc = c;
          be = e;
        }
      }
    if (bc === -1) {
      const sol = extract(dm, shape);
      if (satisfiesAll(constraints, sol, shape.N) && satisfiesGroups(groups, sol)) {
        if (!first) first = sol;
        return 1;
      }
      return 0;
    }
    let total = 0;
    const mask = dm[bc][be];
    for (let v = 0; v < shape.pool[bc]; v++) {
      if ((mask >> v) & 1) {
        const d2 = cloneDm(dm);
        d2[bc][be] = 1 << v;
        total += rec(d2);
        if (total >= cap) return cap;
      }
    }
    return total;
  }

  const count = Math.min(rec(makeFull(shape)), cap);
  return { count, solution: first ?? undefined };
}

// 전파(추론)만으로 확정되는 칸 격자. grid[cat][ent] = 확정값 | null. (막힘 감지·자동 공개용)
export function deduceGrid(constraints: Constraint[], shape: Shape, groups: Group[] = []): (number | null)[][] {
  const dm = makeFull(shape);
  const grid: (number | null)[][] = [];
  for (let c = 0; c < shape.K; c++) grid[c] = new Array(shape.N).fill(null);
  if (!propagate(dm, constraints, shape, groups)) return grid;
  for (let c = 0; c < shape.K; c++)
    for (let e = 0; e < shape.N; e++) if (popcount(dm[c][e]) === 1) grid[c][e] = lowBit(dm[c][e]);
  return grid;
}

export type DeduceResult = { solved: boolean; solution?: Solution };

// 백트래킹(추측) 없이 '제약 전파'만으로 판이 완전히 결정되는지 판정.
// 사람이 순수 논리(찍기 없이)로 풀 수 있는지의 보수적 모델.
// solved===true 는 유일해도 함의한다(전파는 sound → 모든 칸 단일값이면 배치가 유일).
export function deduce(constraints: Constraint[], shape: Shape, groups: Group[] = []): DeduceResult {
  const dm = makeFull(shape);
  if (!propagate(dm, constraints, shape, groups)) return { solved: false };
  for (let c = 0; c < shape.K; c++)
    for (let e = 0; e < shape.N; e++) if (popcount(dm[c][e]) !== 1) return { solved: false };
  const sol = extract(dm, shape);
  if (!satisfiesAll(constraints, sol, shape.N)) return { solved: false };
  if (!satisfiesGroups(groups, sol)) return { solved: false };
  return { solved: true, solution: sol };
}
