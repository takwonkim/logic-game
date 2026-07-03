import { satisfies, satisfiesAll } from '../constraints';
import { solve, deduce } from '../solver';
import { generate, GenParams } from '../generator';
import { isUnambiguous } from '../clueText';
import { DIFFICULTY, Flavor, pickParams } from '../difficulty';
import { makeRng } from '../rng';

const FLAVORS: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];

// 명세 DoD: 각 맛에서 생성한 퍼즐 100개씩 전부 유일해 + 단서 전부 참.
const COUNT: Record<Flavor, number> = {
  kind: 100,
  mild: 100,
  normal: 100,
  spicy: 100,
  hell: 100,
};

describe.each(FLAVORS)('generate: %s', (flavor) => {
  const spec = DIFFICULTY[flavor];
  const n = COUNT[flavor];

  test(`${n}개 전부 전파로 풀림 + 단서 전부 참 + 각 단서 추론에 필수 + 모호성 0`, () => {
    const rng = makeRng(0xc0ffee + flavor.length * 7919);
    let made = 0;
    for (let i = 0; i < n; i++) {
      const { N, K } = pickParams(flavor, rng);
      const params: GenParams = { N, K, weights: spec.weights, rng };
      const puzzle = generate(params);
      expect(puzzle).not.toBeNull();
      if (!puzzle) continue;
      made++;

      // (a) 모든 단서가 정답 하에서 참
      for (const c of puzzle.constraints) {
        expect(satisfies(c, puzzle.solution, N)).toBe(true);
        // 모호성 필터 통과
        expect(isUnambiguous(c, N)).toBe(true);
      }
      expect(satisfiesAll(puzzle.constraints, puzzle.solution, N)).toBe(true);

      // (b) 찍기 없이 전파(추론)만으로 정확히 그 정답을 복원(유일성도 함의)
      const r = solve(puzzle.constraints, N, K, 2);
      expect(r.count).toBe(1);
      expect(r.solution).toEqual(puzzle.solution);
      const dd = deduce(puzzle.constraints, N, K);
      expect(dd.solved).toBe(true);
      expect(dd.solution).toEqual(puzzle.solution);

      // (c) minimize: 아무 단서나 하나 빼면 전파로는 더 못 푼다(전부 추론에 필수)
      for (let j = 0; j < puzzle.constraints.length; j++) {
        const without = puzzle.constraints
          .slice(0, j)
          .concat(puzzle.constraints.slice(j + 1));
        expect(deduce(without, N, K).solved).toBe(false);
      }
    }
    expect(made).toBe(n);
  });
});
