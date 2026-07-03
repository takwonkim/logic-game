// 상식 서술(desc) 검증: 오타·모호성 없이 풀 안에서 한 값만 특정하는지.

import { POOLS, DESCS } from '../../content/materialPools';
import { knowledgeNames, SessionCat } from '../session';
import { makeRng } from '../../engine';

test('DESCS 의 키는 전부 실제 풀 값 이름과 일치한다(오타 방지)', () => {
  for (const [poolKey, map] of Object.entries(DESCS)) {
    const names = new Set(POOLS[poolKey].map((v) => v.name));
    for (const key of Object.keys(map)) expect(names).toContain(key);
  }
});

test('한 풀 안에서 desc 는 서로 겹치지 않고 값 이름과도 다르다', () => {
  for (const [poolKey, map] of Object.entries(DESCS)) {
    const descs = Object.values(map);
    expect(new Set(descs).size).toBe(descs.length);
    const names = new Set(POOLS[poolKey].map((v) => v.name));
    for (const d of descs) expect(names).not.toContain(d);
  }
});

test('desc 가 붙은 풀은 모든 값에 desc 가 있다(일부만 있으면 공개 편차)', () => {
  for (const poolKey of Object.keys(DESCS)) {
    for (const v of POOLS[poolKey]) expect(v.desc).toBeTruthy();
  }
});

describe('knowledgeNames', () => {
  const cats: SessionCat[] = [
    { key: 'animal', label: '단짝동물', values: POOLS.animal.slice(0, 3) },
    { key: 'price', label: '가격', values: POOLS.price.slice(0, 3) }, // desc 없음
  ];

  test('pct=0 이면 전부 "아이콘 이름" 그대로', () => {
    const names = knowledgeNames(cats, 0, makeRng(1));
    expect(names[0]).toEqual(POOLS.animal.slice(0, 3).map((v) => `${v.icon} ${v.name}`));
    expect(names[1]).toEqual(POOLS.price.slice(0, 3).map((v) => `${v.icon} ${v.name}`));
  });

  test('pct=1 이면 desc 있는 값은 전부 서술(아이콘 없음), 없는 값은 그대로', () => {
    const names = knowledgeNames(cats, 1, makeRng(1));
    expect(names[0]).toEqual(POOLS.animal.slice(0, 3).map((v) => v.desc));
    expect(names[1]).toEqual(POOLS.price.slice(0, 3).map((v) => `${v.icon} ${v.name}`));
  });

  test('같은 rng 시드면 결과가 결정론적', () => {
    const a = knowledgeNames(cats, 0.5, makeRng(42));
    const b = knowledgeNames(cats, 0.5, makeRng(42));
    expect(a).toEqual(b);
  });
});
