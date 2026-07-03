import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['장미토끼', '튤립냥', '데이지곰', '라벤더양', '해바라새', '민들레군', '수국님'];

// 비밀의 정원: 사라진 마법의 씨앗.
export const S010: Story = {
  id: 'S010',
  title: '비밀의 정원과 마법의 씨앗',
  theme: 'garden',
  intro:
    '나비가 날고 온갖 꽃이 다투어 피는 비밀의 정원. 세상에 딱 하나뿐이라는 마법의 씨앗이, 심으려던 바로 그날 아침 감쪽같이 사라졌다! 씨앗이 없으면 올해 정원에 새 화단을 여는 축제도 열 수 없어, 꽃들은 시무룩하게 고개를 숙였다.\n\n너는 정원을 지키는 논리반 탐정. 일곱 화단에 심긴 꽃의 향기와 꽃색, 열매와 물주는 요일을 하나하나 논리로 정리하면, 씨앗이 어느 흙 속으로 사라졌는지 반드시 드러날 것이다. 꽃들이 지기 전에 마법의 씨앗을 찾아내, 정원에 다시 웃음을 피워 내자.',
  outro:
    '씨앗은 다람쥐가 겨울 대비로 몰래 묻어둔 것! 다 함께 새 화단을 만들자 정원은 어느 때보다 향기로워졌다.',
  cases: [
    {
      order: 1,
      brief: '수색은 꽃향기 가득한 정원 입구에서 시작된다. 어느 화단에서 어떤 향이 나고 무슨 꽃이 피었는지부터 뒤죽박죽이라 갈피를 잡기 어렵다. 먼저 각 화단의 향기와 꽃색, 열매를 논리 격자에 채워 하나하나 짝지어 보자. 흙에 묻힌 씨앗 껍질 같은 작은 흔적은 화단이 정리된 뒤에야 어디 있는지 보이기 시작한다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [cat('scent', '향기', 'scent'), cat('color', '꽃색', 'color'), cat('fruit', '열매', 'fruit')],
      decision: {
        prompt: '장미 향이 나는 화단은 어디?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 화단 흙에서 씨앗 껍질이 나왔다!',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 2,
      brief: '씨앗 껍질을 단서로 꽃길을 따라 걷는다. 어느 꽃잎 아래 작은 발자국이 남아 있다니, 누군가 몰래 화단을 헤집었다는 뜻이다. 이번엔 각 화단의 꽃색과 열매, 날씨를 논리 격자로 맞춰, 발자국이 찍힌 수상한 화단의 범위를 좁혀 나가자. 꽃색이 맞아떨어질수록 씨앗의 행방이 선명해진다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [cat('color', '꽃색', 'color'), cat('fruit', '열매', 'fruit'), cat('weather', '날씨', 'weather')],
      decision: {
        prompt: '가장 왼쪽 화단의 꽃색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 꽃잎 아래에 작은 발자국이!',
        wrongText: '발자국이 없다.',
      },
    },
    {
      order: 3,
      brief: '발자국을 쫓아 탐스러운 열매 밭으로 들어선다. 딸기 잎 사이에 무언가 파헤친 자국이 있다는 걸 알아챘으니, 씨앗의 흔적이 이 근처에 남아 있다. 각 화단의 열매와 향기, 물주는 요일을 논리 격자에 채워, 파헤쳐진 화단을 하나하나 대조하자. 열매와 향기가 맞물리면 씨앗이 지나간 자리가 또렷해진다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [cat('fruit', '열매', 'fruit'), cat('scent', '향기', 'scent'), cat('day', '물주는요일', 'day')],
      decision: {
        prompt: '딸기가 열린 화단은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '딸기 잎 사이에 파헤친 자국이 있었다!',
        wrongText: '잎은 멀쩡했다.',
      },
    },
    {
      order: 4,
      brief: '파헤친 자국을 실마리로 정원지기의 물주기 일지를 펼친다. 어느 날 일지에 씨앗을 옮겼다는 메모가 적혀 있을지도 모른다. 각 화단의 물주는 요일과 날씨, 향기를 논리 격자로 정리해, 씨앗이 자리를 옮긴 그날을 하나씩 되짚어 보자. 요일과 날씨가 맞물리는 순간, 씨앗이 사라진 시점이 드러난다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [cat('day', '물주는요일', 'day'), cat('weather', '날씨', 'weather'), cat('scent', '향기', 'scent')],
      decision: {
        prompt: '가장 오른쪽 화단의 물주는 요일은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그날 일지에 씨앗을 옮긴 메모가!',
        wrongText: '메모가 없다.',
      },
    },
    {
      order: 5,
      brief: '메모를 따라 따뜻한 온실 문을 연다. 반짝이는 흙더미가 어느 화단 근처에 쌓여 있다니, 씨앗이 마지막으로 놓였던 곳이 코앞이다. 각 화단의 향기와 꽃색, 날씨를 논리 격자로 맞춰, 그 마지막 화단이 어떤 향기를 풍기는지 정확히 특정하자. 반짝이는 흙을 찾으면 마법의 씨앗까지 한 걸음 남는다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [cat('scent', '향기', 'scent'), cat('color', '꽃색', 'color'), cat('weather', '날씨', 'weather')],
      decision: {
        prompt: '시트러스 향이 나는 화단은? (index 1 향기)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 화단 근처에서 반짝이는 흙더미를 찾았다!',
        wrongText: '평범한 흙이었다.',
      },
    },
    {
      order: 6,
      brief: '드디어 정원 한가운데에 섰다. 지금까지 모은 씨앗 껍질과 작은 발자국, 파헤친 자국, 옮긴 날의 메모, 그리고 반짝이는 흙더미까지 모든 단서가 한자리에 모였다. 완성된 논리판을 마지막으로 채워 넣고, 그 위에서 마법의 씨앗이 묻힌 화단을 직접 지목하라. 네 지목이 맞다면, 사라졌던 씨앗이 향기로운 흙 속에서 다시 모습을 드러낼 것이다.',
      entityLabel: '화단',
      entityNames: cast,
      categories: [
        cat('scent', '향기', 'scent'),
        cat('color', '꽃색', 'color'),
        cat('fruit', '열매', 'fruit'),
        cat('day', '물주는요일', 'day'),
        cat('weather', '날씨', 'weather'),
      ],
      decision: {
        prompt: '씨앗은 가장 왼쪽 화단의 무슨 향기 아래에? (왼쪽 끝 향기)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '바로 그 향기 나는 흙을 파자 마법의 씨앗이!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
