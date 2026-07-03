import { Story } from '../types';
import { cat } from '../materialPools';

const chefs = ['당근셰프', '토마토양', '감자군', '버섯씨', '완두님', '옥수수형', '가지냥'];

// 요리 경연: 사라진 비밀 소스.
export const S014: Story = {
  id: 'S014',
  title: '비밀 소스를 찾아라',
  theme: 'cooking',
  intro:
    '요리 경연 결승이 열리는 아침, 방송 카메라와 심사위원이 모두 자리를 잡았다. 그런데 우승 후보가 몇 년을 갈고닦은 \'비밀 소스\'가 조리 직전 감쪽같이 사라졌다. 이 소스가 없으면 그 셰프의 결승 요리는 완성될 수 없고, 경연 전체가 엉망이 된다. 일곱 조리대의 참가자들은 저마다 결백을 주장하며 웅성거린다.\n\n너는 경연 진행 요원으로서 조리대를 하나씩 살펴야 한다. 각 조리대의 디저트와 음료, 앞치마색과 연습요일 같은 단서를 논리로 맞춰 나가며, 결승 요리가 나가기 전에 비밀 소스가 숨어 있는 자리를 찾아내자.',
  outro:
    '비밀 소스는 냉장고 맨 뒤에서 얌전히 식고 있었다. 알고 보니 어젯밤 셰프가 직접 넣어두고 깜빡한 것! 모두 웃으며 마지막 접시를 완성했다.',
  cases: [
    {
      order: 1,
      brief: '먼저 일곱 조리대를 하나씩 점검한다. 각 참가자가 오늘 어떤 디저트를 준비했고 무슨 음료를 곁에 두었는지, 앞치마색은 무엇인지가 첫 실마리다. 어느 조리대 도마엔 소스가 튄 얼룩이 남아 있다고 한다. 격자를 채워 각 조리대의 디저트·음료·앞치마색을 하나씩 확정하고, 마카롱을 준비한 조리대부터 짚어 보자.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [cat('dessert', '오늘의 디저트', 'dessert'), cat('drink', '음료', 'drink'), cat('color', '앞치마색', 'color')],
      decision: {
        prompt: '마카롱을 준비한 조리대는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 조리대 도마에 소스 얼룩이 남아 있었다!',
        wrongText: '엉뚱한 조리대였다.',
      },
    },
    {
      order: 2,
      brief: '재료 선반 쪽으로 자리를 옮긴다. 방금 도마에서 찾은 얼룩에 더해, 참가자들의 음료와 앞치마색, 연습요일이 새로 드러난다. 어느 컵 손잡이엔 소스가 묻은 지문이 남아 있다고 한다. 격자를 다시 채워 음료와 앞치마색, 연습요일을 맞물리게 하고, 가장 왼쪽 조리대의 음료를 특정해 얼룩의 주인을 좁히자.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [cat('drink', '음료', 'drink'), cat('color', '앞치마색', 'color'), cat('day', '연습요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 조리대의 음료는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 컵 손잡이에 소스 지문이 묻어 있었다.',
        wrongText: '깨끗한 컵이었다.',
      },
    },
    {
      order: 3,
      brief: '참가자들의 연습 일지를 펼쳐 든다. 누가 무슨 요일에 연습했고 그날 어떤 앞치마를 둘렀는지, 접시모양은 어땠는지가 적혀 있다. 그런데 월요일 담당의 레시피 카드가 한 장 사라졌다고 한다. 요일과 앞치마색, 접시모양을 격자에서 맞물리게 채워 저마다의 알리바이를 확인하고, 월요일에 연습한 조리대부터 짚어 보자.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [cat('day', '연습요일', 'day'), cat('color', '앞치마색', 'color'), cat('shape', '접시모양', 'shape')],
      decision: {
        prompt: '월요일에 연습한 조리대는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 담당의 레시피 카드가 한 장 사라져 있었다!',
        wrongText: '카드는 그대로였다.',
      },
    },
    {
      order: 4,
      brief: '심사대 앞으로 접시들이 늘어섰다. 동그라미 접시, 네모 접시가 저마다 다른 조리대에서 올라왔다. 어느 접시 밑엔 비밀 소스의 향이 은은히 배어 있다고 한다. 범위가 점점 좁아지니 한 칸도 틀리면 안 된다. 접시모양과 요일, 음료를 격자에서 맞물리게 채워 수상한 접시를 특정하고, 가장 오른쪽 조리대의 접시모양부터 확인하자.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [cat('shape', '접시모양', 'shape'), cat('day', '연습요일', 'day'), cat('drink', '음료', 'drink')],
      decision: {
        prompt: '가장 오른쪽 조리대의 접시모양은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 모양 접시 밑에 소스 향이 배어 있었다!',
        wrongText: '아무 냄새도 없었다.',
      },
    },
    {
      order: 5,
      brief: '주방 안쪽 깊숙한 곳까지 왔다. 결승 요리가 나갈 시간이 코앞이라 마음이 급하다. 어느 셰프의 손글씨가 비밀 소스 병 라벨과 똑같다는 결정적 단서가 나왔으니, 원주인은 정말 코앞이다. 디저트와 음료, 접시모양의 조합을 격자에서 맞춰 남은 자리를 좁히고, 타르트를 준비한 조리대부터 짚어 소스의 진짜 주인을 밝히자.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [cat('dessert', '오늘의 디저트', 'dessert'), cat('drink', '음료', 'drink'), cat('shape', '접시모양', 'shape')],
      decision: {
        prompt: '타르트를 준비한 조리대는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 셰프의 손글씨가 소스 병 라벨과 똑같았다!',
        wrongText: '글씨가 달랐다.',
      },
    },
    {
      order: 6,
      brief: '드디어 결승 라운드. 지금까지 모은 디저트·음료·앞치마색·연습요일·분위기의 단서가 하나의 표 위에 모두 모였다. 완성된 격자를 마지막으로 찬찬히 들여다보면, 비밀 소스가 숨은 자리가 단 하나로 확정된다. 이제 망설이지 말고 소스가 숨은 자리를 지목하라. 마지막 접시가 나가기 전, 결정적 한 수다.',
      entityLabel: '조리대',
      entityNames: chefs,
      categories: [
        cat('dessert', '오늘의 디저트', 'dessert'),
        cat('drink', '음료', 'drink'),
        cat('color', '앞치마색', 'color'),
        cat('day', '연습요일', 'day'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '비밀 소스는 가장 오른쪽 조리대의 무엇 옆에? (오른쪽 끝 디저트)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 디저트 뒤 냉장고에서 비밀 소스를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
