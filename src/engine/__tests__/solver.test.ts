import { Constraint, Shape, satisfies, satisfiesAll } from '../constraints';
import { solve } from '../solver';

// 전부-유니크 Shape(구 라틴 방진과 동일 동작).
const uni = (N: number, K: number): Shape => ({
  N,
  K,
  pool: Array(K).fill(N),
  unique: Array(K).fill(true),
});

describe('satisfies', () => {
  // sol[cat][ent]=val. cat0=항등. cat1: ent0→val1, ent1→val2, ent2→val0.
  const sol = [
    [0, 1, 2],
    [1, 2, 0],
  ];
  const N = 3;

  test('pos / neg', () => {
    expect(satisfies({ t: 'pos', cat: 0, val: 1, ent: 1 }, sol, N)).toBe(true);
    expect(satisfies({ t: 'pos', cat: 0, val: 1, ent: 2 }, sol, N)).toBe(false);
    expect(satisfies({ t: 'neg', cat: 1, val: 0, ent: 0 }, sol, N)).toBe(true);
  });

  test('same / diff', () => {
    // cat0.val1@ent1, cat1.val2@ent1 → 같은 엔티티
    expect(
      satisfies({ t: 'same', a: { cat: 0, val: 1 }, b: { cat: 1, val: 2 } }, sol, N)
    ).toBe(true);
    expect(
      satisfies({ t: 'diff', a: { cat: 0, val: 0 }, b: { cat: 1, val: 0 } }, sol, N)
    ).toBe(true);
  });

  test('positional', () => {
    expect(
      satisfies({ t: 'left', a: { cat: 0, val: 0 }, b: { cat: 0, val: 2 } }, sol, N)
    ).toBe(true);
    expect(
      satisfies({ t: 'nbr', a: { cat: 0, val: 0 }, b: { cat: 0, val: 1 } }, sol, N)
    ).toBe(true);
    expect(
      satisfies({ t: 'dist', a: { cat: 0, val: 0 }, b: { cat: 0, val: 2 }, d: 2 }, sol, N)
    ).toBe(true);
    expect(
      satisfies(
        { t: 'between', mid: { cat: 0, val: 1 }, x: { cat: 0, val: 0 }, y: { cat: 0, val: 2 } },
        sol,
        N
      )
    ).toBe(true);
    expect(satisfies({ t: 'end', cat: 0, val: 0, side: 'first' }, sol, N)).toBe(true);
    expect(satisfies({ t: 'end', cat: 0, val: 2, side: 'last' }, sol, N)).toBe(true);
    expect(satisfies({ t: 'ends', catA: 0, valA: 0, catB: 0, valB: 2 }, sol, N)).toBe(true);
  });

  test('oneof', () => {
    const c: Constraint = {
      t: 'oneof',
      options: [
        { cat: 0, val: 0, ent: 0 }, // sol[0][0]=0 → true
        { cat: 0, val: 1, ent: 0 }, // sol[0][0]=0≠1 → false
        { cat: 1, val: 0, ent: 2 }, // sol[1][2]=0 → true
      ],
      k: 2,
    };
    expect(satisfies(c, sol, N)).toBe(true);
  });
});

describe('solve', () => {
  test('빈 제약: 해 개수 >= cap', () => {
    // N=3,K=1 → 순열 6개. cap=2 로 잘리므로 2.
    expect(solve([], uni(3, 1), 2).count).toBe(2);
  });

  test('POS 로 완전 고정 → 유일해', () => {
    const cs: Constraint[] = [
      { t: 'pos', cat: 0, val: 0, ent: 0 },
      { t: 'pos', cat: 0, val: 1, ent: 1 },
    ];
    // N=3,K=1: ent0=val0, ent1=val1 이면 ent2=val2 강제 → 유일.
    const r = solve(cs, uni(3, 1), 2);
    expect(r.count).toBe(1);
    expect(r.solution![0]).toEqual([0, 1, 2]); // sol[0][ent]=val
  });

  test('모순 제약 → 해 없음', () => {
    const cs: Constraint[] = [
      { t: 'pos', cat: 0, val: 0, ent: 0 },
      { t: 'pos', cat: 0, val: 1, ent: 0 }, // 같은 엔티티에 두 값
    ];
    expect(solve(cs, uni(3, 1), 2).count).toBe(0);
  });

  test('반환된 해는 모든 제약을 만족', () => {
    const cs: Constraint[] = [
      { t: 'end', cat: 0, val: 0, side: 'first' },
      { t: 'nbr', a: { cat: 0, val: 1 }, b: { cat: 1, val: 0 } },
      { t: 'same', a: { cat: 0, val: 2 }, b: { cat: 1, val: 2 } },
      { t: 'left', a: { cat: 1, val: 0 }, b: { cat: 1, val: 1 } },
    ];
    const r = solve(cs, uni(3, 2), 2);
    if (r.solution) expect(satisfiesAll(cs, r.solution, 3)).toBe(true);
  });
});
