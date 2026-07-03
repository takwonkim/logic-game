import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['바이올린곰', '첼로냥', '플룻양', '호른군', '팀파새', '하프님', '클라리군'];

// 오케스트라: 사라진 지휘봉.
export const S011: Story = {
  id: 'S011',
  title: '사라진 지휘봉',
  theme: 'orchestra',
  intro:
    '막이 오르기 직전의 대극장, 관객석은 이미 가득 찼고 조명은 무대를 환하게 비춘다. 그런데 지휘대 위에 놓여 있어야 할 지휘자의 소중한 지휘봉이 감쪽같이 사라졌다. 이 지휘봉이 없으면 오늘의 연주는 시작조차 할 수 없다. 단원들은 저마다 자기 자리에서 악기를 든 채 술렁이고, 지휘자는 새파랗게 질려 있다.\n\n너는 무대감독으로서 일곱 자리에 앉은 단원들을 하나하나 살펴야 한다. 각 자리의 악기와 기분, 의상색과 연습요일 같은 단서를 논리로 맞춰 나가며, 개막 벨이 울리기 전에 지휘봉이 숨어 있는 자리를 찾아내자.',
  outro:
    '지휘봉은 커튼 주름 사이에 살포시 끼어 있었다. 바람에 날려간 것! 모두 자리에 앉아 완벽한 연주를 시작했다.',
  cases: [
    {
      order: 1,
      brief: '먼저 무대 위 일곱 자리를 눈으로 훑는다. 어느 자리의 단원이 어떤 악기를 들고 있고, 지금 어떤 기분인지, 무슨 색 의상을 입었는지가 첫 실마리다. 지휘봉을 마지막으로 만진 사람은 분명 이 무대 위 어딘가에 있다. 격자를 채워 각 자리의 악기·기분·의상색을 하나씩 확정하고, 바이올린을 든 자리부터 짚어 보자.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [cat('instrument', '악기', 'instrument'), cat('mood', '기분', 'mood'), cat('color', '의상색', 'color')],
      decision: {
        prompt: '바이올린을 든 자리는 어디?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 자리 악보대 아래에 지휘봉 케이스가!',
        wrongText: '케이스는 비어 있었다.',
      },
    },
    {
      order: 2,
      brief: '리허설실로 자리를 옮긴다. 방금 무대에서 얻은 단서에 더해, 단원들이 리허설 때 입었던 의상색과 그날의 기분, 연습요일이 새로 드러난다. 지휘봉 실밥이 어느 옷깃엔가 남아 있다는 제보가 들어왔다. 격자를 다시 채워 의상색과 기분, 연습요일을 맞물리게 하고, 가장 왼쪽 자리의 의상색을 정확히 특정해 수상한 자리를 좁히자.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [cat('color', '의상색', 'color'), cat('mood', '기분', 'mood'), cat('day', '연습요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 자리의 의상색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 옷깃에서 지휘봉 실밥을 찾았다!',
        wrongText: '실밥이 없다.',
      },
    },
    {
      order: 3,
      brief: '이번엔 악기 창고다. 여기엔 지휘봉이 잠깐 놓였다는 건반 위 자국이 남아 있다. 악기와 의상색, 기분을 다시 대조하면 지휘봉을 마지막으로 만진 사람이 서서히 윤곽을 드러낸다. 용의 범위가 점점 좁아지는 만큼 실수는 치명적이다. 격자를 채워 각 자리의 악기와 의상색을 확정하고, 피아노 앞에 앉은 자리를 짚어 자국의 주인을 밝히자.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [cat('instrument', '악기', 'instrument'), cat('color', '의상색', 'color'), cat('mood', '기분', 'mood')],
      decision: {
        prompt: '피아노 앞에 앉은 자리는? (index 1 악기)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 자리 건반 위에 지휘봉 자국이!',
        wrongText: '자국이 없다.',
      },
    },
    {
      order: 4,
      brief: '단원들의 연습 일지를 펼쳐 든다. 누가 어느 요일에 연습했고 그날 기분이 어땠는지가 촘촘히 적혀 있다. 그 가운데 지휘봉을 빌려 갔다는 메모가 딱 한 줄 숨어 있다고 한다. 요일과 기분, 의상색을 격자에서 맞물리게 채워 지휘봉이 옮겨진 날을 특정하고, 월요일에 연습한 자리부터 확인하자.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [cat('day', '연습요일', 'day'), cat('mood', '기분', 'mood'), cat('color', '의상색', 'color')],
      decision: {
        prompt: '월요일에 연습한 자리는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 일지에 지휘봉을 빌린 메모가!',
        wrongText: '메모가 없다.',
      },
    },
    {
      order: 5,
      brief: '무대 뒤 어두운 통로까지 왔다. 개막 벨이 코앞이라 시간이 얼마 없다. 여기서 지휘봉을 감싼 손수건이 발견됐으니, 진짜 자리는 정말 코앞이다. 기분과 악기, 연습요일을 격자에서 마지막으로 맞춰 남은 자리를 하나로 좁히고, 가장 오른쪽 자리의 기분을 특정해 손수건의 주인을 밝히자.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [cat('mood', '기분', 'mood'), cat('instrument', '악기', 'instrument'), cat('day', '연습요일', 'day')],
      decision: {
        prompt: '가장 오른쪽 자리의 기분은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 자리에서 지휘봉을 감싼 손수건을 찾았다!',
        wrongText: '손수건뿐, 지휘봉은 없다.',
      },
    },
    {
      order: 6,
      brief: '드디어 개막 직전. 지금까지 모은 악기·기분·의상색·연습요일·장식보석의 단서가 하나의 표 위에 모두 모였다. 완성된 격자를 마지막으로 찬찬히 들여다보면, 지휘봉이 숨은 자리가 단 하나로 확정된다. 이제 망설이지 말고 지휘봉이 있는 자리를 지목하라. 벨이 울리기 전, 마지막 한 수다.',
      entityLabel: '자리',
      entityNames: cast,
      categories: [
        cat('instrument', '악기', 'instrument'),
        cat('mood', '기분', 'mood'),
        cat('color', '의상색', 'color'),
        cat('day', '연습요일', 'day'),
        cat('gem', '장식보석', 'gem'),
      ],
      decision: {
        prompt: '지휘봉은 가장 오른쪽 자리의 무슨 악기 옆에? (오른쪽 끝 악기)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 악기 케이스 안에서 지휘봉을 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
