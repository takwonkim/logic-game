import { Story } from '../types';
import { cat } from '../materialPools';

// 양판소풍 #1 — 회귀한 S급 헌터. 3회차, 이번엔 전부 공략한다.
const gates = ['붉은 균열', '푸른 균열', '황금 균열', '검은 균열', '백색 균열', '녹빛 균열', '보랏빛 균열'];

const rt = ['[시스템] 판단이 옳았다.', '기억과 정확히 일치한다.', '이번 회차는 다르다.'];
const wr = ['[경고] 기억이 어긋난다…', '3회차의 실수를 반복할 셈인가.', '아니야. 다시 계산해.'];

export const S001: Story = {
  id: 'S001',
  title: '회귀자: 세 번째 게이트',
  theme: 'hunter',
  intro:
    '벌써 세 번째 삶이다. 같은 균열 앞에서, 같은 방식으로 죽었다. 두 번의 생을 태워 얻은 것이라곤 모든 것을 기억한 채 다시 눈을 뜨는 저주뿐이었다. 하지만 이번엔 다르다 — 어느 균열이 언제 열리고, 어떤 속성이 사람을 삼키는지, 나는 전부 알고 있다.\n\n"이번 생은… 전부 공략한다." 길드에 흩어진 균열의 단서를 하나씩 논리로 꿰어 맞춰야 한다. 속성과 색, 각인과 기후, 그리고 핵석까지 — 모든 정보가 맞아떨어지는 지점에, 세계를 통째로 삼킬 파멸의 게이트가 숨어 있다. 그것을 찾아내기 전에 회차가 끝나선 안 된다.',
  outro:
    '마지막 균열이 소리 없이 닫히던 순간, 눈앞에 시스템창이 떠올랐다.\n\n[히든 업적 달성: 회귀자의 완주]\n이번 생은, 정말로 달랐다.',
  cases: [
    {
      order: 1,
      brief:
        '회귀 첫날, 길드 상황판 앞에 섰다. 각성자들이 스치듯 지나간 균열들의 기록이 어지럽게 붙어 있지만, 아직 아무도 그 규칙을 알아채지 못했다. 나만이 안다 — 각 균열의 속성과 색은 정해진 짝이 있고, 그 짝은 절대 어긋나지 않는다. 이번 판에서는 속성과 균열색, 각인을 하나씩 맞춰 상황판의 빈칸을 채워야 한다. 여기서부터 기억과 어긋나면, 세 번째 죽음도 정해진 셈이다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [cat('spell', '속성', 'spell'), cat('color', '균열색', 'color'), cat('mood', '각인', 'mood')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 2,
      brief:
        '이번엔 직접 균열 안으로 정찰을 들여보냈다. 회귀 전엔 끝내 알지 못했던 핵석 — 균열의 심장에 박힌 보상 코어의 등급과, 내부를 지배하는 기후 정보가 처음으로 손에 들어왔다. "정보가 곧 힘이다." 핵석과 기후, 속성을 서로 대조하면 어느 균열이 겉보기와 다른 위험을 품고 있는지 드러난다. 이번 판의 격자를 채워, 새로 얻은 단서를 기존 기록과 맞물려 두어야 한다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [cat('gem', '핵석', 'gem'), cat('weather', '기후', 'weather'), cat('spell', '속성', 'spell')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 3,
      brief:
        '이제 각인의 흐름을 읽을 차례다. 균열은 저마다 다른 기운을 각성자에게 새기고, 그 각인은 균열의 속성과 색을 따라 미묘하게 갈린다는 걸 회귀자인 나만이 안다. 앞선 정찰에서 좁혀둔 단서에 각인을 겹쳐 놓으면, 지금껏 뒤엉켜 보이던 균열들의 정체가 한 겹 더 벗겨진다. 이번 판에서는 각인과 속성, 색의 격자를 채워 그 흐름을 확정해야 한다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [cat('mood', '각인', 'mood'), cat('spell', '속성', 'spell'), cat('color', '균열색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[2], wrongText: wr[2] },
    },
    {
      order: 4,
      brief:
        '핵석 등급과 기후를 나란히 놓고 대조한다. 겉보기엔 탐나는 고등급 핵석일수록 균열 안의 기후는 더 사납게 몰아친다 — 바로 이 함정을 얕보다가 지난 회차의 나는 목숨을 잃었다. 같은 실수를 반복할 순 없다. 기후와 핵석, 각인을 맞물려 이번 판의 격자를 채우면, 어떤 균열이 보상 뒤에 죽음을 숨기고 있는지 또렷해진다. 이번엔 반드시 그 함정을 먼저 짚어내야 한다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [cat('weather', '기후', 'weather'), cat('gem', '핵석', 'gem'), cat('mood', '각인', 'mood')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 5,
      brief:
        '흩어져 있던 조각들이 마침내 한 방향을 가리키기 시작한다. 속성과 색, 그리고 기후를 겹쳐 대조하면, 세계를 삼킬 파멸의 균열이 남긴 마지막 좌표가 손에 잡힐 듯 좁혀진다. "이제, 놓치지 않아." 이번 판의 격자를 채워 남은 후보를 걸러내면, 다음 관문에서 마주할 진짜 게이트가 코앞까지 다가온다. 세 번의 생을 건 계산이 여기서 한 치도 틀려선 안 된다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [cat('color', '균열색', 'color'), cat('weather', '기후', 'weather'), cat('spell', '속성', 'spell')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 6,
      brief:
        '최종 게이트 앞이다. 세 번의 생을 지나며 모은 모든 정보 — 속성과 색, 각인과 기후, 핵석까지 다섯 갈래의 단서를 한 판 위에 전부 펼친다. 이제 더 채울 격자는 없다. 완성된 상황판을 처음부터 끝까지 훑어, 모든 조건이 하나로 맞아떨어지는 그 균열, 세계를 통째로 삼킬 파멸의 게이트를 지목하라. 세 번째 삶의 끝이, 이 한 번의 선택에 달렸다.',
      entityLabel: '균열',
      entityNames: gates,
      categories: [
        cat('spell', '속성', 'spell'),
        cat('color', '균열색', 'color'),
        cat('mood', '각인', 'mood'),
        cat('weather', '기후', 'weather'),
        cat('gem', '핵석', 'gem'),
      ],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[2], wrongText: wr[2] },
    },
  ],
};
