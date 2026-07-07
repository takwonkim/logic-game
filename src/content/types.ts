// 스토리 콘텐츠 스키마 (명세 5.2). "무엇을 다루는가"는 여기, "얼마나 어렵게"는 엔진.

// desc: 값 이름을 직접 말하지 않고 상식으로 알아맞히게 하는 서술("멍멍 짖는 동물").
// 단서 문장에서 이름 대신 등장할 수 있다(난이도별 확률). 풀 안에서 유일하게 특정돼야 한다.
export type MaterialValue = { name: string; icon: string; color?: string; desc?: string };
// optional: "없음"이 자연스러운 속성(단짝동물·행운부적처럼 안 가질 수 있음).
// 이런 카테고리는 비-라틴(중복) 축으로 쓰일 때 '없음' 값을 가질 수 있다.
export type Category = { key: string; label: string; values: MaterialValue[]; optional?: boolean };

// 판 클리어 후 '지목' 정답을 solution 에서 파생하는 규칙.
export type DecisionRule =
  // cat=val 을 가진 엔티티를 고르게(정답 = 그 엔티티 이름)
  | { kind: 'entityHavingValue'; cat: number; val: number }
  // 카테고리 cat 의 양 끝 값을 고르게(정답 = 그 끝의 값 이름)
  | { kind: 'valueAtEnd'; cat: number; side: 'first' | 'last' };

export type Decision = {
  prompt: string;
  derive: DecisionRule;
  rightText: string;
  wrongText: string;
};

export type Case = {
  order: number; // 1..6
  brief: string;
  entityLabel: string;
  entityNames: string[]; // 넉넉히(최대 7). 난이도 N 에 맞춰 앞에서부터 slice.
  categories: Category[]; // 각 카테고리 values 도 넉넉히(최대 7). K·N 에 맞춰 slice.
  decision: Decision;
};

export type Story = {
  id: string;
  title: string;
  theme: string;
  intro: string;
  outro: string;
  connectsTo?: string[];
  cases: Case[]; // 길이 6
};
