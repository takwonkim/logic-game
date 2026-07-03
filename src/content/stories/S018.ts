import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['달림토끼', '점프곰', '헤엄펭', '슛돌양', '스매시군', '질주여우', '번개판'];

// 스포츠 대회: 사라진 우승 트로피.
export const S018: Story = {
  id: 'S018',
  title: '트로피를 되찾아라',
  theme: 'sports',
  intro:
    '온 동물 마을이 들썩이는 스포츠 대회 결승 날 아침. 시상대 한가운데를 빛내야 할 반짝이는 우승 트로피가 밤사이 감쪽같이 사라졌다. 텅 빈 받침대 주변에는 끊어진 상자 끈과 낯선 발자국만 남아, 누군가 서둘러 트로피를 어딘가로 옮긴 듯한 흔적이 어른거린다. 관중이 경기장을 가득 메우고 시상식이 시작되기 전에 트로피를 되찾지 못하면, 대회의 감동은 물거품이 되고 만다.\n\n일곱 선수의 레인에 흩어진 단서를 논리로 하나씩 맞춰, 트로피가 숨겨진 자리를 끝내 밝혀내자.',
  outro:
    '트로피는 사실 청소로봇이 시상대라고 착각해 창고에 고이 모셔둔 것! 모두 웃으며 다시 시상식을 열었다.',
  cases: [
    {
      order: 1,
      brief: '수사는 선수들이 모인 출발선에서 시작된다. 선수마다 겨루는 종목과 응원색, 즐겨 마시는 음료가 제각각인데, 진행 요원은 그 조합을 뒤죽박죽 기억하고 있다. 방금 한 선수의 운동화 바닥에서 트로피 받침 모양의 자국이 발견됐다는 제보가 들어왔다. 어느 선수가 무슨 종목과 응원색을 맡았는지 격자를 채워, 자국을 남긴 축구 선수부터 특정하자.',
      entityLabel: '선수',
      entityNames: cast,
      categories: [cat('sport', '종목', 'sport'), cat('color', '응원색', 'color'), cat('drink', '음료', 'drink')],
      decision: {
        prompt: '축구 선수는 누구?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 선수의 운동화에 트로피 받침 자국이 남아 있었다!',
        wrongText: '엉뚱한 선수였다.',
      },
    },
    {
      order: 2,
      brief: '단서를 쥐고 경기장 레인 배치도 앞에 선다. 이번에는 각 레인의 응원색과 음료, 경기요일이 서로 얽혀 있어, 트로피가 어느 자리에서 옮겨졌는지 범위를 좁혀야 한다. 마침 한 색 깃발 아래에서 끊어진 트로피 상자 끈이 발견됐다는 목격담이 더해져 실마리가 하나 늘었다. 응원색과 음료의 짝을 격자에 맞춰, 가장 왼쪽 레인의 응원색을 밝히자.',
      entityLabel: '레인',
      entityNames: cast,
      categories: [cat('color', '응원색', 'color'), cat('drink', '음료', 'drink'), cat('day', '경기요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 레인의 응원색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 깃발 아래에서 트로피 상자 끈이 발견됐다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '본부석에 붙은 경기 일정표를 살핀다. 선수마다 경기요일과 종목, 그날의 컨디션이 적혀 있어, 밤사이 누가 자리를 비웠는지 알리바이를 대조할 수 있다. 그런데 월요일 담당 선수의 라커가 잠기지 않고 살짝 열려 있는 것이 눈에 띈다. 요일과 종목을 하나씩 맞춰 격자를 채우고, 월요일에 경기한 선수가 누구였는지 짚어내자.',
      entityLabel: '선수',
      entityNames: cast,
      categories: [cat('day', '경기요일', 'day'), cat('sport', '종목', 'sport'), cat('mood', '컨디션', 'mood')],
      decision: {
        prompt: '월요일에 경기한 선수는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 담당의 라커가 살짝 열려 있었다!',
        wrongText: '라커는 잠겨 있었다.',
      },
    },
    {
      order: 4,
      brief: '관중석 위쪽으로 올라가 경기장 전체를 내려다본다. 여기서는 각 선수의 컨디션과 경기요일, 응원색이 한눈에 대조되어, 트로피가 옮겨지던 순간의 움직임을 되짚을 수 있다. 마침 오른쪽 끝 선수가 자꾸 창고 쪽을 힐끔거렸다는 관중의 증언이 흘러나온다. 컨디션과 요일을 격자에 정리해, 가장 오른쪽 선수의 컨디션이 어땠는지 특정하자.',
      entityLabel: '선수',
      entityNames: cast,
      categories: [cat('mood', '컨디션', 'mood'), cat('day', '경기요일', 'day'), cat('color', '응원색', 'color')],
      decision: {
        prompt: '가장 오른쪽 선수의 컨디션은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 컨디션의 선수가 창고 쪽을 힐끔거렸다는 목격담이!',
        wrongText: '별다른 목격담은 없었다.',
      },
    },
    {
      order: 5,
      brief: '선수들이 짐을 두는 탈의실로 들어선다. 이곳 사물함에는 종목과 마스코트, 컨디션이 뒤섞여 있어, 트로피를 직접 옮긴 손이 누구인지 가려낼 결정적 단서가 숨어 있다. 한 선수의 마스코트 인형이 제자리를 벗어나 창고 문 앞에 덩그러니 놓여 있다는 사실이 드러나며 수색이 급물살을 탄다. 종목과 마스코트의 조합을 격자로 맞춰, 농구 선수가 누구인지 찾아내자.',
      entityLabel: '선수',
      entityNames: cast,
      categories: [cat('sport', '종목', 'sport'), cat('animal', '마스코트', 'animal'), cat('mood', '컨디션', 'mood')],
      decision: {
        prompt: '농구 선수는 누구? (index 1 종목)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 선수의 마스코트 인형이 창고 문 앞에 놓여 있었다!',
        wrongText: '인형은 제자리에 있었다.',
      },
    },
    {
      order: 6,
      brief: '드디어 결승의 순간, 모든 조사가 한자리에 모인다. 지금까지 밝혀낸 종목, 응원색, 음료, 마스코트, 경기요일이 하나의 커다란 격자 위에 전부 정리됐다. 운동화 자국과 끊긴 끈, 열린 라커와 창고 앞 인형이 이제 한 자리를 또렷이 가리킨다. 완성된 논리판을 천천히 훑어보고, 우승 트로피가 숨겨진 마지막 자리를 지목하라.',
      entityLabel: '레인',
      entityNames: cast,
      categories: [
        cat('sport', '종목', 'sport'),
        cat('color', '응원색', 'color'),
        cat('drink', '음료', 'drink'),
        cat('animal', '마스코트', 'animal'),
        cat('day', '경기요일', 'day'),
      ],
      decision: {
        prompt: '트로피는 가장 오른쪽 레인의 어떤 종목 자리 옆에? (오른쪽 끝 종목)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 종목 자리 뒤 창고에서 반짝이는 트로피를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
