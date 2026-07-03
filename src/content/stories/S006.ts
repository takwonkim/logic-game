import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['합창부', '미술부', '과학부', '요리부', '연극부', '밴드부', '댄스부'];

// 별빛 학교 축제: 사라진 우승 트로피.
export const S006: Story = {
  id: 'S006',
  title: '학교 축제와 사라진 트로피',
  theme: 'school',
  intro:
    '일 년에 단 하루뿐인 별빛 학교 축제날. 운동장 가득 부스가 늘어서고 풍선과 폭죽으로 온 학교가 들썩이는데, 시상식 직전 우승 동아리에게 줄 반짝 트로피가 감쪽같이 사라졌다! 시상식은 코앞이고 학생들은 술렁이기 시작한다.\n\n너는 축제 진행을 맡은 논리반 탐정. 일곱 동아리의 부스와 종목, 간식과 준비 일정을 하나하나 논리로 정리하면, 트로피가 어디로 갔는지 반드시 드러날 것이다. 시상식이 시작되기 전에 트로피를 되찾아, 왁자지껄 즐거운 축제를 무사히 마무리하자.',
  outro:
    '트로피는 사실 밴드부가 무대 뒤에 고이 모셔두고 깜빡한 것! 오해가 풀리자 모두 함께 폭죽을 터뜨리며 축제를 즐겼다.',
  cases: [
    {
      order: 1,
      brief: '축제의 시작은 왁자지껄한 부스 거리다. 일곱 동아리가 저마다 체험종목을 열고 간식을 팔며 손님을 부르고 있다. 먼저 각 동아리가 어떤 종목을 열었고, 어떤 간식을 팔며, 부스색이 무엇인지 논리 격자를 채워 하나하나 맞춰 보자. 첫 단추가 어긋나면 뒤가 다 꼬이니, 이번 판을 꼼꼼히 정리해 두는 게 중요하다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [cat('sport', '체험종목', 'sport'), cat('dessert', '판매간식', 'dessert'), cat('color', '부스색', 'color')],
      decision: {
        prompt: '축구 체험을 연 동아리는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 부스 근처에서 트로피 리본 조각을 주웠다!',
        wrongText: '엉뚱한 부스였다.',
      },
    },
    {
      order: 2,
      brief: '리본 조각을 주운 뒤 발길은 간식 코너로 이어진다. 트로피 반짝이가 묻은 포장지가 어느 부스에서 나왔다는 제보가 들어왔다! 이번엔 각 동아리의 간식과 부스색, 그리고 준비요일을 논리 격자에 채워, 그 반짝이가 묻은 목격 동아리의 범위를 좁혀 나가자. 단서가 하나 늘 때마다 트로피에 조금씩 가까워진다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [cat('dessert', '판매간식', 'dessert'), cat('color', '부스색', 'color'), cat('day', '준비요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 동아리가 판 간식은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 간식 포장지에 트로피 반짝이가 묻어 있었다!',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '진행 본부에 붙은 준비 일정표를 손에 넣었다. 누군가 급하게 지운 자국이 있다는 소문이 돌자 동아리들의 알리바이가 흔들리기 시작한다. 각 동아리의 준비요일과 체험종목, 부스색을 논리 격자로 맞춰, 어느 동아리가 언제 무엇을 준비했는지 확실히 밝혀내자. 시상식까지 남은 시간이 점점 줄어든다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [cat('day', '준비요일', 'day'), cat('sport', '체험종목', 'sport'), cat('color', '부스색', 'color')],
      decision: {
        prompt: '화요일에 준비한 동아리는? (index 1 요일)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그날 일정표에 급하게 지운 자국이 있었다!',
        wrongText: '일정표는 멀쩡했다.',
      },
    },
    {
      order: 4,
      brief: '단서를 쫓아 무대 뒤로 숨어들자, 색색의 상자가 어지럽게 쌓여 있다. 이 중 하나에 트로피 받침대가 들어 있을지도 모른다. 각 동아리의 부스색과 준비요일, 체험종목을 논리 격자에 채워, 가장 수상한 상자가 어느 색인지 정확히 특정하자. 받침대만 찾아도 트로피의 위치가 성큼 좁혀진다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [cat('color', '부스색', 'color'), cat('day', '준비요일', 'day'), cat('sport', '체험종목', 'sport')],
      decision: {
        prompt: '가장 오른쪽 상자의 부스색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 색 상자 안에 트로피 받침대가 있었다!',
        wrongText: '빈 상자였다.',
      },
    },
    {
      order: 5,
      brief: '무대 뒤에서 받침대를 찾자 이제 열쇠가 문제다. 공연장으로 자리를 옮기니 여러 동아리가 악기를 들고 리허설 중이다. 각 동아리의 공연악기와 체험종목, 준비요일을 논리 격자로 정리해, 트로피 상자 열쇠를 쥔 동아리의 마지막 동선을 추적하자. 열쇠만 손에 넣으면 상자를 열 수 있다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [cat('instrument', '공연악기', 'instrument'), cat('sport', '체험종목', 'sport'), cat('day', '준비요일', 'day')],
      decision: {
        prompt: '바이올린으로 공연한 동아리는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 무대 뒤에서 트로피 상자 열쇠를 찾았다!',
        wrongText: '악기가 맞지 않는다.',
      },
    },
    {
      order: 6,
      brief: '드디어 시상식이 시작되고 모두의 눈이 무대로 쏠린다. 지금까지 모은 리본 조각, 반짝이 포장지, 지워진 일정, 받침대, 그리고 열쇠까지 모든 단서가 한자리에 모였다. 완성된 논리판을 마지막으로 채워 넣고, 그 위에서 트로피가 놓인 자리를 직접 지목하라. 네 지목이 맞다면, 사라졌던 반짝 트로피가 모두의 앞에 다시 나타날 것이다.',
      entityLabel: '동아리',
      entityNames: cast,
      categories: [
        cat('instrument', '공연악기', 'instrument'),
        cat('sport', '체험종목', 'sport'),
        cat('dessert', '판매간식', 'dessert'),
        cat('color', '부스색', 'color'),
        cat('mood', '부스분위기', 'mood'),
      ],
      decision: {
        prompt: '트로피는 가장 왼쪽 동아리의 공연악기 옆에! 그 악기는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '바로 그 악기 옆에서 반짝 트로피를 되찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
