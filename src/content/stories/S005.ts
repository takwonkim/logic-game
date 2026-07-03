import { Story } from '../types';
import { cat } from '../materialPools';

// 양판소풍 #5 — 폐급 감정사의 각성, 유물의 진가를 읽는 눈.
const relics = ['고대검', '룬반지', '금이 간 성배', '부러진 왕관', '유리심장', '뼈피리', '별의 조각'];

const rt = ['[감정] 진품이 빛을 냈다.', '유물이 응답했다.', '아무도 못 본 진가를 읽었다.'];
const wr = ['빛을 잃었다…', '겉만 봐서는 폐급 그대로야.', '아니야. 본질을 봐.'];

export const S005: Story = {
  id: 'S005',
  title: '감정사: 잠든 유물의 눈',
  theme: 'appraiser',
  intro:
    '"또 폐급이군." 그가 감정한 유물마다 헐값이 매겨졌고, 동료들은 그를 눈길조차 주지 않는 말단 취급했다. 조롱과 무시 속에 하루하루를 버티던 어느 날, 낡은 유물에 손끝이 닿는 순간 지금껏 들리지 않던 진짜 목소리가 울려 퍼졌다.\n\n[특성 개화: 진안(眞眼)] 이제 그의 눈에는 보석과 광택, 형태와 잔향 아래 잠든 유물의 본질이 훤히 비친다. 왕실 보물고에 뒤섞인 채 잊힌 유물들 — 겉모습에 속아 아무도 알아보지 못한 그 진가를, 오직 그만이 읽어낼 수 있다. 이 눈으로 전설로 봉인됐던 진짜 유물을 찾아내야 한다.',
  outro:
    '마지막 유물이 제 빛을 되찾자, 보물고 전체가 은은히 울렸다.\n\n"폐급 감정사라 했던가." 왕실 수석 감정사의 인장이, 그의 손에 쥐어졌다.',
  cases: [
    {
      order: 1,
      brief: '왕실 보물고에서의 첫 감정이 시작됐다. 진안으로 다시 보니, 유물마다 박힌 보석과 겉으로 드러나는 광택, 그리고 형태가 장부의 기록과 하나같이 어긋나 있다. 지금껏 왕실이 믿어 온 감정 장부는 처음부터 끝까지 틀렸던 것이다. 보석과 광택, 형태를 하나씩 진짜 짝으로 다시 이어 붙여, 이번 판의 격자를 채워야 한다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [cat('gem', '보석', 'gem'), cat('color', '광택', 'color'), cat('shape', '형태', 'shape')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 2,
      brief: '이번엔 유물에 코를 가까이 대고 잔향을 맡는다. 오랜 세월을 지나온 진품에는 저마다 고유한 향이 배어 있고, 그 향은 유물의 형태와 반드시 어울리는 짝을 이룬다. 잔향과 형태, 광택을 맞물려 대조하면, 향이 형태와 겉도는 위조품이 스스로 정체를 드러낸다. 이번 판의 격자를 채워, 진짜 틈에 섞여든 가짜부터 걸러내야 한다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [cat('scent', '잔향', 'scent'), cat('shape', '형태', 'shape'), cat('color', '광택', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 3,
      brief: '왕실의 명으로 유물들의 감정가를 처음부터 다시 매긴다. 진안으로 보면 보석과 광택이 엇갈리는 지점마다 흥미로운 진실이 숨어 있다 — 헐값이 매겨진 유물 속에 정작 값을 매길 수 없는 진품이 섞여 있는 것이다. 보석과 광택, 감정가를 나란히 대조하면 그 숨은 보물이 모습을 드러낸다. 이번 판의 격자를 채워, 잘못 매겨진 값들을 바로잡아야 한다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [cat('gem', '보석', 'gem'), cat('color', '광택', 'color'), cat('price', '감정가', 'price')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[2], wrongText: wr[2] },
    },
    {
      order: 4,
      brief: '이제 유물의 형태와 감정가를 나란히 놓고 대조한다. 세상의 눈은 겉모습에 속아 값을 매기지만, 진안은 정반대를 말한다 — 값이 낮게 매겨진 것일수록 오히려 더 밝게 빛나는 경우가 있다. 형태와 감정가, 잔향을 겹쳐 짚어 나가면 그 역설이 하나의 규칙으로 정리된다. 이번 판의 격자를 채워, 헐값 뒤에 숨은 진짜 가치를 드러내야 한다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [cat('shape', '형태', 'shape'), cat('price', '감정가', 'price'), cat('scent', '잔향', 'scent')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 5,
      brief: '보물고 가장 깊은 곳, 봉인된 유물에 다가선다. 두꺼운 봉인 아래 정체가 감춰져 있지만, 진안 앞에서는 그마저 오래 버티지 못한다. 보석과 잔향, 형태를 겹쳐 대조하며 그 유물의 정체를 절반까지 밝혀 나간다. "본질은 숨길 수 없지." 이번 판의 격자를 채우면, 대회에서 마주할 마지막 진실의 윤곽이 코앞까지 다가온다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [cat('gem', '보석', 'gem'), cat('scent', '잔향', 'scent'), cat('shape', '형태', 'shape')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 6,
      brief: '마침내 왕실 감정 대회의 날이 밝았다. 보석과 광택, 형태와 잔향, 감정가까지 — 진안으로 하나씩 밝혀낸 다섯 갈래의 단서를 대회장 탁자 위에 전부 펼친다. 더 채울 격자는 남지 않았다. 완성된 감정표를 처음부터 끝까지 되짚어, 모든 조건이 하나로 맞아떨어지는 그 유물, 전설로 봉인됐던 진짜를 지목하라. 폐급이라 불리던 감정사의 진안이, 이 한 번의 지목으로 증명된다.',
      entityLabel: '유물',
      entityNames: relics,
      categories: [
        cat('gem', '보석', 'gem'),
        cat('color', '광택', 'color'),
        cat('shape', '형태', 'shape'),
        cat('scent', '잔향', 'scent'),
        cat('price', '감정가', 'price'),
      ],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[2], wrongText: wr[2] },
    },
  ],
};
