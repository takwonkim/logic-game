import { Story } from '../types';
import { cat } from '../materialPools';

const riders = ['토끼승객', '너구리씨', '올빼미님', '수달양', '고슴군', '다람쥐냥', '두더지형'];

// 기차 여행: 사라진 여행 가방.
export const S015: Story = {
  id: 'S015',
  title: '밤기차의 사라진 가방',
  theme: 'train',
  intro:
    '어둠을 가르며 달리는 한밤중의 밤기차, 객실마다 노란 등불이 흔들리고 창밖으로는 별빛만 스쳐 간다. 그런데 한 승객의 소중한 여행 가방 하나가 감쪽같이 사라졌다. 종착역까지는 아직 멀고, 가방은 이 열차 어딘가에 분명히 있을 것이다. 일곱 객실의 승객들은 저마다 자기는 모르는 일이라며 술렁인다.\n\n너는 야간 승무원으로서 객실을 하나씩 돌아봐야 한다. 각 객실의 단짝동물과 음료, 가방색과 탑승요일 같은 단서를 논리로 맞춰 나가며, 종착역에 닿기 전에 사라진 가방이 실려 있는 자리를 찾아내자.',
  outro:
    '가방은 옆 객실 짐칸에 잘못 실려 있었을 뿐. 잠결에 승무원이 자리를 헷갈린 것이었다. 다들 안도하며 창밖 별빛을 바라보았다.',
  cases: [
    {
      order: 1,
      brief: '먼저 일곱 객실을 하나씩 돌며 점검한다. 각 승객이 어떤 단짝동물과 함께 탔고 무슨 음료를 손에 들었는지, 가방색은 무엇인지가 첫 실마리다. 어느 객실 바닥엔 짐칸 열쇠가 떨어져 있다고 한다. 격자를 채워 각 객실의 단짝동물·음료·가방색을 하나씩 확정하고, 고양이와 함께 탄 객실부터 짚어 보자.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [cat('animal', '단짝동물', 'animal'), cat('drink', '음료', 'drink'), cat('color', '가방색', 'color')],
      decision: {
        prompt: '고양이와 함께 탄 객실은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 객실 바닥에 짐칸 열쇠가 떨어져 있었다!',
        wrongText: '엉뚱한 객실이었다.',
      },
    },
    {
      order: 2,
      brief: '흔들리는 식당칸으로 자리를 옮긴다. 방금 주운 짐칸 열쇠에 더해, 승객들의 음료와 가방색, 탑승요일이 새로 드러난다. 어느 잔 밑에서 찢어진 짐표 조각이 나왔다고 한다. 격자를 다시 채워 음료와 가방색, 탑승요일을 맞물리게 하고, 가장 왼쪽 객실의 음료를 특정해 열쇠의 주인을 좁히자.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [cat('drink', '음료', 'drink'), cat('color', '가방색', 'color'), cat('day', '탑승요일', 'day')],
      decision: {
        prompt: '가장 왼쪽 객실의 음료는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 잔 밑에서 짐표 조각이 나왔다.',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '승무원실의 승차 명부를 펼쳐 든다. 누가 무슨 요일에 탔고 무슨 색 가방을 맡겼는지, 출발할 때 날씨는 어땠는지가 적혀 있다. 그런데 월요일 표에는 짐칸 도장이 두 번이나 찍혀 있다고 한다. 요일과 가방색, 출발날씨를 격자에서 맞물리게 채워 저마다의 알리바이를 확인하고, 월요일에 탑승한 객실부터 짚어 보자.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [cat('day', '탑승요일', 'day'), cat('color', '가방색', 'color'), cat('weather', '출발날씨', 'weather')],
      decision: {
        prompt: '월요일에 탑승한 객실은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '월요일 표에 짐칸 도장이 두 번 찍혀 있었다!',
        wrongText: '도장은 하나뿐이었다.',
      },
    },
    {
      order: 4,
      brief: '유리 천장이 트인 전망칸까지 왔다. 별빛 아래에서 짐표들을 다시 살핀다. 어느 짐표엔 원래 객실이 아닌 다른 객실 번호가 적혀 있다고 한다. 범위가 점점 좁아지니 한 칸도 틀리면 안 된다. 출발날씨와 요일, 음료를 격자에서 맞물리게 채워 수상한 짐표를 특정하고, 가장 오른쪽 객실의 출발날씨부터 확인하자.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [cat('weather', '출발날씨', 'weather'), cat('day', '탑승요일', 'day'), cat('drink', '음료', 'drink')],
      decision: {
        prompt: '가장 오른쪽 객실의 출발날씨는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 날씨의 짐표에 다른 객실 번호가 적혀 있었다!',
        wrongText: '번호가 맞았다.',
      },
    },
    {
      order: 5,
      brief: '조용한 침대칸까지 들어왔다. 종착역이 코앞이라 시간이 얼마 없다. 어느 승객의 이름표가 사라진 가방 손잡이의 이름표와 똑같다는 결정적 단서가 나왔으니, 원주인은 정말 코앞이다. 단짝동물과 음료, 출발날씨의 조합을 격자에서 맞춰 남은 자리를 좁히고, 강아지와 함께 탄 객실부터 짚어 가방의 진짜 주인을 밝히자.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [cat('animal', '단짝동물', 'animal'), cat('drink', '음료', 'drink'), cat('weather', '출발날씨', 'weather')],
      decision: {
        prompt: '강아지와 함께 탄 객실은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 승객의 이름표가 사라진 가방 손잡이와 같았다!',
        wrongText: '이름표가 달랐다.',
      },
    },
    {
      order: 6,
      brief: '드디어 종착역이 다가온다. 지금까지 모은 단짝동물·음료·가방색·탑승요일·분위기의 단서가 하나의 표 위에 모두 모였다. 완성된 격자를 마지막으로 찬찬히 들여다보면, 가방이 실린 자리가 단 하나로 확정된다. 이제 망설이지 말고 가방이 실린 자리를 지목하라. 기차가 멈추기 전, 마지막 한 수다.',
      entityLabel: '객실',
      entityNames: riders,
      categories: [
        cat('animal', '단짝동물', 'animal'),
        cat('drink', '음료', 'drink'),
        cat('color', '가방색', 'color'),
        cat('day', '탑승요일', 'day'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '가방은 가장 오른쪽 객실의 무엇 옆에? (오른쪽 끝 단짝동물)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 동물 자리 위 짐칸에서 가방을 찾았다!',
        wrongText: '거긴 비어 있었다…',
      },
    },
  ],
};
