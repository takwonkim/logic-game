import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['반짝나비', '영롱냥', '오팔곰', '루비양', '진주군', '크리스여우', '별빛토끼'];

// 보석 전시회: 사라진 대표 보석.
export const S019: Story = {
  id: 'S019',
  title: '전시회의 사라진 보석',
  theme: 'jewelry',
  intro:
    '화려한 조명이 막 켜지기 시작한 보석 전시회, 그 개막을 코앞에 둔 시각. 전시의 얼굴이 되어야 할 대표 보석이 한가운데 진열대에서 흔적도 없이 사라졌다. 텅 빈 유리 진열장에는 희미한 지문과 벨벳 실밥만 남아, 누군가 서둘러 보석을 옆방으로 옮긴 듯한 기척이 감돈다. 초대객들이 홀을 채우기 전에 보석을 되찾지 못하면, 전시회의 명성은 하루아침에 무너지고 만다.\n\n일곱 진열대에 흩어진 단서를 논리로 하나씩 맞춰, 대표 보석이 옮겨간 자리를 끝내 밝혀내자.',
  outro:
    '대표 보석은 사실 큐레이터 나비가 사진 촬영을 위해 잠시 옆방에 옮겨둔 것! 모두 안도하며 전시회의 막을 올렸다.',
  cases: [
    {
      order: 1,
      brief: '조사는 홀 입구의 진열대에서 시작된다. 진열대마다 놓인 보석과 진열색, 감정가가 제각각인데, 큐레이터는 그 배치를 흐릿하게만 기억한다. 방금 루비가 놓였던 진열대 유리에 작은 지문 하나가 선명하게 남아 있는 것이 발견됐다. 어느 진열대에 무슨 보석과 진열색이 배정됐는지 격자를 채워, 지문이 남은 루비 진열대부터 특정하자.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [cat('gem', '보석', 'gem'), cat('color', '진열색', 'color'), cat('price', '감정가', 'price')],
      decision: {
        prompt: '루비를 지닌 진열대는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 진열대 유리에 작은 지문이 남아 있었다!',
        wrongText: '엉뚱한 진열대였다.',
      },
    },
    {
      order: 2,
      brief: '지문을 단서로 가격표가 늘어선 구역으로 옮겨간다. 이번에는 각 진열대의 진열색과 감정가, 컷 모양이 서로 얽혀 있어, 대표 보석이 어느 자리에서 사라졌는지 범위를 좁혀야 한다. 마침 한 색 받침 아래에서 벨벳 상자의 실밥이 발견됐다는 제보가 더해져 실마리가 하나 늘었다. 진열색과 감정가의 짝을 격자에 맞춰, 가장 왼쪽 진열대의 진열색을 밝히자.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [cat('color', '진열색', 'color'), cat('price', '감정가', 'price'), cat('shape', '컷', 'shape')],
      decision: {
        prompt: '가장 왼쪽 진열대의 진열색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 받침 아래에서 벨벳 실밥이 발견됐다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '보석을 다듬는 세공실 문을 연다. 진열대마다 컷 모양과 보석, 전시향이 짝지어져 있어, 어느 자리에 진품이 놓여 있었는지 하나하나 가려낼 수 있다. 그런데 동그라미 컷이 놓인 자리의 조명만 유독 흔들려 누군가 급히 손댄 흔적을 남기고 있다. 컷과 보석을 대조해 격자를 채우고, 동그라미 컷의 진열대가 어디였는지 짚어내자.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [cat('shape', '컷', 'shape'), cat('gem', '보석', 'gem'), cat('scent', '전시향', 'scent')],
      decision: {
        prompt: '동그라미 컷의 진열대는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '동그라미 컷 자리의 조명이 유독 흔들려 있었다!',
        wrongText: '조명은 멀쩡했다.',
      },
    },
    {
      order: 4,
      brief: '진열장 사이로 은은한 향이 흐르는 향기 복도로 들어선다. 여기서는 각 진열대의 전시향과 컷 모양, 진열색이 한눈에 대조되어, 보석이 옆방으로 옮겨진 이동 경로를 그려볼 수 있다. 마침 오른쪽 끝 진열대의 향이 복도를 지나 옆방까지 길게 이어져 있는 것이 느껴진다. 전시향과 컷을 격자에 정리해, 가장 오른쪽 진열대의 전시향이 무엇이었는지 특정하자.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [cat('scent', '전시향', 'scent'), cat('shape', '컷', 'shape'), cat('color', '진열색', 'color')],
      decision: {
        prompt: '가장 오른쪽 진열대의 전시향은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 향이 옆방 복도까지 은은하게 이어져 있었다!',
        wrongText: '향은 끊겨 있었다.',
      },
    },
    {
      order: 5,
      brief: '보석의 진위를 가리는 감정실 깊숙이 들어간다. 이곳 서류에는 보석과 세공사, 전시향이 뒤섞여 있어, 대표 보석과 짝을 이루던 자리를 되짚을 결정적 단서가 숨어 있다. 한 세공사의 명함이 옆방으로 통하는 문틈에 끼여 있다는 사실이 드러나며 수색이 급물살을 탄다. 보석과 세공사의 조합을 격자로 맞춰, 사파이어를 지닌 진열대가 어디인지 찾아내자.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [cat('gem', '보석', 'gem'), cat('brand', '세공사', 'brand'), cat('scent', '전시향', 'scent')],
      decision: {
        prompt: '사파이어를 지닌 진열대는? (index 1 보석)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 세공사의 명함이 옆방 문틈에 끼여 있었다!',
        wrongText: '명함은 없었다.',
      },
    },
    {
      order: 6,
      brief: '드디어 모든 조사가 한자리에 모이는 마지막 순간이다. 지금까지 밝혀낸 보석, 진열색, 컷, 전시향, 감정가가 하나의 커다란 격자 위에 전부 정리됐다. 유리에 남은 지문과 벨벳 실밥, 흔들린 조명과 문틈의 명함이 이제 한 자리를 또렷이 가리킨다. 완성된 논리판을 천천히 훑어보고, 대표 보석이 옮겨진 마지막 자리를 지목하라.',
      entityLabel: '진열대',
      entityNames: cast,
      categories: [
        cat('gem', '보석', 'gem'),
        cat('color', '진열색', 'color'),
        cat('shape', '컷', 'shape'),
        cat('scent', '전시향', 'scent'),
        cat('price', '감정가', 'price'),
      ],
      decision: {
        prompt: '대표 보석은 가장 오른쪽 진열대의 어떤 보석 옆에? (오른쪽 끝 보석)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 보석 옆 옆방 진열장에서 대표 보석이 반짝이고 있었다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
