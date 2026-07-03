import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['마카롱냥', '타르트양', '푸딩곰', '쿠키군', '케이크님', '도넛토끼', '크림여우'];

// 디저트 탑: 사라진 꼭대기 장식.
export const S020: Story = {
  id: 'S020',
  title: '디저트 탑의 비밀',
  theme: 'dessert',
  intro:
    '온 마을의 달콤한 냄새가 모여드는 밤, 거대한 디저트 탑이 마침내 완성되어 가고 있었다. 그런데 탑의 꼭대기를 반짝이며 마무리해야 할 반짝 체리가, 마지막 순간에 접시에서 감쪽같이 사라졌다. 층층이 쌓인 크림 위에는 튄 체리 물과 반짝이는 설탕 발자국만 남아, 누군가 체리를 슬쩍 옮긴 듯한 흔적이 어른거린다. 파티가 시작되어 손님들이 탑을 올려다보기 전에 체리를 되찾지 못하면, 밤새 쌓아 올린 탑은 미완성으로 남고 만다.\n\n일곱 층에 흩어진 단서를 논리로 하나씩 맞춰, 반짝 체리가 굴러간 자리를 끝내 찾아내자.',
  outro:
    '반짝 체리는 사실 파티시에 냥이 맛보기용으로 접시에 담아 두고 깜빡한 것! 모두 웃으며 탑 꼭대기에 체리를 올렸다.',
  cases: [
    {
      order: 1,
      brief: '수색은 탑의 든든한 1층 받침에서 시작된다. 층마다 올려진 디저트와 곁들인 음료, 크림색이 제각각인데, 파티시에는 그 배치를 뒤죽박죽 기억하고 있다. 방금 마카롱이 놓인 층의 접시에 체리 물이 살짝 튀어 있는 것이 발견됐다. 어느 층에 무슨 디저트와 음료가 놓였는지 격자를 채워, 체리 물이 튄 마카롱 층부터 특정하자.',
      entityLabel: '층',
      entityNames: cast,
      categories: [cat('dessert', '디저트', 'dessert'), cat('drink', '음료', 'drink'), cat('color', '크림색', 'color')],
      decision: {
        prompt: '마카롱이 놓인 층은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 층 접시에 체리 물이 살짝 튀어 있었다!',
        wrongText: '엉뚱한 층이었다.',
      },
    },
    {
      order: 2,
      brief: '단서를 쥐고 한 층 위, 2층으로 올라선다. 이번에는 각 층의 음료와 크림색, 과일토핑이 서로 얽혀 있어, 체리가 어느 자리에서 굴러 떨어졌는지 범위를 좁혀야 한다. 마침 한 음료잔 옆에서 떨어져 나온 체리 꼭지가 발견되며 실마리가 하나 늘었다. 음료와 크림색의 짝을 격자에 맞춰, 가장 왼쪽 층의 음료가 무엇인지 밝히자.',
      entityLabel: '층',
      entityNames: cast,
      categories: [cat('drink', '음료', 'drink'), cat('color', '크림색', 'color'), cat('fruit', '과일토핑', 'fruit')],
      decision: {
        prompt: '가장 왼쪽 층의 음료는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 음료잔 옆에서 체리 꼭지가 발견됐다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '더 높이 3층으로 올라 흔적을 좇는다. 층마다 과일토핑과 음료, 분위기가 짝지어져 있어, 체리가 지나간 자리를 하나하나 되짚을 수 있다. 그런데 딸기 토핑이 올라간 층의 크림이 누군가 손댄 듯 움푹 파여 있는 것이 눈에 띈다. 과일토핑과 음료를 대조해 격자를 채우고, 딸기 토핑이 올라간 층이 어디였는지 짚어내자.',
      entityLabel: '층',
      entityNames: cast,
      categories: [cat('fruit', '과일토핑', 'fruit'), cat('drink', '음료', 'drink'), cat('mood', '분위기', 'mood')],
      decision: {
        prompt: '딸기 토핑이 올라간 층은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '딸기 층의 크림이 누군가 손댄 듯 파여 있었다!',
        wrongText: '크림은 매끈했다.',
      },
    },
    {
      order: 4,
      brief: '탑 위쪽 4층에 다다른다. 여기서는 각 층의 분위기와 과일토핑, 크림색이 한눈에 대조되어, 체리를 옮긴 손길이 어디를 지났는지 그려볼 수 있다. 마침 오른쪽 끝 층 근처에 반짝이는 설탕 발자국이 콕콕 찍혀 있는 것이 발견된다. 분위기와 과일토핑을 격자에 정리해, 가장 오른쪽 층의 분위기가 어땠는지 특정하자.',
      entityLabel: '층',
      entityNames: cast,
      categories: [cat('mood', '분위기', 'mood'), cat('fruit', '과일토핑', 'fruit'), cat('color', '크림색', 'color')],
      decision: {
        prompt: '가장 오른쪽 층의 분위기는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 분위기의 층 근처에 반짝이는 설탕 발자국이!',
        wrongText: '발자국은 없었다.',
      },
    },
    {
      order: 5,
      brief: '체리가 향한 곳이 코앞으로 다가온 5층이다. 이곳 층에는 디저트와 가격표, 분위기가 뒤섞여 있어, 체리가 마지막으로 굴러간 방향을 되짚을 결정적 단서가 숨어 있다. 한 층 가격표 뒤에 작은 접시가 놓였던 자국이 남아 있다는 사실이 드러나며 수색이 급물살을 탄다. 디저트와 가격의 조합을 격자로 맞춰, 타르트가 놓인 층이 어디인지 찾아내자.',
      entityLabel: '층',
      entityNames: cast,
      categories: [cat('dessert', '디저트', 'dessert'), cat('price', '가격표', 'price'), cat('mood', '분위기', 'mood')],
      decision: {
        prompt: '타르트가 놓인 층은? (index 1 디저트)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 층 가격표 뒤에 작은 접시 자국이 남아 있었다!',
        wrongText: '자국은 없었다.',
      },
    },
    {
      order: 6,
      brief: '드디어 탑의 꼭대기, 모든 단서가 한자리에 모이는 순간이다. 지금까지 밝혀낸 디저트, 음료, 크림색, 과일토핑, 분위기가 하나의 커다란 격자 위에 전부 정리됐다. 튄 체리 물과 떨어진 꼭지, 파인 크림과 설탕 발자국이 이제 한 층을 또렷이 가리킨다. 완성된 논리판을 천천히 훑어보고, 반짝 체리가 놓인 마지막 층을 지목하라.',
      entityLabel: '층',
      entityNames: cast,
      categories: [
        cat('dessert', '디저트', 'dessert'),
        cat('drink', '음료', 'drink'),
        cat('color', '크림색', 'color'),
        cat('fruit', '과일토핑', 'fruit'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '반짝 체리는 가장 오른쪽 층의 어떤 디저트 옆에? (오른쪽 끝 디저트)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 디저트 옆 맛보기 접시에서 반짝 체리를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
