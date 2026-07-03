import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['해마곰', '문어냥', '거북양', '불가사군', '가오리새', '복어님', '고래군'];

// 아쿠아리움: 사라진 반짝이 진주.
export const S012: Story = {
  id: 'S012',
  title: '아쿠아리움의 반짝이 진주',
  theme: 'aquarium',
  intro:
    '문 닫은 밤의 아쿠아리움, 푸른 조명만이 물결 위로 어른거린다. 아쿠아리움 최고의 자랑거리인 반짝이 진주가 밤사이 감쪽같이 사라졌다. 아침이면 손님들이 몰려올 텐데, 진주가 없으면 큰일이다. 수조마다 사는 바다 친구들은 저마다 자기는 모르는 일이라며 술렁인다.\n\n너는 밤 당직 사육사로서 일곱 개의 수조를 하나씩 살펴야 한다. 각 수조의 물빛과 날씨 기분, 장식보석과 청소요일 같은 단서를 논리로 맞춰 나가며, 날이 밝기 전에 반짝이 진주가 숨어 있는 수조를 찾아내자.',
  outro:
    '진주는 조개 친구가 소중히 품고 있던 것! 오해가 풀리고, 모두 수조를 반짝이 물결로 가득 채웠다.',
  cases: [
    {
      order: 1,
      brief: '먼저 일곱 개의 수조를 하나씩 들여다본다. 각 수조가 어떤 물빛으로 빛나는지, 수조 안 날씨는 어떤지, 친구들의 기분은 어떤지가 첫 실마리다. 진주 케이스가 어느 수조 바닥에 가라앉아 있다는 이야기가 돈다. 격자를 채워 각 수조의 물빛·날씨·기분을 하나씩 확정하고, 빨강 물빛 수조부터 짚어 보자.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [cat('color', '물빛', 'color'), cat('weather', '수조날씨', 'weather'), cat('mood', '기분', 'mood')],
      decision: {
        prompt: '빨강 물빛 수조는 어디?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 수조 바닥에서 진주 케이스가!',
        wrongText: '케이스는 비어 있었다.',
      },
    },
    {
      order: 2,
      brief: '어두운 관람 통로를 따라 걸으며 유리 너머를 살핀다. 방금 얻은 단서에 더해, 수조마다 날씨와 기분, 장식보석이 새로 드러난다. 어느 수조 유리에는 진주를 옮길 때 튄 듯한 물방울 자국이 남아 있다고 한다. 격자를 다시 채워 날씨와 기분, 장식보석을 맞물리게 하고, 가장 왼쪽 수조의 날씨를 특정해 수상한 수조를 좁히자.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [cat('weather', '수조날씨', 'weather'), cat('mood', '기분', 'mood'), cat('gem', '장식보석', 'gem')],
      decision: {
        prompt: '가장 왼쪽 수조의 날씨는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 날씨 수조 유리에 물방울 자국이!',
        wrongText: '자국이 없다.',
      },
    },
    {
      order: 3,
      brief: '수조들 사이의 보석 진열장 앞이다. 진주가 굴러갈 때 남긴 자국이 어느 장식보석 옆에 있다는 제보가 들어왔다. 장식보석과 물빛, 청소요일을 다시 대조하면 진주의 이동 경로가 서서히 드러난다. 범위가 점점 좁아지니 한 칸도 틀리면 안 된다. 격자를 채워 각 수조의 보석과 물빛을 확정하고, 사파이어로 장식한 수조를 짚어 흔적의 주인을 밝히자.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [cat('gem', '장식보석', 'gem'), cat('color', '물빛', 'color'), cat('day', '청소요일', 'day')],
      decision: {
        prompt: '사파이어로 장식한 수조는? (index 1 보석)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 보석 옆에 진주가 굴러간 자국이!',
        wrongText: '자국이 없다.',
      },
    },
    {
      order: 4,
      brief: '사육사실의 청소 일지를 펼쳐 든다. 어느 수조를 무슨 요일에 청소했고 그날 친구들 기분이 어땠는지가 빼곡히 적혀 있다. 그 가운데 진주를 다른 수조로 옮겼다는 메모가 딱 한 줄 숨어 있다고 한다. 청소요일과 기분, 날씨를 격자에서 맞물리게 채워 진주가 옮겨진 날을 특정하고, 가장 오른쪽 수조의 청소 요일부터 확인하자.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [cat('day', '청소요일', 'day'), cat('mood', '기분', 'mood'), cat('weather', '수조날씨', 'weather')],
      decision: {
        prompt: '가장 오른쪽 수조의 청소 요일은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그날 일지에 진주를 옮긴 메모가!',
        wrongText: '메모가 없다.',
      },
    },
    {
      order: 5,
      brief: '가장 깊은 심해 구역까지 내려왔다. 여기서 진주를 감싼 듯한 해초가 발견됐으니, 진짜 수조는 정말 코앞이다. 어둠 속에서 친구들의 설레는 기분과 물빛, 장식보석이 마지막 단서를 내어 준다. 기분과 물빛을 격자에서 맞물리게 채워 남은 수조를 하나로 좁히고, 설렘 기분의 수조를 특정해 해초의 주인을 밝히자.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [cat('mood', '기분', 'mood'), cat('color', '물빛', 'color'), cat('gem', '장식보석', 'gem')],
      decision: {
        prompt: '설렘 기분의 수조는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 수조에서 진주를 감싼 해초를 찾았다!',
        wrongText: '해초뿐, 진주는 없다.',
      },
    },
    {
      order: 6,
      brief: '드디어 한밤의 대수조 앞이다. 지금까지 모은 물빛·날씨·기분·장식보석·청소요일의 단서가 하나의 표 위에 모두 모였다. 완성된 격자를 마지막으로 찬찬히 들여다보면, 진주가 숨은 수조가 단 하나로 확정된다. 이제 망설이지 말고 진주가 있는 수조를 지목하라. 날이 밝기 전, 마지막 한 수다.',
      entityLabel: '수조',
      entityNames: cast,
      categories: [
        cat('color', '물빛', 'color'),
        cat('weather', '수조날씨', 'weather'),
        cat('mood', '기분', 'mood'),
        cat('gem', '장식보석', 'gem'),
        cat('day', '청소요일', 'day'),
      ],
      decision: {
        prompt: '진주는 가장 왼쪽 수조의 무슨 물빛 속에? (왼쪽 끝 물빛)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '바로 그 물빛 조개 속에서 진주를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
