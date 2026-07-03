import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['라떼곰', '모카냥', '카푸토끼', '에스새', '바닐라양', '카라멜군', '시나몬님'];

// 아늑한 카페: 사라진 단골의 컵.
export const S009: Story = {
  id: 'S009',
  title: '사라진 단골의 컵',
  theme: 'cafe',
  intro:
    '햇살이 드는 아늑한 카페의 아침. 커피 향이 퍼지고 손님들이 하나둘 자리를 채우는데, 오래된 단골이 십 년 넘게 애지중지 써 온 예쁜 컵이 감쪽같이 사라졌다! 단골은 시무룩해졌고, 사장님도 어쩔 줄 몰라 발만 동동 구른다.\n\n너는 이 카페의 단골 탐정. 일곱 테이블에 놓인 음료와 디저트, 컵색과 방문요일을 하나하나 논리로 정리하면, 그 컵이 어느 자리로 흘러갔는지 반드시 드러날 것이다. 아침 손님이 다 빠지기 전에 컵의 행방을 쫓아, 단골에게 웃음을 되찾아 주자.',
  outro:
    '컵은 세척기 안에서 반짝반짝 씻긴 채 발견됐다. 사장님이 실수로 넣어둔 것! 모두 웃으며 따뜻한 라떼로 건배했다.',
  cases: [
    {
      order: 1,
      brief: '수색은 손님이 앉은 카페 테이블에서 시작된다. 어느 자리에서 무엇을 마시고 먹었는지부터 뒤죽박죽이라 도무지 감이 잡히지 않는다. 먼저 각 테이블의 음료와 디저트, 컵색을 논리 격자에 채워 하나하나 짝지어 보자. 컵 받침 같은 작은 흔적은 자리가 정리된 뒤에야 어느 테이블 밑에 있었는지 보이기 시작한다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [cat('drink', '음료', 'drink'), cat('dessert', '디저트', 'dessert'), cat('color', '컵색', 'color')],
      decision: {
        prompt: '아메리카노를 마신 테이블은 어디?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 테이블 밑에서 컵 받침이 발견됐다!',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 2,
      brief: '받침을 손에 쥐고 볕 좋은 창가 자리로 향한다. 어느 컵엔 단골의 립스틱 자국이 남아 있었다니, 단골이 앉았던 자리가 이 근처라는 뜻이다. 이번엔 각 테이블의 컵색과 디저트, 분위기를 논리 격자로 맞춰, 단골이 머문 자리의 범위를 좁혀 나가자. 컵색이 맞아떨어질수록 사라진 컵에 가까워진다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [cat('color', '컵색', 'color'), cat('dessert', '디저트', 'dessert'), cat('mood', '분위기', 'mood')],
      decision: {
        prompt: '가장 왼쪽 테이블의 컵색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 컵에 단골의 립스틱 자국이 남아 있었다.',
        wrongText: '자국이 없다.',
      },
    },
    {
      order: 3,
      brief: '단골의 취향을 확인하러 디저트 진열대 앞에 선다. 단골의 손수건이 걸린 테이블이 있다는 걸 알아챘으니, 그 자리의 디저트와 음료가 결정적 단서다. 각 테이블의 디저트와 음료, 방문요일을 논리 격자에 채워, 단골이 늘 고르던 조합을 하나하나 대조하자. 취향이 맞아떨어지면 단골이 앉았던 자리가 또렷해진다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [cat('dessert', '디저트', 'dessert'), cat('drink', '음료', 'drink'), cat('day', '방문요일', 'day')],
      decision: {
        prompt: '마카롱을 고른 테이블은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 테이블에 단골의 손수건이 걸려 있었다!',
        wrongText: '손수건은 없었다.',
      },
    },
    {
      order: 4,
      brief: '손수건을 실마리로 카운터의 방문 기록장을 펼친다. 어느 요일 기록에 컵을 빌려 갔다는 메모가 남아 있을지도 모른다. 각 테이블의 방문요일과 음료, 분위기를 논리 격자로 정리해, 어제 단골의 동선을 하나씩 되짚어 보자. 요일과 음료가 맞물리는 순간, 컵이 자리를 뜬 시점이 드러난다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [cat('day', '방문요일', 'day'), cat('drink', '음료', 'drink'), cat('mood', '분위기', 'mood')],
      decision: {
        prompt: '화요일에 방문한 테이블은? (index 1 요일)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '화요일 기록에 컵을 빌려간 메모가!',
        wrongText: '메모가 없다.',
      },
    },
    {
      order: 5,
      brief: '메모를 따라 카페 곳곳의 분위기를 그린 지도를 살핀다. 컵을 감싼 냅킨이 어느 자리에 남아 있다니, 컵이 마지막으로 놓였던 곳이 코앞이다. 각 테이블의 분위기와 컵색, 디저트를 논리 격자로 맞춰, 그 마지막 자리가 어떤 분위기인지 정확히 특정하자. 냅킨을 찾으면 사라진 컵까지 한 걸음 남는다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [cat('mood', '분위기', 'mood'), cat('color', '컵색', 'color'), cat('dessert', '디저트', 'dessert')],
      decision: {
        prompt: '가장 오른쪽 테이블의 분위기는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 자리에서 컵을 감싼 냅킨을 찾았다!',
        wrongText: '냅킨뿐, 컵은 없다.',
      },
    },
    {
      order: 6,
      brief: '어느새 하루가 저물고 마감 시간이 다가온다. 지금까지 모은 컵 받침과 립스틱 자국, 손수건, 빌려 간 메모, 그리고 냅킨까지 모든 단서가 한자리에 모였다. 완성된 논리판을 마지막으로 채워 넣고, 그 위에서 단골의 컵이 놓인 자리를 직접 지목하라. 네 지목이 맞다면, 사라졌던 예쁜 컵이 반짝이며 다시 모습을 드러낼 것이다.',
      entityLabel: '테이블',
      entityNames: cast,
      categories: [
        cat('drink', '음료', 'drink'),
        cat('dessert', '디저트', 'dessert'),
        cat('color', '컵색', 'color'),
        cat('day', '방문요일', 'day'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '컵은 가장 왼쪽 테이블의 무슨 음료 옆에? (왼쪽 끝 음료)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '바로 그 음료 잔 뒤에서 반짝이는 컵을 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
