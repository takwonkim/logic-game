import { Story } from '../types';
import { cat } from '../materialPools';

const shelves = ['별빛서가', '이슬서가', '노을서가', '바람서가', '달빛서가', '새벽서가', '안개서가'];

// 도서관 비밀: 사라진 마지막 페이지.
export const S017: Story = {
  id: 'S017',
  title: '도서관의 사라진 마지막 장',
  theme: 'library',
  intro:
    '모두가 잠든 깊은 밤의 도서관. 어린 손님들이 가장 아끼는 동화책의 마지막 한 장이, 결말을 코앞에 두고 감쪽같이 뜯겨 사라졌다. 책장 사이에는 찢긴 종잇조각과 옅은 풀 냄새가 남아, 누군가 서둘러 페이지를 어딘가로 옮긴 흔적을 흘리고 있다. 아침이 밝아 아이들이 책을 펼치기 전에 마지막 장을 되찾지 못하면, 동화는 영영 끝을 잃고 만다.\n\n일곱 개의 서가가 품은 단서를 논리로 하나씩 맞춰, 사라진 마지막 페이지가 잠든 자리를 밝혀내자.',
  outro:
    '마지막 장은 사서 부엉이가 조심스레 수선하려고 서랍에 넣어둔 것이었다. 풀칠이 마르길 기다리던 중이었던 것! 책은 다시 온전해졌다.',
  cases: [
    {
      order: 1,
      brief: '조사는 열람실 안쪽 서가 점검에서 시작된다. 서가마다 분류를 표시하는 과일 스티커와 사서의 음료, 책등색이 제각각 붙어 있는데, 야간 사서는 그 배치를 흐릿하게만 기억한다. 방금 딸기 스티커가 붙은 서가 아래에서 찢긴 종잇조각 하나가 발견됐다는 이야기가 들려온다. 어느 서가에 무슨 스티커와 음료가 배정됐는지 격자를 채워, 종잇조각이 떨어진 서가부터 특정하자.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [cat('fruit', '분류 스티커', 'fruit'), cat('drink', '음료', 'drink'), cat('color', '책등색', 'color')],
      decision: {
        prompt: '딸기 스티커가 붙은 서가는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 서가 아래에 찢긴 종이 조각이 떨어져 있었다!',
        wrongText: '엉뚱한 서가였다.',
      },
    },
    {
      order: 2,
      brief: '조각을 손에 쥐고 넓은 열람실로 나온다. 이번에는 각 서가의 음료와 책등색, 정리요일이 서로 얽혀 있어, 종잇조각이 어느 서가에서 흘러나왔는지 범위를 좁혀야 한다. 마침 한 열람석 잔 받침에서 낯선 책갈피가 나왔다는 제보가 더해져 실마리가 하나 늘었다. 음료와 책등색의 짝을 격자에 맞춰, 가장 왼쪽 서가의 정체를 밝히자.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [cat('drink', '음료', 'drink'), cat('color', '책등색', 'color'), cat('day', '정리요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 서가의 음료는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 잔 받침에서 책갈피 하나가 나왔다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '사서 데스크에 쌓인 대출 기록을 뒤진다. 서가마다 정리요일과 책등색, 북엔드모양이 적혀 있어, 밤사이 누가 어느 서가를 드나들었는지 알리바이를 대조할 수 있다. 그런데 월요일 기록의 반납 도장 한 칸이 누군가 손댄 듯 지워져 있는 게 눈에 띈다. 요일과 책등색을 하나씩 맞춰 격자를 채우고, 월요일에 정리한 서가가 어디였는지 짚어내자.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [cat('day', '정리요일', 'day'), cat('color', '책등색', 'color'), cat('shape', '북엔드모양', 'shape')],
      decision: {
        prompt: '월요일에 정리한 서가는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 기록에 반납 도장이 지워져 있었다!',
        wrongText: '기록은 멀쩡했다.',
      },
    },
    {
      order: 4,
      brief: '책을 손보는 수선실 문을 연다. 이곳에서는 각 서가의 북엔드모양과 정리요일, 음료가 한데 대조되어, 뜯긴 페이지가 지나간 길을 그려볼 수 있다. 마침 오른쪽 끝 북엔드 뒤에서 갓 칠한 듯한 풀 냄새가 진하게 풍겨 온다. 북엔드모양과 요일을 격자에 정리해, 가장 오른쪽 서가의 북엔드가 무슨 모양이었는지 특정하자.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [cat('shape', '북엔드모양', 'shape'), cat('day', '정리요일', 'day'), cat('drink', '음료', 'drink')],
      decision: {
        prompt: '가장 오른쪽 서가의 북엔드모양은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 모양 북엔드 뒤에서 풀 냄새가 났다!',
        wrongText: '아무 냄새도 없었다.',
      },
    },
    {
      order: 5,
      brief: '오래된 책을 모아둔 보관고 깊숙이 들어간다. 여기 쌓인 목록표에는 과일 스티커와 음료, 북엔드모양이 뒤섞여 있어, 마지막 장이 원래 꽂혀 있던 자리를 되짚을 결정적 단서가 숨어 있다. 한 서가 목록의 글씨체가 뜯긴 페이지의 필체와 똑 닮았다는 사실이 드러나며 수색이 급물살을 탄다. 과일 스티커와 음료의 조합을 격자로 맞춰, 포도 스티커가 붙은 서가가 어디인지 찾아내자.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [cat('fruit', '분류 스티커', 'fruit'), cat('drink', '음료', 'drink'), cat('shape', '북엔드모양', 'shape')],
      decision: {
        prompt: '포도 스티커가 붙은 서가는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 서가 목록 글씨가 뜯긴 페이지 필체와 같았다!',
        wrongText: '필체가 달랐다.',
      },
    },
    {
      order: 6,
      brief: '마침내 사서실 문 앞에 선다. 지금까지 모은 과일 스티커, 음료, 책등색, 정리요일, 분위기가 하나의 커다란 격자 위에 전부 모였다. 종잇조각과 책갈피, 지워진 도장과 풀 냄새가 이제 한 자리를 또렷이 가리킨다. 완성된 논리판을 천천히 살펴보고, 사라진 마지막 장이 잠들어 있는 자리를 지목하라.',
      entityLabel: '서가',
      entityNames: shelves,
      categories: [
        cat('fruit', '분류 스티커', 'fruit'),
        cat('drink', '음료', 'drink'),
        cat('color', '책등색', 'color'),
        cat('day', '정리요일', 'day'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '마지막 장은 가장 오른쪽 서가의 무엇 옆에? (오른쪽 끝 스티커)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 스티커 서가 옆 사서 서랍에서 마지막 장을 찾았다!',
        wrongText: '거긴 비어 있었다…',
      },
    },
  ],
};
