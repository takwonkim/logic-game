// 제약식(constraint) 정의 + 정답 검증(satisfies).
//
// 도메인 모델:
//   - 엔티티(entity) N개: 화면의 열. index 0 = 맨 왼쪽.
//   - 카테고리(category) K개: 화면의 행.
//   - 각 카테고리는 N개의 서로 다른 값을 가지며, 엔티티마다 1:1 배정(라틴 방진).
//
// 정답(Solution) 표현: pos[cat][val] = ent
//   "카테고리 cat 의 값 val 을 가진 엔티티의 index".
//   고정 cat 에 대해 pos[cat] 은 0..N-1 의 순열.

export type Ref = { cat: number; val: number };

export type Constraint =
  // 엔티티 ent 의 cat = val
  | { t: 'pos'; cat: number; val: number; ent: number }
  // 엔티티 ent 의 cat ≠ val
  | { t: 'neg'; cat: number; val: number; ent: number }
  // 같은 엔티티가 a, b 를 동시에 가진다
  | { t: 'same'; a: Ref; b: Ref }
  // a 와 b 는 서로 다른 엔티티
  | { t: 'diff'; a: Ref; b: Ref }
  // a 의 엔티티가 b 보다 왼쪽 (index a < b)
  | { t: 'left'; a: Ref; b: Ref }
  // a, b 는 바로 옆 (|i − j| = 1)
  | { t: 'nbr'; a: Ref; b: Ref }
  // a, b 는 정확히 d 열 떨어짐 (|i − j| = d)
  | { t: 'dist'; a: Ref; b: Ref; d: number }
  // mid 가 x, y 사이 (index 상으로 strict)
  | { t: 'between'; mid: Ref; x: Ref; y: Ref }
  // a 엔티티가 b 엔티티보다 순서형 카테고리 ocat 에서 순위(값 index)가 낮다.
  // 예: 가격이 순서형이면 "'빨강'은 '파랑'보다 (가격이) 더 저렴해요".
  | { t: 'cmp'; ocat: number; a: Ref; b: Ref }
  // val 엔티티가 맨 왼/오른쪽 끝
  | { t: 'end'; cat: number; val: number; side: 'first' | 'last' }
  // 두 값이 양 끝 (순서 무관)
  | { t: 'ends'; catA: number; valA: number; catB: number; valB: number }
  // 옵션 중 정확히 k 개만 참
  | { t: 'oneof'; options: { cat: number; val: number; ent: number }[]; k: number };

export type Solution = number[][]; // pos[cat][val] = ent

export function entOf(pos: Solution, r: Ref): number {
  return pos[r.cat][r.val];
}

// 엔티티 ent 가 카테고리 cat 에서 가진 값 index (pos 의 역매핑).
export function valAt(pos: Solution, cat: number, ent: number): number {
  const row = pos[cat];
  for (let v = 0; v < row.length; v++) if (row[v] === ent) return v;
  return -1;
}

// 완전 배치(pos)에 대해 제약식이 참인지 검증. N 은 엔티티 수(END 판정에 필요).
export function satisfies(c: Constraint, pos: Solution, N: number): boolean {
  switch (c.t) {
    case 'pos':
      return pos[c.cat][c.val] === c.ent;
    case 'neg':
      return pos[c.cat][c.val] !== c.ent;
    case 'same':
      return entOf(pos, c.a) === entOf(pos, c.b);
    case 'diff':
      return entOf(pos, c.a) !== entOf(pos, c.b);
    case 'left':
      return entOf(pos, c.a) < entOf(pos, c.b);
    case 'nbr':
      return Math.abs(entOf(pos, c.a) - entOf(pos, c.b)) === 1;
    case 'dist':
      return Math.abs(entOf(pos, c.a) - entOf(pos, c.b)) === c.d;
    case 'between': {
      const m = entOf(pos, c.mid);
      const x = entOf(pos, c.x);
      const y = entOf(pos, c.y);
      return Math.min(x, y) < m && m < Math.max(x, y);
    }
    case 'cmp':
      return valAt(pos, c.ocat, entOf(pos, c.a)) < valAt(pos, c.ocat, entOf(pos, c.b));
    case 'end':
      return pos[c.cat][c.val] === (c.side === 'first' ? 0 : N - 1);
    case 'ends': {
      const a = pos[c.catA][c.valA];
      const b = pos[c.catB][c.valB];
      return (a === 0 && b === N - 1) || (a === N - 1 && b === 0);
    }
    case 'oneof': {
      let n = 0;
      for (const o of c.options) if (pos[o.cat][o.val] === o.ent) n++;
      return n === c.k;
    }
  }
}

export function satisfiesAll(cs: Constraint[], pos: Solution, N: number): boolean {
  for (const c of cs) if (!satisfies(c, pos, N)) return false;
  return true;
}

// 플레이어 보드: board[cat][ent] = val | null.
export type Board = (number | null)[][];

// board 에서 카테고리 cat 의 값 val 을 가진 엔티티 index. 아직 안 놓였으면 null.
function entWith(board: Board, cat: number, val: number): number | null {
  const row = board[cat];
  for (let e = 0; e < row.length; e++) if (row[e] === val) return e;
  return null;
}

// '다 쓴 단서' 판정: 단서가 참조하는 값들이 현재 보드에 모두 놓였고, 그 배치가 단서를
// 만족하는가. 참이면 그 단서는 더 볼 필요가 없다(자동으로 줄긋고 아래로 내림).
// 참조 칸이 아직 안 채워졌거나(정보 미반영) 어긋나면(모순) false → 계속 활성으로 둔다.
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
      const p = both(c.a, c.b);
      return p !== null && p[0] === p[1];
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
    case 'oneof': {
      let n = 0;
      for (const o of c.options) {
        if (board[o.cat][o.ent] === null) return false; // 참조 칸 미완성
        if (board[o.cat][o.ent] === o.val) n++;
      }
      return n === c.k;
    }
  }
}
