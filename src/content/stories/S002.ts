import { Story } from '../types';
import { cat } from '../materialPools';

// 양판소풍 #2 — 재벌집 막내아들의 회귀 경영.
const firms = ['식품', '전자', '건설', '바이오', '엔터', '유통', '반도체'];

const rt = ['미래를 아는 자의 판단이었다.', '주가가 정확히 반응했다.', '회장님이 미소 지었다.'];
const wr = ['이사회가 술렁인다…', '그 판단은 회귀 전과 같다.', '아니야. 미래는 그게 아니었어.'];

export const S002: Story = {
  id: 'S002',
  title: '재벌집 막내의 회귀 경영',
  theme: 'chaebol',
  intro:
    '태어날 때부터 막내라는 이유만으로 무시받았고, 형들의 경영 실패를 지켜보며 그룹이 통째로 무너지는 꼴을 두 눈으로 봤다. 그런데 눈을 떠 보니, 아직 아무것도 망가지지 않은 10년 전이었다. 나는 앞으로 어느 계열사가 흑자를 내고 어디서 배신이 터지는지, 미래를 전부 기억하고 있다.\n\n"이번엔… 전부 내가 지킨다." 하지만 미래를 아는 것만으로는 부족하다. 계열사마다 얽힌 브랜드와 사풍, 주가와 런칭 전략을 하나씩 논리로 꿰어 맞춰, 무너질 곳은 도려내고 살릴 곳은 키워야 한다. 그 끝에서 그룹의 심장이 될 계열사를 찾아내는 것이 이번 생의 목표다.',
  outro:
    '10년 뒤 무너졌어야 할 그룹은, 이번 생엔 정상에 섰다.\n\n"막내가… 다 바꿔놨군." 회장의 마지막 말과 함께, 후계 발표가 시작됐다.',
  cases: [
    {
      order: 1,
      brief: '취임 첫날, 기획실 문을 열었다. 미래의 결말은 알아도, 지금 이 순간 각 계열사가 어떤 얼굴을 하고 있는지는 직접 확인해야 한다. 계열사마다 내건 브랜드와 몸에 밴 사풍, 그리고 대외적으로 내세우는 CI색을 하나씩 짝지어 파악하는 것이 첫 과제다. 미래를 알아도 현재를 모르면 아무 수도 둘 수 없다. 이번 판의 격자를 채워, 계열사들의 밑그림부터 정확히 그려 두어야 한다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [cat('brand', '브랜드', 'brand'), cat('mood', '사풍', 'mood'), cat('color', 'CI색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 2,
      brief: '증권가에서 갓 나온 리포트가 책상에 쌓였다. 나는 이미 안다 — 이 중 하나는 3년 뒤 상장폐지되어 그룹 전체를 끌고 내려간다. 각 계열사의 주가 흐름과 신제품 런칭 요일을 브랜드와 맞물려 대조하면, 겉으로는 멀쩡해 보여도 속이 곪은 계열사가 스스로 정체를 드러낸다. 지금 미리 솎아내지 못하면 그 손실은 고스란히 미래의 빚이 된다. 이번 판의 격자를 채워, 침몰할 배부터 골라내야 한다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [cat('price', '주가', 'price'), cat('day', '런칭요일', 'day'), cat('brand', '브랜드', 'brand')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 3,
      brief: '이번엔 발로 뛰며 사내 분위기를 살폈다. 겉으로는 잘 굴러가는 듯해도, 사풍과 브랜드가 미묘하게 엇박자를 내는 계열사가 있다 — 그 균열이 훗날 대형 위기의 전조가 된다는 걸 회귀자인 나는 안다. 사풍과 브랜드, 런칭요일을 나란히 놓고 대조하면 그 불협화음의 진원지가 드러난다. 이번 판의 격자를 채워, 아직 터지지 않은 시한폭탄이 어디 숨었는지 짚어내야 한다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [cat('mood', '사풍', 'mood'), cat('brand', '브랜드', 'brand'), cat('day', '런칭요일', 'day')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[2], wrongText: wr[2] },
    },
    {
      order: 4,
      brief: 'CI 리브랜딩 회의가 소집됐다. 흔들린 계열사들에 새 옷을 입혀 시장의 신뢰를 되돌릴 차례다. 각 계열사의 CI색을 주가 흐름, 그리고 사풍과 맞물려 배치하면, 어떤 색이 어떤 회사의 반등을 이끌지 계산이 선다. 색 하나, 이미지 하나가 수천억의 시가총액을 움직인다. 이번 판의 격자를 채워, 무너지던 신뢰를 다시 세울 조합을 확정해야 한다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [cat('color', 'CI색', 'color'), cat('price', '주가', 'price'), cat('mood', '사풍', 'mood')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[0], wrongText: wr[0] },
    },
    {
      order: 5,
      brief: '외부 자본이 그룹의 목줄을 노리고 적대적 인수를 걸어왔다. 회귀 전의 나였다면 속수무책으로 당했겠지만, 이번엔 상대의 수를 이미 읽고 있다. 각 계열사의 브랜드와 런칭요일, CI색을 맞물려 반격의 판을 짜면, 어느 계열사를 앞세워 방어선을 칠지가 선명해진다. "이 수는, 네가 몰랐겠지." 이번 판의 격자를 채워, 상대의 공세를 되받아칠 마지막 진형을 완성해야 한다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [cat('brand', '브랜드', 'brand'), cat('day', '런칭요일', 'day'), cat('color', 'CI색', 'color')],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'first' }, rightText: rt[1], wrongText: wr[1] },
    },
    {
      order: 6,
      brief: '후계 발표 전야다. 브랜드와 주가, 사풍과 런칭요일, CI색까지 — 지금껏 짜맞춘 다섯 갈래의 정보를 회장실 탁자 위에 전부 펼친다. 더 채울 격자는 남지 않았다. 완성된 판을 처음부터 끝까지 되짚어, 모든 조건이 맞아떨어지는 단 하나의 계열사, 앞으로 그룹의 심장으로 뛸 그 회사를 지목하라. 무너졌어야 할 그룹의 운명이, 이 마지막 선택에 걸려 있다.',
      entityLabel: '계열사',
      entityNames: firms,
      categories: [
        cat('brand', '브랜드', 'brand'),
        cat('price', '주가', 'price'),
        cat('mood', '사풍', 'mood'),
        cat('day', '런칭요일', 'day'),
        cat('color', 'CI색', 'color'),
      ],
      decision: { prompt: '', derive: { kind: 'valueAtEnd', cat: 0, side: 'last' }, rightText: rt[2], wrongText: wr[2] },
    },
  ],
};
