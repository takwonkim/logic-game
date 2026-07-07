// 단서 문장 생성(결정론적 한국어 번역) + 모호성 필터 + 중복 판별 키.
//
// 원칙: 자유 서술 금지. 각 constraint 타입마다 고정 템플릿으로만 문장을 만든다.
// 두 가지로 해석될 여지가 있으면 그 단서는 생성 후보에서 제외(isUnambiguous).

import { Constraint, Ref } from './constraints';

export type ClueCtx = {
  entityLabel: string;
  entityNames: string[];
  // order: 순서형 카테고리의 비교어(값 index 가 낮은 쪽 기준). 예 가격 → '더 저렴해요'.
  cats: { label: string; values: { name: string }[]; order?: { less: string } }[];
  // noneVal[cat] = 그 카테고리의 '없음' 값 index(없으면 null). 있으면 그 값은 특수 문구.
  noneVal?: (number | null)[];
};

const valName = (ctx: ClueCtx, r: Ref) => ctx.cats[r.cat].values[r.val].name;
const catLabel = (ctx: ClueCtx, r: Ref) => ctx.cats[r.cat].label;
const entName = (ctx: ClueCtx, i: number) => ctx.entityNames[i];
// 그 (cat,val) 이 '없음' 값인가.
const isNone = (ctx: ClueCtx, cat: number, val: number) => !!ctx.noneVal && ctx.noneVal[cat] === val;

// 받침 유무(한글이 아니면 받침 있는 것으로 취급).
function hasJong(s: string): boolean {
  const c = s.charCodeAt(s.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return true;
  return (c - 0xac00) % 28 !== 0;
}
// 조사 부착 헬퍼(붙일 단어의 마지막 글자 기준).
const topic = (s: string) => s + (hasJong(s) ? '은' : '는'); // 은/는
const cop = (s: string) => s + (hasJong(s) ? '이에요' : '예요'); // 이에요/예요
const q = (s: string) => `'${s}'`;
// 값 이름을 따옴표로 감싸되, 조사는 '원문' 마지막 글자 기준으로 붙인다.
const qTopic = (s: string) => `${q(s)}${hasJong(s) ? '은' : '는'}`;
const qSubj = (s: string) => `${q(s)}${hasJong(s) ? '이' : '가'}`;
const qAnd = (s: string) => `${q(s)}${hasJong(s) ? '과' : '와'}`;
const qCop = (s: string) => `${q(s)}${hasJong(s) ? '이에요' : '예요'}`;

export function clueText(c: Constraint, ctx: ClueCtx): string {
  switch (c.t) {
    case 'pos': {
      const subject = `${entName(ctx, c.ent)}의 ${catLabel(ctx, c)}`;
      if (isNone(ctx, c.cat, c.val)) return `${topic(subject)} 없어요.`;
      return `${topic(subject)} ${qCop(valName(ctx, c))}.`;
    }
    case 'neg': {
      const subject = `${entName(ctx, c.ent)}의 ${catLabel(ctx, c)}`;
      if (isNone(ctx, c.cat, c.val)) return `${topic(subject)} 있어요.`;
      return `${topic(subject)} ${qSubj(valName(ctx, c))} 아니에요.`;
    }
    case 'same':
      if (isNone(ctx, c.b.cat, c.b.val)) {
        const bl = catLabel(ctx, c.b);
        return `${q(valName(ctx, c.a))}인 ${topic(ctx.entityLabel)} ${bl}${hasJong(bl) ? '이' : '가'} 없어요.`;
      }
      return `${qAnd(valName(ctx, c.a))} ${qTopic(valName(ctx, c.b))} 같은 ${cop(ctx.entityLabel)}.`;
    case 'diff':
      return `${qAnd(valName(ctx, c.a))} ${qTopic(valName(ctx, c.b))} 서로 다른 ${cop(ctx.entityLabel)}.`;
    case 'left':
      return `${qTopic(valName(ctx, c.a))} ${q(valName(ctx, c.b))}보다 더 왼쪽에 있어요.`;
    case 'nbr':
      return `${qAnd(valName(ctx, c.a))} ${qTopic(valName(ctx, c.b))} 바로 옆이에요.`;
    case 'dist':
      return `${qAnd(valName(ctx, c.a))} ${qTopic(valName(ctx, c.b))} 정확히 ${c.d}칸 떨어져 있어요.`;
    case 'between':
      return `${qTopic(valName(ctx, c.mid))} ${qAnd(valName(ctx, c.x))} ${q(valName(ctx, c.y))} 사이에 있어요.`;
    case 'cmp': {
      const less = ctx.cats[c.ocat].order?.less ?? `${ctx.cats[c.ocat].label} 순서가 더 앞이에요`;
      return `${qTopic(valName(ctx, c.a))} ${q(valName(ctx, c.b))}보다 ${less}.`;
    }
    case 'end':
      return `${qSubj(valName(ctx, c))} 가장 ${c.side === 'first' ? '왼쪽' : '오른쪽'} 끝이에요.`;
    case 'ends': {
      const a = valName(ctx, { cat: c.catA, val: c.valA });
      const b = valName(ctx, { cat: c.catB, val: c.valB });
      return `${qAnd(a)} ${qSubj(b)} 양 끝에 있어요.`;
    }
    case 'count': {
      // 세는말(명/마리/개)은 엔티티마다 달라서, 엔티티 무관한 고유어 수사로 센다("둘이에요").
      const NATIVE = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
      const num = NATIVE[c.k] ?? `${c.k}개`;
      if (isNone(ctx, c.cat, c.val))
        return `${catLabel(ctx, { cat: c.cat, val: c.val })} 없는 ${topic(ctx.entityLabel)} ${cop(num)}.`;
      return `${q(valName(ctx, { cat: c.cat, val: c.val }))}인 ${topic(ctx.entityLabel)} ${cop(num)}.`;
    }
    case 'oneof': {
      const parts = c.options.map((o) => {
        const label = catLabel(ctx, o);
        return `${entName(ctx, o.ent)}의 ${label}${hasJong(label) ? '이' : '가'} ${q(valName(ctx, o))}`;
      });
      return `다음 중 정확히 ${c.k}개만 사실이에요 — ${parts.join(' / ')}.`;
    }
  }
}

// 모호성 필터: 한 가지로만 해석되는 단서만 통과.
export function isUnambiguous(c: Constraint, N: number): boolean {
  const sameRef = (a: Ref, b: Ref) => a.cat === b.cat && a.val === b.val;
  switch (c.t) {
    case 'pos':
    case 'neg':
    case 'end':
      return true;
    case 'same':
    case 'diff':
    case 'left':
    case 'nbr':
      return !sameRef(c.a, c.b);
    case 'dist':
      return !sameRef(c.a, c.b) && c.d >= 1 && c.d <= N - 1;
    case 'between':
      return !sameRef(c.mid, c.x) && !sameRef(c.mid, c.y) && !sameRef(c.x, c.y);
    case 'cmp':
      // a,b 는 서로 다른 값이어야 하고, 비교 축(ocat)과 다른 카테고리를 가리켜야 뜻이 통함.
      return !sameRef(c.a, c.b) && c.a.cat !== c.ocat && c.b.cat !== c.ocat;
    case 'ends':
      return !(c.catA === c.catB && c.valA === c.valB);
    case 'count':
      return c.k >= 1 && c.k <= N;
    case 'oneof': {
      const keys = new Set(c.options.map((o) => `${o.cat}:${o.val}`));
      return (
        keys.size === c.options.length &&
        c.k > 0 &&
        c.k < c.options.length &&
        c.options.length >= 2
      );
    }
  }
}

// 중복 판별용 정규 키(문맥 무관).
export function clueKey(c: Constraint): string {
  const r = (x: Ref) => `${x.cat}.${x.val}`;
  switch (c.t) {
    case 'pos':
      return `pos:${c.cat}.${c.val}@${c.ent}`;
    case 'neg':
      return `neg:${c.cat}.${c.val}!${c.ent}`;
    case 'same':
    case 'diff':
    case 'nbr': {
      const [p, qq] = [r(c.a), r(c.b)].sort();
      return `${c.t}:${p}~${qq}`;
    }
    case 'left':
      return `left:${r(c.a)}<${r(c.b)}`;
    case 'dist': {
      const [p, qq] = [r(c.a), r(c.b)].sort();
      return `dist${c.d}:${p}~${qq}`;
    }
    case 'between':
      return `between:${r(c.mid)}|${[r(c.x), r(c.y)].sort().join('-')}`;
    case 'cmp':
      // 방향이 의미 있으므로 a<b 순서 보존.
      return `cmp:o${c.ocat}:${r(c.a)}<${r(c.b)}`;
    case 'end':
      return `end:${c.cat}.${c.val}:${c.side}`;
    case 'ends': {
      const [p, qq] = [`${c.catA}.${c.valA}`, `${c.catB}.${c.valB}`].sort();
      return `ends:${p}~${qq}`;
    }
    case 'count':
      return `count:${c.cat}.${c.val}:${c.k}`;
    case 'oneof':
      return `oneof${c.k}:${c.options
        .map((o) => `${o.cat}.${o.val}@${o.ent}`)
        .sort()
        .join(',')}`;
  }
}
