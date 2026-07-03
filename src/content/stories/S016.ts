import { Story } from '../types';
import { cat } from '../materialPools';

const rides = ['회전목마', '관람차군', '범퍼카양', '롤러씨', '바이킹님', '컵라이드', '유령열차'];

// 놀이공원: 사라진 마스코트 인형.
export const S016: Story = {
  id: 'S016',
  title: '놀이공원 마스코트 실종',
  theme: 'amusement',
  intro:
    '개장을 코앞에 둔 이른 아침의 놀이공원. 오늘 밤 폐장 파티의 주인공이 되어야 할 커다란 마스코트 인형이 밤사이 감쪽같이 사라졌다. 텅 빈 광장에는 반쯤 풀린 리본과 흩어진 단추만 남아, 누군가 서둘러 인형을 옮긴 듯한 흔적을 풍긴다. 손님들이 몰려오기 전에 인형을 찾지 못하면 파티는 물론 공원의 하루가 통째로 엉망이 될 판이다.\n\n일곱 대의 놀이기구가 남긴 단서를 하나씩 논리로 정리해, 마스코트가 숨어든 자리를 끝내 밝혀내자.',
  outro:
    '마스코트는 관람차 꼭대기 칸에서 손님들에게 손을 흔들 준비를 하고 있었다. 담당 요정이 미리 태워둔 깜짝 이벤트였던 것! 공원은 웃음으로 문을 열었다.',
  cases: [
    {
      order: 1,
      brief: '수색은 정문 앞 광장에서 시작된다. 각 놀이기구에는 저마다 다른 매점 간식과 음료, 깃발색이 배정되어 있는데, 관리인은 이 배치를 뒤죽박죽 기억하고 있다. 조금 전 마카롱 냄새가 밴 인형 리본 조각이 어느 매점 앞에서 발견됐다는 제보가 들어왔다. 어느 놀이기구가 무슨 간식과 음료를 파는지 논리 격자를 채워, 리본이 떨어진 매점부터 특정하자.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [cat('dessert', '매점 간식', 'dessert'), cat('drink', '음료', 'drink'), cat('color', '깃발색', 'color')],
      decision: {
        prompt: '마카롱을 파는 놀이기구는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 매점 옆에 인형 리본이 떨어져 있었다!',
        wrongText: '엉뚱한 곳이었다.',
      },
    },
    {
      order: 2,
      brief: '단서를 쥐고 분수 광장으로 자리를 옮긴다. 이번에는 각 놀이기구의 음료와 깃발색, 점검요일이 서로 얽혀 있어, 앞서 찾은 리본이 어느 자리에서 흘러나왔는지 좁혀야 한다. 분수대 물살에 씻겨 인형 단추 하나가 굴러다닌다는 목격담까지 더해져 범위가 점점 조여든다. 음료와 깃발색의 짝을 격자에 맞춰, 가장 왼쪽 자리의 정체를 밝히자.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [cat('drink', '음료', 'drink'), cat('color', '깃발색', 'color'), cat('day', '점검요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 놀이기구의 음료는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 컵 아래에서 인형 단추가 굴러 나왔다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '관리실 벽에 걸린 점검 일지를 펼친다. 놀이기구마다 점검요일과 깃발색, 그날의 날씨가 기록되어 있어, 밤사이 누가 자리를 비웠는지 알리바이를 맞춰볼 수 있다. 그런데 월요일 페이지 한 귀퉁이에 작은 인형 발자국이 찍혀 있는 게 눈에 띈다. 요일과 깃발색을 하나하나 대조해 격자를 채우고, 월요일에 점검한 놀이기구가 어디였는지 짚어내자.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [cat('day', '점검요일', 'day'), cat('color', '깃발색', 'color'), cat('weather', '오늘날씨', 'weather')],
      decision: {
        prompt: '월요일에 점검한 놀이기구는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 일지에 인형 발자국이 찍혀 있었다!',
        wrongText: '일지는 깨끗했다.',
      },
    },
    {
      order: 4,
      brief: '공원 전체가 내려다보이는 전망대에 오른다. 여기서는 각 놀이기구의 오늘날씨와 점검요일, 음료가 한눈에 대조되어, 인형이 지나간 동선을 그려볼 수 있다. 마침 오른쪽 끝 안내판 뒤에서 인형이 그린 듯한 작은 지도가 삐죽 나와 있다. 날씨와 요일을 격자에 정리해, 가장 오른쪽 놀이기구가 오늘 무슨 날씨였는지 특정하자.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [cat('weather', '오늘날씨', 'weather'), cat('day', '점검요일', 'day'), cat('drink', '음료', 'drink')],
      decision: {
        prompt: '가장 오른쪽 놀이기구의 오늘날씨는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 날씨 안내판 뒤에서 인형 지도가 나왔다!',
        wrongText: '지도는 없었다.',
      },
    },
    {
      order: 5,
      brief: '손님들 눈에 띄지 않는 뒷마당으로 돌아 들어간다. 이곳에 쌓인 매점 물품에는 간식과 음료, 날씨 기록이 뒤섞여 있어, 인형이 원래 놓여 있던 자리를 되짚을 마지막 단서가 숨어 있다. 한쪽 상자에 찍힌 매점 도장이 인형 포장 상자의 도장과 똑같다는 사실이 드러나면서 수색이 급물살을 탄다. 간식과 음료의 조합을 격자로 맞춰, 타르트를 파는 놀이기구가 어디인지 찾아내자.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [cat('dessert', '매점 간식', 'dessert'), cat('drink', '음료', 'drink'), cat('weather', '오늘날씨', 'weather')],
      decision: {
        prompt: '타르트를 파는 놀이기구는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 매점 도장이 인형 상자와 똑같았다!',
        wrongText: '도장이 달랐다.',
      },
    },
    {
      order: 6,
      brief: '드디어 불이 켜진 폐장 파티장. 지금까지 모은 간식, 음료, 깃발색, 점검요일, 분위기가 하나의 커다란 격자 위에 전부 모였다. 흩어져 있던 리본과 단추, 발자국과 지도가 마침내 한 자리를 가리키기 시작한다. 완성된 논리판을 차분히 훑어보고, 마스코트가 숨어 있는 마지막 자리를 지목하라.',
      entityLabel: '놀이기구',
      entityNames: rides,
      categories: [
        cat('dessert', '매점 간식', 'dessert'),
        cat('drink', '음료', 'drink'),
        cat('color', '깃발색', 'color'),
        cat('day', '점검요일', 'day'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '마스코트는 가장 오른쪽 놀이기구의 무엇 옆에? (오른쪽 끝 간식)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 간식 매점 위 꼭대기 칸에서 마스코트를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
