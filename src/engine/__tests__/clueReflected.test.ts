// clueReflected: '다 쓴 단서'(보드에 다 반영 + 만족) 판정 검증.
// board[cat][ent] = val | null.

import { Constraint, clueReflected } from '../constraints';

// cat0: 색(0..2), cat1: 향(0..2). ent 0..2 = 왼→오 위치.
function board(rows: (number | null)[][]) {
  return rows;
}

test('pos: 참조 칸이 정답값이면 done, 비었거나 다르면 아님', () => {
  const c: Constraint = { t: 'pos', cat: 0, val: 1, ent: 2 };
  expect(clueReflected(c, board([[null, null, 1]]), 3)).toBe(true);
  expect(clueReflected(c, board([[null, null, null]]), 3)).toBe(false);
  expect(clueReflected(c, board([[null, null, 0]]), 3)).toBe(false); // 다른 값 → 계속 활성
});

test('neg: 칸이 금지값 아닌 다른 값으로 채워지면 done', () => {
  const c: Constraint = { t: 'neg', cat: 0, val: 1, ent: 0 };
  expect(clueReflected(c, board([[2, null, null]]), 3)).toBe(true);
  expect(clueReflected(c, board([[null, null, null]]), 3)).toBe(false);
  expect(clueReflected(c, board([[1, null, null]]), 3)).toBe(false); // 위반
});

test('same: 두 값이 같은 엔티티에 놓이면 done', () => {
  const c: Constraint = { t: 'same', a: { cat: 0, val: 0 }, b: { cat: 1, val: 2 } };
  // 색0 이 ent1, 향2 가 ent1 → 같은 엔티티
  expect(clueReflected(c, board([[null, 0, null], [null, 2, null]]), 3)).toBe(true);
  // 아직 한쪽만 놓임
  expect(clueReflected(c, board([[null, 0, null], [null, null, null]]), 3)).toBe(false);
  // 다른 엔티티 → 위반
  expect(clueReflected(c, board([[0, null, null], [null, 2, null]]), 3)).toBe(false);
});

test('left / end: 위치(엔티티 index) 기반', () => {
  const left: Constraint = { t: 'left', a: { cat: 0, val: 0 }, b: { cat: 0, val: 1 } };
  expect(clueReflected(left, board([[0, 1, null]]), 3)).toBe(true); // 0이 1보다 왼쪽
  expect(clueReflected(left, board([[1, 0, null]]), 3)).toBe(false);

  const end: Constraint = { t: 'end', cat: 0, val: 2, side: 'last' };
  expect(clueReflected(end, board([[null, null, 2]]), 3)).toBe(true); // 맨 오른쪽
  expect(clueReflected(end, board([[2, null, null]]), 3)).toBe(false);
});

test('oneof: 참조 칸이 다 차기 전엔 미완, 다 차고 k개 맞으면 done', () => {
  const c: Constraint = {
    t: 'oneof',
    k: 1,
    options: [
      { cat: 0, val: 0, ent: 0 },
      { cat: 0, val: 1, ent: 1 },
    ],
  };
  // ent0=0(참), ent1=2(거짓) → 정확히 1개 참
  expect(clueReflected(c, board([[0, 2, null]]), 3)).toBe(true);
  // ent1 아직 안 채워짐
  expect(clueReflected(c, board([[0, null, null]]), 3)).toBe(false);
  // 둘 다 참 → 2개, k=1 아님
  expect(clueReflected(c, board([[0, 1, null]]), 3)).toBe(false);
});
