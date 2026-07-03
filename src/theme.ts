// 밝고 귀여운 파스텔 톤.
export const theme = {
  colors: {
    bg: '#FFF7F2',
    card: '#FFFFFF',
    ink: '#3A3140',
    inkSoft: '#8A7F92',
    line: '#EFE3DA',
    primary: '#FF8FA3', // 코랄 핑크
    primarySoft: '#FFE0E6',
    accent: '#7FB2FF', // 하늘
    accentSoft: '#E4EEFF',
    good: '#67C99A',
    warn: '#FFB454',
    bad: '#FF6B6B',
    lock: '#B9A7D6',
    lockSoft: '#EEE7F7',
    cell: '#FBF4EF',
    cellPicked: '#FFFFFF',
  },
  radius: { sm: 8, md: 14, lg: 22, pill: 999 },
  space: (n: number) => n * 4,
  shadow: {
    shadowColor: '#B79C8C',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
};

// 그룹(색 조 편성) 모드 팔레트. 같은 색 = 같은 조.
export const GROUP_PALETTE = ['#FF8FA3', '#7FB2FF', '#67C99A', '#FFC24B', '#B197FC', '#FF9F68', '#4DD0C4'];

// 맛별 표시용 라벨/아이콘.
export const FLAVOR_META = {
  kind: { label: '착한맛', emoji: '🍼', color: '#9BE3B4' },
  mild: { label: '순한맛', emoji: '🌷', color: '#BFE08A' },
  normal: { label: '보통맛', emoji: '🌶️', color: '#FFC24B' },
  spicy: { label: '매운맛', emoji: '🔥', color: '#FF8A5B' },
  hell: { label: '지옥맛', emoji: '💀', color: '#E5566B' },
} as const;
