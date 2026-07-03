// 재현 가능한 시드 기반 PRNG (mulberry32). 테스트에서 결정론적 생성을 위해.
export type RNG = {
  next(): number; // [0,1)
  int(n: number): number; // [0,n)
  shuffle<T>(arr: T[]): T[]; // in-place Fisher–Yates
  pick<T>(arr: T[]): T;
};

export function makeRng(seed: number): RNG {
  let a = seed >>> 0;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n: number) => Math.floor(next() * n);
  return {
    next,
    int,
    shuffle<T>(arr: T[]): T[] {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = int(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    pick<T>(arr: T[]): T {
      return arr[int(arr.length)];
    },
  };
}
