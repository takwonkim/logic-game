// cmp(순서형 비교) 단서: 검증·반영·전파 soundness·생성 검증.
// cmp 는 "'A'는 'B'보다 순서형 카테고리 ocat 에서 순위(값 index)가 낮다".

import {
  Constraint,
  Solution,
  satisfies,
  satisfiesAll,
  clueReflected,
  clueText,
  ClueCtx,
  valAt,
  solve,
  generate,
  makeRng,
  deduce,
} from '..';

// ---- satisfies / valAt ----
test('satisfies cmp: 순위 비교가 정확하다', () => {
  // cat0(순서형): val=순위. pos[0][val]=ent → val0→ent2, val1→ent0, val2→ent1.
  // cat1(색): val0→ent0, val1→ent1, val2→ent2.
  const pos: Solution = [
    [2, 0, 1],
    [0, 1, 2],
  ];
  // ent0 의 cat0 순위 = 1, ent1 = 2, ent2 = 0.
  expect(valAt(pos, 0, 0)).toBe(1);
  expect(valAt(pos, 0, 1)).toBe(2);
  expect(valAt(pos, 0, 2)).toBe(0);
  // 색 val2(ent2, 순위0) < 색 val1(ent1, 순위2) → 참
  const c1: Constraint = { t: 'cmp', ocat: 0, a: { cat: 1, val: 2 }, b: { cat: 1, val: 1 } };
  expect(satisfies(c1, pos, 3)).toBe(true);
  // 뒤집으면 거짓
  const c2: Constraint = { t: 'cmp', ocat: 0, a: { cat: 1, val: 1 }, b: { cat: 1, val: 2 } };
  expect(satisfies(c2, pos, 3)).toBe(false);
});

// ---- clueReflected ----
test('clueReflected cmp: 두 엔티티와 그 순위가 모두 놓여야 판정', () => {
  const c: Constraint = { t: 'cmp', ocat: 0, a: { cat: 1, val: 0 }, b: { cat: 1, val: 1 } };
  // board[cat][ent] = val. cat0=순서형(순위), cat1=색.
  // 색0→ent0, 색1→ent1. ent0 순위=0, ent1 순위=2 → 0<2 참.
  const done: (number | null)[][] = [
    [0, 2, null],
    [0, 1, null],
  ];
  expect(clueReflected(c, done, 3)).toBe(true);
  // 순위 한쪽(ent1) 미배치 → 미완
  const partial: (number | null)[][] = [
    [0, null, null],
    [0, 1, null],
  ];
  expect(clueReflected(c, partial, 3)).toBe(false);
  // 위반(ent0 순위 2 vs ent1 순위 0)
  const bad: (number | null)[][] = [
    [2, 0, null],
    [0, 1, null],
  ];
  expect(clueReflected(c, bad, 3)).toBe(false);
});

// ---- clueText ----
test('clueText cmp: 순서형 비교어를 붙여 문장을 만든다', () => {
  const ctx: ClueCtx = {
    entityLabel: '향수',
    entityNames: ['A', 'B', 'C'],
    cats: [
      { label: '가격', values: [{ name: '1만원' }, { name: '2만원' }, { name: '3만원' }], order: { less: '더 저렴해요' } },
      { label: '색', values: [{ name: '빨강' }, { name: '파랑' }, { name: '초록' }] },
    ],
  };
  const c: Constraint = { t: 'cmp', ocat: 0, a: { cat: 1, val: 0 }, b: { cat: 1, val: 1 } };
  expect(clueText(c, ctx)).toBe("'빨강'은 '파랑'보다 더 저렴해요.");
});

// ---- 전파 soundness: solve() 카운트가 brute-force 실제 해 개수와 일치 ----
function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    for (const rest of permutations(n - 1)) {
      out.push([i, ...rest.map((x) => (x >= i ? x + 1 : x))]);
    }
  }
  return out;
}

function bruteCount(cs: Constraint[], N: number, K: number): number {
  const perms = permutations(N);
  let count = 0;
  const idx = new Array(K).fill(0);
  const rec = (k: number, pos: Solution) => {
    if (k === K) {
      if (satisfiesAll(cs, pos, N)) count++;
      return;
    }
    for (const p of perms) rec(k + 1, [...pos, p]);
  };
  rec(0, []);
  return count;
}

test('solve 카운트가 brute-force 와 일치한다(cmp 포함, 임의 시드)', () => {
  const N = 4;
  const K = 3;
  const rng = makeRng(20260703);
  const perms = permutations(N);
  for (let trial = 0; trial < 40; trial++) {
    // 무작위 정답 하나를 잡고, 그 위에서 참인 cmp/pos/left 를 섞어 제약 몇 개 만든다.
    const pos: Solution = [];
    for (let c = 0; c < K; c++) pos[c] = perms[rng.int(perms.length)];
    const cs: Constraint[] = [];
    const ocat = 0; // cat0 을 순서형으로 취급
    // cmp 2개
    for (let t = 0; t < 2; t++) {
      const ca = 1 + rng.int(K - 1);
      const cb = 1 + rng.int(K - 1);
      const va = rng.int(N);
      const vb = rng.int(N);
      if (ca === cb && va === vb) continue;
      const ea = pos[ca][va];
      const eb = pos[cb][vb];
      if (ea === eb) continue;
      const ra = valAt(pos, ocat, ea);
      const rb = valAt(pos, ocat, eb);
      const lo = ra < rb ? { cat: ca, val: va } : { cat: cb, val: vb };
      const hi = ra < rb ? { cat: cb, val: vb } : { cat: ca, val: va };
      cs.push({ t: 'cmp', ocat, a: lo, b: hi });
    }
    // pos 1개(가지치기 다양화)
    const pc = rng.int(K);
    const pv = rng.int(N);
    cs.push({ t: 'pos', cat: pc, val: pv, ent: pos[pc][pv] });

    const expected = bruteCount(cs, N, K);
    const got = solve(cs, N, K, 9999).count;
    expect(got).toBe(expected); // 전파가 실제 해를 하나도 놓치거나 더 세지 않는다
    expect(expected).toBeGreaterThanOrEqual(1); // 정답은 항상 만족
  }
});

// ---- 생성 검증: ordinalCats 를 주면 cmp 가 필수 단서로 실제 등장하고, 유일해·추론가능 ----
test('generate: 순서형 카테고리가 있으면 cmp 를 필수 단서로 뽑는다(유일해·추론가능 유지)', () => {
  const N = 5;
  const K = 3;
  const weights = { pos: 3, cmp: 8, neg: 2, same: 2 };
  let withCmp = 0;
  let total = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const rng = makeRng(seed * 2654435761);
    const p = generate({ N, K, weights, rng, ordinalCats: [0] }, 12);
    if (!p) continue;
    total++;
    // 유일해: minimized 단서로 해가 정확히 1개.
    expect(solve(p.constraints, N, K, 5).count).toBe(1);
    // 찍기 없이(전파만으로) 풀린다.
    expect(deduce(p.constraints, N, K).solved).toBe(true);
    // 정답이 모든 단서를 만족.
    expect(satisfiesAll(p.constraints, p.solution, N)).toBe(true);
    if (p.constraints.some((c) => c.t === 'cmp')) withCmp++;
  }
  expect(total).toBeGreaterThan(0);
  // 최소 몇 판은 cmp 가 minimize 후에도 남아야(= 전파에 실제로 기여) 기능이 살아있다.
  expect(withCmp).toBeGreaterThan(0);
});
