import { satisfies, satisfiesAll, Shape } from '../constraints';
import { solve, deduce } from '../solver';
import { generate, GenParams } from '../generator';
import { isUnambiguous } from '../clueText';
import { DIFFICULTY, Flavor, pickParams } from '../difficulty';
import { makeRng, RNG } from '../rng';

const FLAVORS: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];

// 명세 DoD: 각 맛에서 생성한 퍼즐 100개씩 전부 유일해 + 단서 전부 참.
const COUNT: Record<Flavor, number> = {
  kind: 100,
  mild: 100,
  normal: 100,
  spicy: 100,
  hell: 100,
};

// 난이도의 nonLatin 오프셋을 cat0·cat1 이외 슬롯에 적용(session.buildShape 축약판; 순서형 없음).
function shapeFor(nonLatin: number[], N: number, K: number, rng: RNG): Shape {
  const unique = new Array<boolean>(K).fill(true);
  const pool = new Array<number>(K).fill(N);
  const slots: number[] = [];
  for (let c = 2; c < K; c++) slots.push(c); // cat0·cat1 = 유니크 앵커
  rng.shuffle(slots);
  nonLatin.forEach((off, i) => {
    if (i >= slots.length) return;
    const c = slots[i];
    const p = Math.max(2, N + off);
    if (p === N) return;
    unique[c] = false;
    pool[c] = p;
  });
  return { N, K, pool, unique };
}

describe.each(FLAVORS)('generate: %s', (flavor) => {
  const spec = DIFFICULTY[flavor];
  const n = COUNT[flavor];

  test(
    `${n}개 전부 전파로 풀림 + 단서 전부 참 + 각 단서 추론에 필수 + 모호성 0`,
    () => {
      const rng = makeRng(0xc0ffee + flavor.length * 7919);
      let made = 0;
      let nonLatinSeen = 0;
      for (let i = 0; i < n; i++) {
        const { N, K } = pickParams(flavor, rng);
        const shape = shapeFor(spec.nonLatin, N, K, rng);
        if (shape.unique.some((u) => !u)) nonLatinSeen++;
        const params: GenParams = { shape, weights: spec.weights, rng };
        const puzzle = generate(params);
        expect(puzzle).not.toBeNull();
        if (!puzzle) continue;
        made++;

        // (a) 모든 단서가 정답 하에서 참 + 모호성 필터 통과
        for (const c of puzzle.constraints) {
          expect(satisfies(c, puzzle.solution, N)).toBe(true);
          expect(isUnambiguous(c, N)).toBe(true);
        }
        expect(satisfiesAll(puzzle.constraints, puzzle.solution, N)).toBe(true);

        // (b) 찍기 없이 전파만으로 정확히 그 정답을 복원(유일성도 함의) — 그룹은 주어진 힌트
        const r = solve(puzzle.constraints, shape, 2, puzzle.groups);
        expect(r.count).toBe(1);
        expect(r.solution).toEqual(puzzle.solution);
        const dd = deduce(puzzle.constraints, shape, puzzle.groups);
        expect(dd.solved).toBe(true);
        expect(dd.solution).toEqual(puzzle.solution);

        // (c) minimize: 아무 단서나 하나 빼면 (그룹으로도) 전파로 더 못 푼다(전부 필수)
        for (let j = 0; j < puzzle.constraints.length; j++) {
          const without = puzzle.constraints
            .slice(0, j)
            .concat(puzzle.constraints.slice(j + 1));
          expect(deduce(without, shape, puzzle.groups).solved).toBe(false);
        }
      }
      expect(made).toBe(n);
      // 비-라틴 슬롯이 있는 맛(normal 이상)은 실제로 중복/디코이가 생성돼야 한다.
      if (spec.nonLatin.length > 0) expect(nonLatinSeen).toBe(n);
    },
    120000
  );
});
