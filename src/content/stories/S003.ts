import { Story } from '../types';
import { cat } from '../materialPools';

// 양판소풍 #3 — 폐급 취급받던 최연소 마탑주의 각성.
const pupils = ['홍염', '창천', '설야', '녹풍', '자하', '금뢰', '흑요'];

const rt = ['[각성] 진실이 보인다.', '마나가 정확히 공명했다.', '탑이 너를 인정했다.'];
const wr = ['마나가 흩어진다…', '폐급이라던 그 눈으로는 안 돼.', '아니야. 다시 읽어.'];

export const S003: Story = {
  id: 'S003',
  title: '폐급 각성: 최연소 탑주',
  theme: 'magictower',
  intro:
    '마나 한 톨 제대로 다루지 못한다고, 마탑의 모두가 그를 폐급이라 손가락질했다. 조롱과 멸시 속에서 버티던 소년은 결국 시험 도중 마력 폭주에 휘말려 죽음의 문턱까지 내몰렸다 — 바로 그 순간, 지금껏 잠들어 있던 눈이 열렸다.\n\n[특성 각성: 진실의 눈] 이제 그는 남들이 보지 못하는 것을 본다. 마탑을 지탱하는 뒤엉킨 마법진, 제자들이 감춘 속성과 마정석, 별에 새겨진 자리까지 — 거짓 아래 숨은 진실을 오직 그만이 읽어낼 수 있다. 이 눈으로 마탑의 진짜 주인을 가려내야 한다.',
  outro:
    '마지막 룬이 제자리를 찾자, 마탑 꼭대기의 인장이 소년을 향해 빛났다.\n\n역대 최연소 탑주의 탄생. "폐급이라고 했던가?"',
  cases: [
    {
      order: 1,
      brief: '각성 첫날, 소년은 같은 수련장에 다시 섰지만 보이는 풍경은 전혀 달랐다. 진실의 눈으로 보니, 제자들이 겉으로 내세우던 속성과 몸에 지닌 마정석, 걸친 로브색이 하나같이 위장이었음이 드러난다. 지금까지 마탑이 믿어 온 기록은 전부 거짓이었던 것이다. 속성과 마정석, 로브색을 하나씩 진짜 짝으로 다시 이어 붙여, 이번 판의 격자를 채워야 한다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [cat('spell', '속성', 'spell'), cat('gem', '마정석', 'gem'), cat('color', '로브색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 2,
      brief: '천장에 펼쳐진 수호성 도표 아래로 자리를 옮겼다. 마탑에서는 제자마다 타고난 수호성이 정해져 있다고 하지만, 진실의 눈에는 몇몇 별자리가 엉뚱한 자리에 억지로 끼워 맞춰져 있는 게 보인다. 수호성과 로브색, 속성을 나란히 대조하면 누군가 몰래 뒤바꿔 놓은 자리가 드러난다. "별은 거짓말을 하지 않아." 이번 판의 격자를 채워, 조작된 자리를 바로잡아야 한다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [cat('planet', '수호성', 'planet'), cat('color', '로브색', 'color'), cat('spell', '속성', 'spell')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 3,
      brief: '이번엔 제자들이 두른 기운의 결을 하나씩 읽어 나간다. 진실의 눈은 속삭인다 — 마정석과 속성이 서로 어긋난 자가 있다면, 그자가 바로 마탑을 안에서 무너뜨릴 반역의 씨앗이라고. 마정석과 속성, 그리고 기운을 겹쳐 대조하면 그 불일치가 또렷이 떠오른다. 이번 판의 격자를 채워, 겉과 속이 다른 제자가 누구인지 가려내야 한다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [cat('gem', '마정석', 'gem'), cat('spell', '속성', 'spell'), cat('mood', '기운', 'mood')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[2], wrongText: wr[2] },
    },
    {
      order: 4,
      brief: '수백 년간 봉인돼 있던 서고의 문이 소년 앞에서 열렸다. 그 안에는 역대 탑주만이 다루던 금지된 마법진이 잠들어 있지만, 오랜 세월에 몇 군데가 지워지고 뒤틀려 있다. 제자들의 로브색과 기운을 마정석과 맞물려 짚어 나가면, 비어 버린 마법진의 틈을 어떤 제자의 기운으로 메워야 하는지가 드러난다. 이번 판의 격자를 채워, 끊긴 진의 흐름을 다시 이어야 한다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [cat('color', '로브색', 'color'), cat('mood', '기운', 'mood'), cat('gem', '마정석', 'gem')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 5,
      brief: '이제 마탑 전체를 감싼 대결계의 열쇠에 손을 뻗는다. 결계를 여는 문양은 제자들의 속성과 수호성이 정확히 맞물릴 때에만 모습을 드러낸다. 속성과 수호성, 로브색을 겹쳐 대조하며 흩어진 열쇠 조각을 절반까지 복원해 나간다. "이제, 전부 보인다." 이번 판의 격자를 채우면, 계승식에서 마주할 마지막 진실의 윤곽이 코앞까지 다가온다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [cat('spell', '속성', 'spell'), cat('planet', '수호성', 'planet'), cat('color', '로브색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 6,
      brief: '마침내 탑주 계승식의 날이 밝았다. 속성과 마정석, 로브색과 수호성, 기운까지 — 진실의 눈으로 하나씩 밝혀낸 다섯 갈래의 단서를 대전당 바닥의 마법진 위에 전부 펼친다. 더 채울 격자는 없다. 완성된 마법진을 처음부터 끝까지 되짚어, 모든 진실이 하나로 겹쳐지는 그 제자, 마탑의 심장에 설 진짜 주인을 지목하라. 폐급이라 불리던 소년의 각성이, 이 한 번의 지목으로 증명된다.',
      entityLabel: '제자',
      entityNames: pupils,
      categories: [
        cat('spell', '속성', 'spell'),
        cat('gem', '마정석', 'gem'),
        cat('color', '로브색', 'color'),
        cat('planet', '수호성', 'planet'),
        cat('mood', '기운', 'mood'),
      ],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[2], wrongText: wr[2] },
    },
  ],
};
