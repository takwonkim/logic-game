// 제약식(constraint) 정의 + 정답 검증(satisfies). 비-라틴 지원(값 중복·디코이).
//
// 도메인 모델(재설계):
//   - 엔티티(entity) N개: 화면의 열. index 0 = 맨 왼쪽.
//   - 카테고리(category) K개: 화면의 행. 카테고리 c 는 pool[c]개의 값을 가진다.
//   - 각 엔티티는 카테고리마다 값 하나를 가진다: sol[cat][ent] = val.
//   - unique[c] = true  → 값이 엔티티마다 서로 다름(정체성 앵커, pool[c] = N 인 순열).
//                 false → 값 중복 허용 + 디코이(정답에서 안 쓰이는 값) 허용.
//
// 앵커 규칙(모호성 방지):
//   - 위치형(left/nbr/dist/between/end/ends/cmp/diff)의 값 참조는 unique 카테고리만.
//     (중복 카테고리 값은 "그 값을 가진 엔티티"가 유일하지 않아 뜻이 흐려짐)
//   - same 은 a 를 unique 앵커로 두고 b 는 unique/중복 모두 허용("A의 X는 Y다").
//   - 중복 카테고리는 pos/neg/count/(same 의 b) 로만 다룬다.

export type Shape = { N: number; K: number; pool: number[]; unique: boolean[] };

export type Ref = { cat: number; val: number };

export type Constraint =
  // 엔티티 ent 의 cat = val
  | { t: 'pos'; cat: number; val: number; ent: number }
  // 엔티티 ent 의 cat ≠ val
  | { t: 'neg'; cat: number; val: number; ent: number }
  // 같은 엔티티가 a, b 를 동시에 가진다 (a = unique 앵커)
  | { t: 'same'; a: Ref; b: Ref }
  // a 와 b 는 서로 다른 엔티티 (둘 다 unique)
  | { t: 'diff'; a: Ref; b: Ref }
  // a 의 엔티티가 b 보다 왼쪽 (index a < b) (둘 다 unique)
  | { t: 'left'; a: Ref; b: Ref }
  // a, b 는 바로 옆 (|i − j| = 1) (둘 다 unique)
  | { t: 'nbr'; a: Ref; b: Ref }
  // a, b 는 정확히 d 열 떨어짐 (|i − j| = d) (둘 다 unique)
  | { t: 'dist'; a: Ref; b: Ref; d: number }
  // mid 가 x, y 사이 (index strict) (셋 다 unique)
  | { t: 'between'; mid: Ref; x: Ref; y: Ref }
  // a 엔티티가 b 엔티티보다 순서형 카테고리 ocat 에서 순위(값 index)가 낮다 (a,b,ocat unique)
  | { t: 'cmp'; ocat: number; a: Ref; b: Ref }
  // val 엔티티가 맨 왼/오른쪽 끝 (unique)
  | { t: 'end'; cat: number; val: number; side: 'first' | 'last' }
  // 두 값이 양 끝 (순서 무관) (둘 다 unique)
  | { t: 'ends'; catA: number; valA: number; catB: number; valB: number }
  // 카테고리 cat 에서 값 val 을 가진 엔티티가 정확히 k 개 (중복 카테고리 pin)
  | { t: 'count'; cat: number; val: number; k: number }
  // 옵션 중 정확히 k 개만 참
  | { t: 'oneof'; options: { cat: number; val: number; ent: number }[]; k: number };

// 정답: sol[cat][ent] = val.
export type Solution = number[][];

// 같은 카테고리에서 값이 동일한 엔티티 묶음(크기 ≥2). 중복 카테고리에만 존재한다.
// 정답의 구조적 힌트로 항상 노출(같은 색 테두리)되며, 한 칸을 채우면 그룹 전체가 채워진다.
export type Group = { cat: number; ents: number[] };

// 그룹 검증: 그룹 내 모든 엔티티가 같은 값을 가지는가.
export function satisfiesGroups(groups: Group[], sol: Solution): boolean {
  for (const g of groups) {
    const v = sol[g.cat][g.ents[0]];
    for (let i = 1; i < g.ents.length; i++) if (sol[g.cat][g.ents[i]] !== v) return false;
  }
  return true;
}

// ref.val 을 가진 엔티티 index. unique 카테고리에선 유일. 없으면(디코이) -1.
export function entOf(sol: Solution, r: Ref): number {
  const row = sol[r.cat];
  for (let e = 0; e < row.length; e++) if (row[e] === r.val) return e;
  return -1;
}

// 엔티티 ent 가 카테고리 cat 에서 가진 값.
export function valAt(sol: Solution, cat: number, ent: number): number {
  return sol[cat][ent];
}

// 카테고리 cat 에서 값 val 을 가진 엔티티 수.
export function countVal(sol: Solution, cat: number, val: number): number {
  let n = 0;
  const row = sol[cat];
  for (let e = 0; e < row.length; e++) if (row[e] === val) n++;
  return n;
}

// 완전 배치(sol)에 대해 제약식이 참인지 검증. N 은 엔티티 수(END 판정에 필요).
export function satisfies(c: Constraint, sol: Solution, N: number): boolean {
  switch (c.t) {
    case 'pos':
      return sol[c.cat][c.ent] === c.val;
    case 'neg':
      return sol[c.cat][c.ent] !== c.val;
    case 'same': {
      const e = entOf(sol, c.a);
      return e >= 0 && sol[c.b.cat][e] === c.b.val;
    }
    case 'diff':
      return entOf(sol, c.a) !== entOf(sol, c.b);
    case 'left':
      return entOf(sol, c.a) < entOf(sol, c.b);
    case 'nbr':
      return Math.abs(entOf(sol, c.a) - entOf(sol, c.b)) === 1;
    case 'dist':
      return Math.abs(entOf(sol, c.a) - entOf(sol, c.b)) === c.d;
    case 'between': {
      const m = entOf(sol, c.mid);
      const x = entOf(sol, c.x);
      const y = entOf(sol, c.y);
      return Math.min(x, y) < m && m < Math.max(x, y);
    }
    case 'cmp':
      return valAt(sol, c.ocat, entOf(sol, c.a)) < valAt(sol, c.ocat, entOf(sol, c.b));
    case 'end':
      return entOf(sol, { cat: c.cat, val: c.val }) === (c.side === 'first' ? 0 : N - 1);
    case 'ends': {
      const a = entOf(sol, { cat: c.catA, val: c.valA });
      const b = entOf(sol, { cat: c.catB, val: c.valB });
      return (a === 0 && b === N - 1) || (a === N - 1 && b === 0);
    }
    case 'count':
      return countVal(sol, c.cat, c.val) === c.k;
    case 'oneof': {
      let n = 0;
      for (const o of c.options) if (sol[o.cat][o.ent] === o.val) n++;
      return n === c.k;
    }
  }
}

export function satisfiesAll(cs: Constraint[], sol: Solution, N: number): boolean {
  for (const c of cs) if (!satisfies(c, sol, N)) return false;
  return true;
}

// 플레이어 보드: board[cat][ent] = val | null.
export type Board = (number | null)[][];

// board 에서 카테고리 cat 의 값 val 을 가진 (첫) 엔티티 index. 없으면 null.
function entWith(board: Board, cat: number, val: number): number | null {
  const row = board[cat];
  for (let e = 0; e < row.length; e++) if (row[e] === val) return e;
  return null;
}

// '다 쓴 단서' 판정: 단서가 참조하는 값들이 현재 보드에 놓였고 그 배치가 단서를
// 만족하는가. 참이면 더 볼 필요 없다(줄긋고 내림). 미완성/모순이면 false → 활성 유지.
export function clueReflected(c: Constraint, board: Board, N: number): boolean {
  const both = (a: Ref, b: Ref): [number, number] | null => {
    const ea = entWith(board, a.cat, a.val);
    const eb = entWith(board, b.cat, b.val);
    return ea === null || eb === null ? null : [ea, eb];
  };
  switch (c.t) {
    case 'pos':
      return board[c.cat][c.ent] === c.val;
    case 'neg': {
      const v = board[c.cat][c.ent];
      return v !== null && v !== c.val;
    }
    case 'same': {
      const ea = entWith(board, c.a.cat, c.a.val);
      if (ea === null) return false;
      const vb = board[c.b.cat][ea];
      return vb !== null && vb === c.b.val;
    }
    case 'diff': {
      const p = both(c.a, c.b);
      return p !== null && p[0] !== p[1];
    }
    case 'left': {
      const p = both(c.a, c.b);
      return p !== null && p[0] < p[1];
    }
    case 'nbr': {
      const p = both(c.a, c.b);
      return p !== null && Math.abs(p[0] - p[1]) === 1;
    }
    case 'dist': {
      const p = both(c.a, c.b);
      return p !== null && Math.abs(p[0] - p[1]) === c.d;
    }
    case 'between': {
      const m = entWith(board, c.mid.cat, c.mid.val);
      const x = entWith(board, c.x.cat, c.x.val);
      const y = entWith(board, c.y.cat, c.y.val);
      if (m === null || x === null || y === null) return false;
      return Math.min(x, y) < m && m < Math.max(x, y);
    }
    case 'cmp': {
      const ea = entWith(board, c.a.cat, c.a.val);
      const eb = entWith(board, c.b.cat, c.b.val);
      if (ea === null || eb === null) return false;
      const va = board[c.ocat][ea];
      const vb = board[c.ocat][eb];
      if (va === null || vb === null) return false;
      return va < vb;
    }
    case 'end': {
      const e = entWith(board, c.cat, c.val);
      return e !== null && e === (c.side === 'first' ? 0 : N - 1);
    }
    case 'ends': {
      const a = entWith(board, c.catA, c.valA);
      const b = entWith(board, c.catB, c.valB);
      if (a === null || b === null) return false;
      return (a === 0 && b === N - 1) || (a === N - 1 && b === 0);
    }
    case 'count': {
      let n = 0;
      for (let e = 0; e < N; e++) {
        if (board[c.cat][e] === null) return false; // 미완성
        if (board[c.cat][e] === c.val) n++;
      }
      return n === c.k;
    }
    case 'oneof': {
      let n = 0;
      for (const o of c.options) {
        if (board[o.cat][o.ent] === null) return false;
        if (board[o.cat][o.ent] === o.val) n++;
      }
      return n === c.k;
    }
  }
}
