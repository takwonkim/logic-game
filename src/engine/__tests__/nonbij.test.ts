// 비-라틴 코어 검증: 값 중복 + 디코이 + count 단서가 유일해 + 무추측(deduce)으로 풀리는지.
import { Constraint, Shape, satisfiesAll, countVal, Solution } from '../constraints';
import { solve, deduce } from '../solver';

// N=3, K=2. cat0=이름(unique, 순열), cat1=색(중복 허용, pool 3: green0/blue1/red2, red 는 디코이).
const shape: Shape = { N: 3, K: 2, pool: [3, 3], unique: [true, false] };
// 정답: 이름 A0@0,A1@1,A2@2. 색 green,green,blue (green 중복 2회, blue 1회, red 미사용).
const sol: Solution = [
  [0, 1, 2],
  [0, 0, 1],
];

// 단서: 이름은 위치 순서로 고정, 색은 same(unique 앵커) + count 로 pin.
const base: Constraint[] = [
  { t: 'left', a: { cat: 0, val: 0 }, b: { cat: 0, val: 1 } }, // A0 < A1
  { t: 'left', a: { cat: 0, val: 1 }, b: { cat: 0, val: 2 } }, // A1 < A2
  { t: 'same', a: { cat: 0, val: 2 }, b: { cat: 1, val: 1 } }, // A2 의 색 = blue
  { t: 'count', cat: 1, val: 0, k: 2 }, // green 2개
  { t: 'count', cat: 1, val: 1, k: 1 }, // blue 1개
];

test('정답이 모든 단서를 만족한다', () => {
  expect(satisfiesAll(base, sol, shape.N)).toBe(true);
});

test('값 중복·디코이가 정답에 반영된다', () => {
  expect(countVal(sol, 1, 0)).toBe(2); // green 중복
  expect(countVal(sol, 1, 1)).toBe(1); // blue
  expect(countVal(sol, 1, 2)).toBe(0); // red 디코이 미사용
});

test('유일해(count===1)이고 무추측(deduce)으로 풀린다', () => {
  const r = solve(base, shape);
  expect(r.count).toBe(1);
  const d = deduce(base, shape);
  expect(d.solved).toBe(true);
  expect(d.solution).toEqual(sol);
});

test('틀린 배치는 satisfies 를 통과하지 못한다', () => {
  const wrong: Solution = [
    [0, 1, 2],
    [0, 1, 0],
  ]; // blue 위치가 다름
  expect(satisfiesAll(base, wrong, shape.N)).toBe(false);
});

test('핵심 단서(same) 제거 시 유일해가 깨진다(무추측도 실패)', () => {
  const weak = base.filter((c) => c.t !== 'same');
  const r = solve(weak, shape);
  expect(r.count).toBeGreaterThanOrEqual(2); // blue 위치 미확정 → 다해
  expect(deduce(weak, shape).solved).toBe(false);
});

test('count 상한: blue 를 2개로 요구하면 정답과 모순(무해)', () => {
  const bad: Constraint[] = [...base.filter((c) => !(c.t === 'count' && c.val === 1)), { t: 'count', cat: 1, val: 1, k: 2 }];
  // green2 + blue2 = 4 > N=3 → 해 없음.
  expect(solve(bad, shape).count).toBe(0);
});
