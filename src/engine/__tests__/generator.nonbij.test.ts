// 비-라틴 generator 검증: 중복 카테고리 + 디코이 카테고리를 포함한 퍼즐이
// 유일해 + 무추측(deduce) + 최소성(모든 단서 필수)을 만족하며, 정답이 실제로
// 값 중복·디코이를 담는지.
import { Constraint, Shape, satisfiesAll, countVal } from '../constraints';
import { solve, deduce } from '../solver';
import { generate, GenParams } from '../generator';
import { makeRng } from '../rng';

// cat0=이름(unique, pool4). cat1=색(중복, pool3 → 4엔티티라 비둘기집으로 중복 확정).
// cat2=취미(중복, pool5 → 4엔티티가 최대 4값 사용 → 디코이 최소 1개 확정).
const shape: Shape = { N: 4, K: 3, pool: [4, 3, 5], unique: [true, false, false] };

const params: GenParams = {
  shape,
  weights: { pos: 1, neg: 1, same: 5, left: 3, nbr: 3, end: 2, count: 5 },
  rng: makeRng(0x51ac7),
};

// 단서가 카테고리 cat 을 참조하는지(어떤 형태로든).
function refsCat(c: Constraint, cat: number): boolean {
  switch (c.t) {
    case 'pos':
    case 'neg':
    case 'count':
    case 'end':
      return c.cat === cat;
    case 'same':
    case 'diff':
    case 'left':
    case 'nbr':
    case 'dist':
      return c.a.cat === cat || c.b.cat === cat;
    case 'cmp':
      return c.a.cat === cat || c.b.cat === cat || c.ocat === cat;
    case 'between':
      return c.mid.cat === cat || c.x.cat === cat || c.y.cat === cat;
    case 'ends':
      return c.catA === cat || c.catB === cat;
    case 'oneof':
      return c.options.some((o) => o.cat === cat);
  }
}

const puzzle = generate(params);

test('generate 가 퍼즐을 만든다', () => {
  expect(puzzle).not.toBeNull();
});

test('정답이 모든 단서를 만족한다', () => {
  expect(satisfiesAll(puzzle!.constraints, puzzle!.solution, shape.N)).toBe(true);
});

test('유일해(count===1)', () => {
  expect(solve(puzzle!.constraints, shape).count).toBe(1);
});

test('무추측: 전파만으로 정답이 나온다', () => {
  const d = deduce(puzzle!.constraints, shape);
  expect(d.solved).toBe(true);
  expect(d.solution).toEqual(puzzle!.solution);
});

test('최소성: 아무 단서나 빼면 전파로 못 푼다', () => {
  const cs = puzzle!.constraints;
  expect(cs.length).toBeGreaterThan(0);
  for (let i = 0; i < cs.length; i++) {
    const without = cs.slice(0, i).concat(cs.slice(i + 1));
    expect(deduce(without, shape).solved).toBe(false);
  }
});

test('정답이 실제로 비-라틴: 중복(cat1) + 디코이(cat2)', () => {
  const sol = puzzle!.solution;
  // cat1: 어떤 값이 2번 이상 → 중복.
  const dup = [0, 1, 2].some((v) => countVal(sol, 1, v) >= 2);
  expect(dup).toBe(true);
  // cat2: 어떤 값이 0번 → 디코이.
  const decoy = [0, 1, 2, 3, 4].some((v) => countVal(sol, 2, v) === 0);
  expect(decoy).toBe(true);
});

test('중복 카테고리도 단서로 결박된다(유일해의 필요조건)', () => {
  // 유일해이므로 각 중복 카테고리를 참조하는 단서가 반드시 존재.
  expect(puzzle!.constraints.some((c) => refsCat(c, 1))).toBe(true);
  expect(puzzle!.constraints.some((c) => refsCat(c, 2))).toBe(true);
});
