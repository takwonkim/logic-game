import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['첫사랑', '봄바람', '달빛병', '숲의숨', '별밤이', '이슬씨', '노을님'];

// 향기 공방: 사라진 비밀 조향 노트.
export const S007: Story = {
  id: 'S007',
  title: '향기 공방의 사라진 조향 노트',
  theme: 'perfume',
  intro:
    '골목 끝 작은 향수 공방. 선반마다 유리병이 반짝이고 공기엔 장미와 시트러스가 은은히 감도는데, 조향사가 평생을 쏟아 적어 온 비밀 조향 노트가 감쪽같이 사라졌다! 노트가 없으면 오늘 완성할 봄 향수의 배합을 영영 되살릴 수 없다.\n\n너는 공방을 돕는 논리반 탐정. 진열된 일곱 향수의 향과 병모양, 병색과 가격을 하나하나 논리로 정리하면, 노트가 어디에 끼어들었는지 향기를 따라 드러날 것이다. 조향사가 낙담하기 전에 비밀 노트를 되찾아, 향긋한 수수께끼를 풀어내자.',
  outro:
    '노트는 사실 이슬씨 향수병 아래에 끼어 있었다! 조향사는 안도하며, 손님들에게 새로 만든 봄 향수를 한 방울씩 선물했다.',
  cases: [
    {
      order: 1,
      brief: '수색은 가장 눈에 잘 띄는 진열대에서 시작된다. 크고 작은 유리병이 줄지어 놓여 있지만 어느 병이 어떤 향인지부터 뒤죽박죽이다. 먼저 각 향수의 향과 병모양, 병색을 논리 격자에 채워 하나하나 짝지어 보자. 노트가 남긴 실밥 같은 작은 흔적은 정리가 끝나야 비로소 눈에 들어온다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [cat('scent', '향', 'scent'), cat('shape', '병모양', 'shape'), cat('color', '병색', 'color')],
      decision: {
        prompt: '장미향 향수는 무엇?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 병 뚜껑에서 노트 종이의 실밥을 찾았다!',
        wrongText: '엉뚱한 향수였다.',
      },
    },
    {
      order: 2,
      brief: '실밥을 단서로 조향대 앞에 선다. 잉크 자국이 번진 병이 있다는 걸 알아챘으니, 누군가 노트를 든 손으로 향수병을 만졌다는 뜻이다. 이번엔 각 향수의 병모양과 병색, 가격을 논리 격자로 맞춰, 잉크가 묻은 향수의 범위를 좁혀 나가자. 만진 향수를 특정할수록 노트의 동선이 선명해진다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [cat('shape', '병모양', 'shape'), cat('color', '병색', 'color'), cat('price', '가격', 'price')],
      decision: {
        prompt: '가장 왼쪽 향수의 병모양은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 병에 노트 잉크 자국이 살짝 번져 있었다.',
        wrongText: '아무 자국도 없었다.',
      },
    },
    {
      order: 3,
      brief: '계산대 옆 가격표 뭉치가 다음 실마리다. 노트 한 장이 어느 가격표 뒤에 붙어 있었다는 사실이 밝혀졌다! 각 향수의 가격과 향, 병모양을 논리 격자에 채워, 최근 팔린 향수와 값을 하나하나 대조하자. 값이 맞아떨어지는 순간, 노트가 스쳐 간 자리가 드러난다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [cat('price', '가격', 'price'), cat('scent', '향', 'scent'), cat('shape', '병모양', 'shape')],
      decision: {
        prompt: '1만원짜리 향수는 무엇?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 가격표 뒤에 노트 한 장이 붙어 있었다!',
        wrongText: '가격표는 깨끗했다.',
      },
    },
    {
      order: 4,
      brief: '가격표 뒤의 종이를 쫓아 공방 안쪽 보관장을 연다. 병색이 제각각인 향수들이 빼곡한데, 그중 하나 아래로 노트 모서리가 삐죽 나와 있을지도 모른다. 각 향수의 병색과 가격, 향을 논리 격자로 정리해, 가장 수상한 향수가 무슨 색 병인지 정확히 특정하자. 모서리만 찾아도 노트는 코앞이다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [cat('color', '병색', 'color'), cat('price', '가격', 'price'), cat('scent', '향', 'scent')],
      decision: {
        prompt: '가장 오른쪽 향수의 병색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 색 병 아래에서 노트 모서리가 삐죽 나와 있었다!',
        wrongText: '거긴 아무것도 없었다.',
      },
    },
    {
      order: 5,
      brief: '마지막으로 조향사의 작업실 문을 연다. 노트 첫 장에 적힌 향이 바로 이 방 어느 향수의 것이라는 확신이 든다. 각 향수의 향과 병모양, 가격을 논리 격자로 맞춰, 노트가 원래 어느 향수 곁에 놓여 있었는지 그 원주인을 찾아내자. 향이 일치하는 향수를 찾으면 노트가 숨은 자리도 함께 드러난다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [cat('scent', '향', 'scent'), cat('shape', '병모양', 'shape'), cat('price', '가격', 'price')],
      decision: {
        prompt: '시트러스향 향수는 무엇? (index 1 향)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '노트에 적힌 첫 향이 바로 그 향이었다!',
        wrongText: '향이 다르다.',
      },
    },
    {
      order: 6,
      brief: '해가 지고, 완성의 저녁이 찾아왔다. 지금까지 모은 실밥과 잉크 자국, 가격표 뒤의 종이, 삐죽 나온 모서리, 그리고 첫 향의 단서까지 모든 것이 한자리에 모였다. 완성된 논리판을 마지막으로 채워 넣고, 그 위에서 비밀 노트가 놓인 향 선반을 직접 지목하라. 네 지목이 맞다면, 사라졌던 조향 노트가 향기 속에서 다시 모습을 드러낼 것이다.',
      entityLabel: '향수',
      entityNames: cast,
      categories: [
        cat('scent', '향', 'scent'),
        cat('shape', '병모양', 'shape'),
        cat('color', '병색', 'color'),
        cat('price', '가격', 'price'),
        cat('mood', '향의분위기', 'mood'),
      ],
      decision: {
        prompt: '노트는 가장 오른쪽 향수의 향 선반에! 그 향은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 향 선반 아래에서 비밀 노트를 되찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
