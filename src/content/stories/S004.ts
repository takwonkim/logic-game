import { Story } from '../types';
import { cat } from '../materialPools';

// 양판소풍 #4 — 게임 속 환생, 튜토리얼부터 만렙 랭커.
const party = ['검성', '대마법사', '성기사', '암살자', '궁수', '정령사', '소환사'];

const rt = ['[랭킹 상승] 완벽한 파훼.', '스킬이 정확히 맞물렸다.', '히든 조건 달성!'];
const wr = ['[파티 전멸 위기]', '그건 하수의 수야.', '아니야. 공략을 다시 떠올려.'];

export const S004: Story = {
  id: 'S004',
  title: '랭커의 재림: 히든 클래스',
  theme: 'gamer',
  intro:
    '수천 시간을 쏟아부었던 게임이 서비스를 종료하던 날, 눈을 감았다 뜨니 나는 그 게임 세계 속에 환생해 있었다. 남들은 이제 막 튜토리얼에서 조작법을 익히며 헤매지만, 나는 이미 최종 보스의 패턴과 모든 히든 조건을 통째로 외우고 있다. 전생의 지식이 곧 나의 무기다.\n\n"이번엔 랭킹 1위. 그리고… 히든 클래스." 하지만 혼자서는 최종 관문을 넘을 수 없다. 파티원들의 주특기와 등급, 펫과 성향, 길드색을 하나씩 논리로 맞춰 최강의 조합을 짜야 한다. 그 끝에서 아무도 발견하지 못한 히든 클래스를 각성시킬 단 한 명을 찾아내는 것이 목표다.',
  outro:
    '최종 관문이 무너지고, 서버 전체에 공지가 울렸다.\n\n[최초 클리어: 히든 클래스 각성] 랭킹 보드 최상단에, 내 이름이 새겨졌다.',
  cases: [
    {
      order: 1,
      brief: '가장 먼저 길드를 결성했다. 최종 관문까지 함께 갈 파티원들이 하나둘 모였지만, 아직 누가 무엇에 강한지도 제대로 정리되지 않았다. 각 파티원의 주특기와 등급, 그리고 길드색부터 정확히 짚어야 한다 — 이 바닥에서는 개인의 실력보다 조합이 곧 승패를 가른다. 이번 판의 격자를 채워, 파티의 기본 구성표부터 완성해야 한다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [cat('sport', '주특기', 'sport'), cat('gem', '등급', 'gem'), cat('color', '길드색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 2,
      brief: '다음은 펫 세팅이다. 파티원마다 데리고 다니는 소환수와 저마다의 성향을 맞물리면, 원작 유저들도 미처 발견하지 못한 시너지가 터진다. 각 파티원의 펫과 성향, 주특기를 나란히 놓고 대조하면 어떤 조합이 폭발적인 위력을 내는지 계산이 선다. "이 조합, 원작에도 없던 거야." 이번 판의 격자를 채워, 남들은 모르는 시너지 세팅을 완성해야 한다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [cat('animal', '펫', 'animal'), cat('mood', '성향', 'mood'), cat('sport', '주특기', 'sport')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 3,
      brief: '원작을 아는 나는 불안한 예감을 떨칠 수 없다 — 이 파티 안에 언젠가 등에 칼을 꽂을 배신 플래그가 숨어 있다. 각 파티원의 등급과 주특기, 길드색을 대조하면, 겉으로는 멀쩡해 보여도 조합이 어긋나 배신의 조건을 채운 자가 드러난다. 미리 읽어 두지 못하면 결정적인 순간에 파티가 무너진다. 이번 판의 격자를 채워, 배신 플래그가 꽂힌 파티원을 먼저 짚어내야 한다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [cat('gem', '등급', 'gem'), cat('sport', '주특기', 'sport'), cat('color', '길드색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[2], wrongText: wr[2] },
    },
    {
      order: 4,
      brief: '이제 레이드를 앞두고 포지셔닝을 짤 차례다. 누구를 앞세우고 누구를 뒤에 둘지, 한 칸만 틀어져도 전멸로 이어지는 게 고난도 레이드다. 각 파티원의 길드색과 성향, 등급을 맞물려 배치하면 최적의 진형이 모습을 드러낸다. 이번 판의 격자를 채워, 파티가 버텨 낼 완벽한 대열을 완성해야 한다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [cat('color', '길드색', 'color'), cat('mood', '성향', 'mood'), cat('gem', '등급', 'gem')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 5,
      brief: '드디어 히든 보스의 페이즈 파훼법에 손을 댄다. 이 구간은 정해진 주특기와 펫이 정확히 맞물릴 때에만 공략의 실마리가 열린다. 각 파티원의 주특기와 펫, 길드색을 겹쳐 대조하며 파훼 루트를 절반까지 완성해 나간다. "각 뜬다." 이번 판의 격자를 채우면, 최종 레이드에서 터뜨릴 결정적 한 수의 윤곽이 잡힌다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [cat('sport', '주특기', 'sport'), cat('animal', '펫', 'animal'), cat('color', '길드색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 6,
      brief: '최종 레이드의 문이 열렸다. 주특기와 등급, 길드색과 펫, 성향까지 — 지금껏 맞춰 온 다섯 갈래의 세팅 정보를 전투 화면 위에 전부 펼친다. 더 채울 격자는 남지 않았다. 완성된 세팅표를 처음부터 끝까지 훑어, 모든 조건이 하나로 맞아떨어지는 단 한 명, 히든 클래스를 각성할 그 파티원을 지목하라. 랭킹 보드 최상단에 이름을 새길 순간이, 이 마지막 선택에 달렸다.',
      entityLabel: '파티원',
      entityNames: party,
      categories: [
        cat('sport', '주특기', 'sport'),
        cat('gem', '등급', 'gem'),
        cat('color', '길드색', 'color'),
        cat('animal', '펫', 'animal'),
        cat('mood', '성향', 'mood'),
      ],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[2], wrongText: wr[2] },
    },
  ],
};
