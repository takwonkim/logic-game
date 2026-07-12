// 콘텐츠 × 엔진 통합 검증: 100개 스토리 전부가 유효한 세션을 만든다(명세 DoD).

import { STORIES } from '../../content/stories';
import { Flavor, solve, deduce } from '../../engine';
import {
  buildSession,
  initialRevealCount,
  resolveDecision,
  seedFor,
} from '../session';

const FLAVORS: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];

function checkSession(storyId: string, c: any, ci: number, flavor: Flavor) {
  const seed = seedFor(storyId, ci, flavor);
  const s = buildSession(storyId, c, ci, flavor, seed);

  // 같은 값 그룹은 항상 노출되는 힌트 → 유일해·무추측 판정에 포함한다.
  // 각 그룹의 엔티티들은 실제로 정답 값이 같아야 한다.
  for (const g of s.groups) {
    const v = s.solutionByEnt[g.cat][g.ents[0]];
    for (const e of g.ents) expect(s.solutionByEnt[g.cat][e]).toBe(v);
  }

  // 유일해로 풀린다(그룹 주어진 상태에서)
  const r = solve(s.constraints, s.shape, 2, s.groups);
  expect(r.count).toBe(1);
  expect(r.solution).toEqual(s.solutionByEnt);

  // 찍기 없이 전파(사람 추론)만으로 풀린다(그룹 주어진 상태에서)
  const dd = deduce(s.constraints, s.shape, s.groups);
  expect(dd.solved).toBe(true);
  expect(dd.solution).toEqual(s.solutionByEnt);

  // 값 개수 == 카테고리별 pool(유니크=N, 중복<N). 디코이(pool>N)는 없다.
  expect(s.cats.length).toBe(s.K);
  s.cats.forEach((cat, i) => expect(cat.values.length).toBe(s.shape.pool[i]));
  expect(s.entityNames.length).toBe(s.N);

  // "딱 맞게": 픽커에 뜬 모든 값(pool)이 정답에서 최소 1번 쓰인다 — 남는 값 없음(전사).
  // 그러려면 pool ≤ N 이어야 하고(디코이 금지), 각 값이 solutionByEnt 에 등장해야 한다.
  for (let cat = 0; cat < s.K; cat++) {
    expect(s.shape.pool[cat]).toBeLessThanOrEqual(s.N);
    for (let v = 0; v < s.shape.pool[cat]; v++)
      expect(s.solutionByEnt[cat].includes(v)).toBe(true);
  }

  // 자물쇠 셀 범위
  for (const lk of s.locks) {
    expect(lk.cat).toBeGreaterThanOrEqual(0);
    expect(lk.cat).toBeLessThan(s.K);
    expect(lk.ent).toBeLessThan(s.N);
  }

  // 초기 공개 단서 1..total
  const rev = initialRevealCount(s);
  expect(rev).toBeGreaterThanOrEqual(1);
  expect(rev).toBeLessThanOrEqual(s.constraints.length);

  // 결정 정답이 선택지 안에 존재하고 선택지에 중복 없음
  const d = resolveDecision(s);
  expect(d.options).toContain(d.answer);
  expect(new Set(d.options).size).toBe(d.options.length);
}

test('스토리 정확히 100개, 각 6판, 스키마 유효', () => {
  expect(STORIES.length).toBe(100);
  const ids = new Set(STORIES.map((s) => s.id));
  expect(ids.size).toBe(100); // id 중복 없음
  for (const story of STORIES) {
    expect(story.cases.length).toBe(6);
    for (const c of story.cases) {
      expect(c.entityNames.length).toBeGreaterThanOrEqual(6);
      expect(c.categories.length).toBeGreaterThanOrEqual(2);
      // 모든 카테고리는 최소 6개 값(하드 난이도 N까지 slice 가능)
      for (const cat of c.categories) expect(cat.values.length).toBeGreaterThanOrEqual(6);
      // 결정 문구는 resolveDecision 이 중앙에서 생성. 스토리는 오답/정답 대사만 제공.
      expect(c.decision.wrongText.length).toBeGreaterThan(0);
    }
  }
});

test('100 스토리 × 6판, 맛 라운드로빈 — 전부 유일해 세션', () => {
  STORIES.forEach((story, si) => {
    story.cases.forEach((c, ci) => {
      const flavor = FLAVORS[(si + ci) % FLAVORS.length];
      checkSession(story.id, c, ci, flavor);
    });
  });
});

test('100 스토리 피날레(6판) — 지옥맛(최대 N·K)에서 유일해', () => {
  for (const story of STORIES) {
    checkSession(story.id, story.cases[5], 5, 'hell');
  }
});

test('정성 스토리 20개 — 5개 맛 전부', () => {
  for (const story of STORIES.slice(0, 20)) {
    story.cases.forEach((c, ci) => {
      for (const flavor of FLAVORS) checkSession(story.id, c, ci, flavor);
    });
  }
});

test('비-라틴(중복)이 상위 난이도에서 실제로 등장한다', () => {
  let nonLatin = 0;
  for (const story of STORIES.slice(0, 15)) {
    for (const flavor of ['normal', 'spicy', 'hell'] as Flavor[]) {
      const s = buildSession(story.id, story.cases[5], 5, flavor, seedFor(story.id, 5, flavor));
      if (s.shape.unique.some((u) => !u)) nonLatin++;
    }
  }
  expect(nonLatin).toBeGreaterThan(0);
});

test("'없음'(선택적 속성 부분배치)이 hell 에서 등장한다", () => {
  let withNone = 0;
  for (const story of STORIES.slice(0, 50)) {
    const s = buildSession(story.id, story.cases[5], 5, 'hell', seedFor(story.id, 5, 'hell'));
    const nc = s.noneOf.findIndex((x) => x !== null);
    if (nc < 0) continue;
    withNone++;
    // '없음'은 그 카테고리 값 목록의 마지막 index, 도메인(pool)에 포함.
    expect(s.noneOf[nc]).toBe(s.shape.pool[nc] - 1);
    expect(s.cats[nc].values[s.noneOf[nc] as number].name).toBe('없음');
  }
  expect(withNone).toBeGreaterThan(0);
});

test("'없음' 개수가 판마다 변주된다(항상 정확히 1개가 아님)", () => {
  const counts: number[] = [];
  for (const story of STORIES.slice(0, 60)) {
    for (const ci of [4, 5]) {
      const s = buildSession(story.id, story.cases[ci], ci, 'hell', seedFor(story.id, ci, 'hell'));
      const nc = s.noneOf.findIndex((x) => x !== null);
      if (nc < 0) continue;
      const noneIdx = s.noneOf[nc] as number;
      counts.push(s.solutionByEnt[nc].filter((v) => v === noneIdx).length);
    }
  }
  expect(counts.length).toBeGreaterThan(0);
  // 없음이 뜬 축엔 항상 최소 1개(전사), 그리고 어떤 판은 2개 이상(변주).
  expect(Math.min(...counts)).toBeGreaterThanOrEqual(1);
  expect(Math.max(...counts)).toBeGreaterThanOrEqual(2);
});
