import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['에어박스', '하이탑', '슬램군', '덩크양', '레트로씨', '네온님', '클라우드'];

// 스니커즈 창고: 사라진 한정판 한 켤레.
export const S008: Story = {
  id: 'S008',
  title: '한정판 스니커즈를 찾아라',
  theme: 'sneaker',
  intro:
    '천장까지 신발 박스가 쌓인 스니커즈 콜렉터의 창고. 수많은 박스 사이에서, 세상에 몇 켤레 없는 전설의 한정판 한 켤레가 감쪽같이 사라졌다! 콜렉터는 새파랗게 질렸고, 오늘 저녁 친구들에게 자랑하기로 한 약속도 물거품이 될 판이다.\n\n너는 창고에 불려 온 논리반 탐정. 진열된 일곱 박스의 브랜드와 신발색, 박스모양과 가격을 하나하나 논리로 정리하면, 한정판이 어느 박스에 잘못 섞여 들어갔는지 반드시 드러날 것이다. 두근두근 보물찾기를 시작해, 전설의 한 켤레를 다시 콜렉터의 손에 돌려주자.',
  outro:
    '한정판은 사실 클라우드 박스 안에 잘못 담겨 있었다! 콜렉터는 활짝 웃으며, 친구들과 한 켤레씩 신어보며 사진을 찍었다.',
  cases: [
    {
      order: 1,
      brief: '수색은 창고 정면의 진열장에서 시작된다. 박스가 뒤섞여 어느 게 어느 브랜드인지부터 알 수 없는 상태다. 먼저 각 박스의 브랜드와 신발색, 박스모양을 논리 격자에 채워 하나하나 짝지어 보자. 한정판이 붙어 있던 태그 자국은 정리가 끝나야 어느 박스에 남았는지 보이기 시작한다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [cat('brand', '브랜드', 'brand'), cat('color', '신발색', 'color'), cat('shape', '박스모양', 'shape')],
      decision: {
        prompt: '가브랜드 신발이 든 박스는?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 박스 라벨에 한정판 태그 자국이 남아 있었다!',
        wrongText: '엉뚱한 박스였다.',
      },
    },
    {
      order: 2,
      brief: '태그 자국을 쫓아 안쪽 선반으로 향한다. 바닥에 떨어진 신발 끈 하나가, 누군가 박스를 급히 옮겼다는 증거다. 이번엔 각 박스의 신발색과 박스모양, 가격을 논리 격자로 맞춰, 최근 자리를 옮긴 박스의 범위를 좁혀 나가자. 끈 색과 맞아떨어지는 박스를 찾을수록 한정판의 행방이 선명해진다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [cat('color', '신발색', 'color'), cat('shape', '박스모양', 'shape'), cat('price', '가격', 'price')],
      decision: {
        prompt: '가장 왼쪽 박스의 신발색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 색 신발 끈이 바닥에 하나 떨어져 있었다!',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 3,
      brief: '선반 아래에서 거래 장부와 가격표 뭉치를 발견했다. 한정판 영수증이 어느 가격표 아래 숨어 있다는 걸 알아챘다! 각 박스의 가격과 브랜드, 신발색을 논리 격자에 채워, 최근 오간 거래와 값을 하나하나 대조하자. 값이 맞아떨어지는 순간, 한정판이 어떤 경로로 섞여 들어갔는지 실마리가 잡힌다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [cat('price', '가격', 'price'), cat('brand', '브랜드', 'brand'), cat('color', '신발색', 'color')],
      decision: {
        prompt: '2만원 박스는 무엇? (index 1 가격)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 가격표 아래에 한정판 영수증이 숨어 있었다!',
        wrongText: '영수증은 없었다.',
      },
    },
    {
      order: 4,
      brief: '영수증을 따라 창고 가장 깊숙한 구석까지 들어왔다. 모양이 제각각인 박스가 어둠 속에 쌓여 있고, 그중 하나에 한정판 신발 주머니가 들어 있을지 모른다. 각 박스의 박스모양과 가격, 브랜드를 논리 격자로 정리해, 가장 수상한 상자가 어떤 모양인지 정확히 특정하자. 주머니만 찾아도 한정판까지 한 걸음 남는다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [cat('shape', '박스모양', 'shape'), cat('price', '가격', 'price'), cat('brand', '브랜드', 'brand')],
      decision: {
        prompt: '가장 오른쪽 박스의 박스모양은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 모양 박스 안에서 한정판 신발 주머니를 찾았다!',
        wrongText: '빈 박스였다.',
      },
    },
    {
      order: 5,
      brief: '주머니를 손에 넣고 화려한 전시대 앞에 선다. 한정판과 똑같은 로고를 단 브랜드가 이 진열 어딘가에 있다. 각 박스의 브랜드와 신발색, 박스모양을 논리 격자로 맞춰, 한정판과 짝을 이루는 그 브랜드의 박스를 추적하자. 로고가 일치하는 박스를 찾으면 한정판이 숨은 코너가 눈앞에 좁혀진다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [cat('brand', '브랜드', 'brand'), cat('color', '신발색', 'color'), cat('shape', '박스모양', 'shape')],
      decision: {
        prompt: '나브랜드 신발이 든 박스는? (index 1 브랜드)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 브랜드 로고가 한정판과 똑같았다!',
        wrongText: '브랜드가 다르다.',
      },
    },
    {
      order: 6,
      brief: '드디어 마지막 선반 앞이다. 지금까지 모은 태그 자국과 신발 끈, 숨은 영수증, 신발 주머니, 그리고 똑같은 로고까지 모든 단서가 한자리에 모였다. 완성된 논리판을 마지막으로 채워 넣고, 그 위에서 전설의 한정판이 잘못 담긴 브랜드 코너를 직접 지목하라. 네 지목이 맞다면, 사라졌던 한 켤레가 마침내 콜렉터의 품으로 돌아온다.',
      entityLabel: '박스',
      entityNames: cast,
      categories: [
        cat('brand', '브랜드', 'brand'),
        cat('color', '신발색', 'color'),
        cat('shape', '박스모양', 'shape'),
        cat('price', '가격', 'price'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '한정판은 가장 왼쪽 박스의 브랜드 코너에! 그 브랜드는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '바로 그 브랜드 코너에서 전설의 한정판을 되찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
