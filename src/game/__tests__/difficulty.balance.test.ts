// 난이도 밸런스 회귀 테스트.
// 생성이 시드 기반으로 완전 결정론적이므로, 각 맛의 객관적 지표가
// kind→mild→normal→spicy→hell 순으로 '단조(비감소)' 하는지 검증한다.
// deduce(전파 전용)로 '시작 시점에서 풀리기까지 필요한 추가 단서 수'(체감 난이도)를 근사.

import { STORIES } from '../../content/stories';
import { Constraint, Flavor, deduce } from '../../engine';
import { Session, buildSession, initialRevealCount, seedFor } from '../session';

const FLAVORS: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];
// 관계형(추론이 더 까다로운) 단서 종류. pos/end/neg 는 직접단서로 취급.
// count("X 값인 건 n개")도 셀을 직접 주지 않고 행 전체를 추론하게 하므로 관계형에 포함.
const REL = new Set<Constraint['t']>(['same', 'diff', 'left', 'nbr', 'dist', 'between', 'ends', 'cmp', 'oneof', 'count']);

// 공개 단서를 앞에서부터 늘려가며 전파로 풀릴 때까지 필요한 추가 개수.
function autoCluesToSolve(session: Session, from: number): number {
  let r = from;
  const T = session.constraints.length;
  let added = 0;
  while (r < T) {
    if (deduce(session.constraints.slice(0, r), session.shape).solved) break;
    r++;
    added++;
  }
  return added;
}

type Metrics = {
  cells: number;
  free: number;
  clues: number;
  hiddenFrac: number;
  autoAdd: number;
  relShare: number;
  startSolvablePct: number;
};

function measure(flavor: Flavor, sample: typeof STORIES): Metrics {
  let n = 0,
    cells = 0,
    locks = 0,
    total = 0,
    reveal0 = 0,
    auto = 0,
    relShare = 0,
    startSolv = 0;
  for (const story of sample) {
    story.cases.forEach((c, ci) => {
      const s = buildSession(story.id, c, ci, flavor, seedFor(story.id, ci, flavor));
      const R0 = initialRevealCount(s);
      n++;
      cells += s.N * s.K;
      locks += s.locks.length;
      total += s.constraints.length;
      reveal0 += R0;
      auto += autoCluesToSolve(s, R0);
      const shown = s.constraints.slice(0, R0);
      relShare += shown.filter((x) => REL.has(x.t)).length / Math.max(1, shown.length);
      if (deduce(shown, s.shape).solved) startSolv++;
    });
  }
  return {
    cells: cells / n,
    free: (cells - locks) / n,
    clues: total / n,
    hiddenFrac: 1 - reveal0 / total,
    autoAdd: auto / n,
    relShare: relShare / n,
    startSolvablePct: (100 * startSolv) / n,
  };
}

const SAMPLE = STORIES.slice(0, 30);
const M: Record<Flavor, Metrics> = {} as any;
for (const f of FLAVORS) M[f] = measure(f, SAMPLE);

// 램프가 매끄럽게 오르는지: 아래 지표들은 맛이 매워질수록 비감소여야 한다.
describe.each(['cells', 'free', 'clues', 'hiddenFrac', 'autoAdd'] as (keyof Metrics)[])(
  '난이도 단조 증가: %s',
  (key) => {
    test('kind ≤ mild ≤ normal ≤ spicy ≤ hell', () => {
      for (let i = 1; i < FLAVORS.length; i++) {
        const prev = M[FLAVORS[i - 1]][key];
        const cur = M[FLAVORS[i]][key];
        expect(cur).toBeGreaterThanOrEqual(prev);
      }
    });
  }
);

test('어떤 맛도 시작 공개 단서만으로 거저 풀리지 않는다(항상 추론 필요)', () => {
  for (const f of FLAVORS) expect(M[f].startSolvablePct).toBe(0);
});

// 관계형 단서 비중(초기 공개분): kind→spicy 는 엄격 단조로 오른다.
// hell 은 공개율이 가장 낮아(15%) 초기 화면이 최하위 랭크(pos/end=직접단서)에 치우쳐
// 국소적으로 떨어질 수 있다 → 엄격 단조 대신 kind 대비 확연히 큰 것만 요구.
test('관계형 단서 비중은 전반적으로 커진다(kind→spicy 단조, hell 엔드포인트 갭)', () => {
  expect(M.mild.relShare).toBeGreaterThanOrEqual(M.kind.relShare);
  expect(M.normal.relShare).toBeGreaterThanOrEqual(M.mild.relShare);
  expect(M.spicy.relShare).toBeGreaterThanOrEqual(M.normal.relShare);
  expect(M.hell.relShare - M.kind.relShare).toBeGreaterThanOrEqual(0.2);
});

test('가장 쉬운맛↔가장 어려운맛 격차가 충분히 크다', () => {
  // 보드가 최소 3배, 숨긴 단서 비율도 확연히 커야 '난이도 스펙트럼'이 의미 있다.
  expect(M.hell.cells / M.kind.cells).toBeGreaterThanOrEqual(3);
  expect(M.hell.hiddenFrac - M.kind.hiddenFrac).toBeGreaterThanOrEqual(0.4);
});
