import { Story } from '../types';
import { cat } from '../materialPools';

const cast = ['곰인형', '로봇군', '팽이양', '블록냥', '풍선새', '기차군', '인형님'];

// 장난감 가게: 사라진 태엽 열쇠.
export const S013: Story = {
  id: 'S013',
  title: '장난감 가게의 태엽 열쇠',
  theme: 'toyshop',
  intro:
    '해가 막 떠오른 장난감 가게의 아침, 곧 아이들이 문 앞에 줄을 설 시간이다. 그런데 가게의 모든 태엽 장난감에 생명을 불어넣는 마법의 태엽 열쇠가 온데간데없이 사라졌다. 이 열쇠가 없으면 어떤 장난감도 움직이지 않아 오늘 장사를 망칠 판이다. 진열칸마다 놓인 장난감들은 저마다 자기는 못 봤다며 시치미를 뗀다.\n\n너는 가게 점원으로서 일곱 개의 진열칸을 하나씩 뒤져야 한다. 각 칸의 색과 모양, 가격표와 브랜드 같은 단서를 논리로 맞춰 나가며, 개점 시간이 되기 전에 태엽 열쇠가 숨어 있는 진열칸을 찾아내자.',
  outro:
    '열쇠는 곰인형 주머니 속에서 새근새근 잠들어 있었다! 열쇠를 돌리자 온 가게의 장난감이 즐겁게 움직였다.',
  cases: [
    {
      order: 1,
      brief: '먼저 일곱 개의 진열칸을 하나씩 살핀다. 어느 칸의 장난감이 무슨 색이고 어떤 모양인지, 가격표는 얼마인지가 첫 실마리다. 태엽을 감는 감개가 어느 칸 뒤에 떨어져 있다는 이야기가 돈다. 격자를 채워 각 칸의 색·모양·가격표를 하나씩 확정하고, 주황색 장난감이 있는 진열칸부터 짚어 보자.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [cat('color', '색', 'color'), cat('shape', '모양', 'shape'), cat('price', '가격표', 'price')],
      decision: {
        prompt: '주황색 장난감이 있는 진열칸은 어디?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 칸 뒤에서 태엽 감개가 나왔다!',
        wrongText: '아무것도 없었다.',
      },
    },
    {
      order: 2,
      brief: '이번엔 가격표를 하나하나 정리한다. 방금 얻은 단서에 더해, 각 칸의 가격과 모양, 브랜드가 새로 드러난다. 어느 가격표 뒷면에는 열쇠 그림이 몰래 그려져 있다고 한다. 격자를 다시 채워 가격과 모양, 브랜드를 맞물리게 하고, 가장 왼쪽 진열칸의 가격표를 특정해 수상한 칸을 좁히자.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [cat('price', '가격표', 'price'), cat('shape', '모양', 'shape'), cat('brand', '브랜드', 'brand')],
      decision: {
        prompt: '가장 왼쪽 진열칸의 가격표는?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'first' },
        rightText: '그 가격표 뒷면에 열쇠 그림이!',
        wrongText: '뒷면은 비어 있었다.',
      },
    },
    {
      order: 3,
      brief: '브랜드별로 나뉜 코너 앞이다. 어느 상자 안엔 열쇠가 눌린 듯한 자국이 남아 있다는 제보가 들어왔다. 브랜드와 색, 모양을 다시 대조하면 열쇠가 스쳐 간 자리가 서서히 드러난다. 범위가 점점 좁아지니 한 칸도 틀리면 안 된다. 격자를 채워 각 칸의 브랜드와 색을 확정하고, 가브랜드 장난감이 놓인 진열칸을 짚어 흔적의 주인을 밝히자.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [cat('brand', '브랜드', 'brand'), cat('color', '색', 'color'), cat('shape', '모양', 'shape')],
      decision: {
        prompt: '가브랜드 장난감이 놓인 진열칸은?',
        derive: { kind: 'entityHavingValue', cat: 0, val: 0 },
        rightText: '그 칸 상자 안에 열쇠 자국이!',
        wrongText: '자국이 없다.',
      },
    },
    {
      order: 4,
      brief: '모양별로 진열한 선반을 살핀다. 둥근 것, 각진 것, 길쭉한 것이 저마다 다른 칸에 놓여 있다. 어느 각진 장난감 모서리엔 열쇠가 스친 흠이 나 있다고 한다. 모양과 가격, 색을 격자에서 맞물리게 채워 남은 칸을 좁히고, 각진 모양 장난감이 있는 진열칸부터 확인하자.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [cat('shape', '모양', 'shape'), cat('price', '가격표', 'price'), cat('color', '색', 'color')],
      decision: {
        prompt: '각진 모양 장난감이 있는 진열칸은? (index 1 모양)',
        derive: { kind: 'entityHavingValue', cat: 0, val: 1 },
        rightText: '그 칸 모서리에 열쇠가 스친 흠이!',
        wrongText: '흠이 없다.',
      },
    },
    {
      order: 5,
      brief: '가게 안쪽 창고까지 들어왔다. 개점 시간이 코앞이라 마음이 급하다. 여기서 열쇠를 감싼 리본이 발견됐으니, 진짜 칸은 정말 코앞이다. 색과 브랜드, 가격표를 격자에서 마지막으로 맞춰 남은 진열칸을 하나로 좁히고, 가장 오른쪽 진열칸의 색을 특정해 리본의 주인을 밝히자.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [cat('color', '색', 'color'), cat('brand', '브랜드', 'brand'), cat('price', '가격표', 'price')],
      decision: {
        prompt: '가장 오른쪽 진열칸의 색은?',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '그 색 칸에서 열쇠를 감싼 리본을 찾았다!',
        wrongText: '리본뿐, 열쇠는 없다.',
      },
    },
    {
      order: 6,
      brief: '드디어 개점 직전. 지금까지 모은 색·모양·가격표·브랜드·분위기의 단서가 하나의 표 위에 모두 모였다. 완성된 격자를 마지막으로 찬찬히 들여다보면, 태엽 열쇠가 숨은 진열칸이 단 하나로 확정된다. 이제 망설이지 말고 열쇠가 있는 진열칸을 지목하라. 문을 열기 전, 마지막 한 수다.',
      entityLabel: '진열칸',
      entityNames: cast,
      categories: [
        cat('color', '색', 'color'),
        cat('shape', '모양', 'shape'),
        cat('price', '가격표', 'price'),
        cat('brand', '브랜드', 'brand'),
        cat('mood', '분위기', 'mood'),
      ],
      decision: {
        prompt: '열쇠는 가장 오른쪽 진열칸의 무슨 색 장난감 속에? (오른쪽 끝 색)',
        derive: { kind: 'valueAtEnd', cat: 0, side: 'last' },
        rightText: '바로 그 색 곰인형 주머니에서 태엽 열쇠를 찾았다!',
        wrongText: '거긴 없었다…',
      },
    },
  ],
};
