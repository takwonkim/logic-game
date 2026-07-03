import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Ellipse,
  Path,
  Polygon,
  Line,
  G,
} from 'react-native-svg';

// 테마별 벡터 삽화(SVG). 래스터 에셋 없이 코드로 그려 웹·기기 모두에서 가볍게 동작한다.
// 각 테마 → 팔레트(배경 그라데이션 + 모티프 색) + 모티프(중앙 도형).

type Palette = { bg: [string, string]; fg: string; accent: string; motif: MotifKey };

type MotifKey =
  | 'magnifier'
  | 'bottle'
  | 'shoe'
  | 'planet'
  | 'book'
  | 'cup'
  | 'flower'
  | 'note'
  | 'cake'
  | 'gate'
  | 'gem'
  | 'trophy'
  | 'fish'
  | 'train'
  | 'ferris'
  | 'toy'
  | 'sparkle';

const THEME_ART: Record<string, Palette> = {
  detective: { bg: ['#EDE7F6', '#D7CCF0'], fg: '#5E4B8B', accent: '#B39DDB', motif: 'magnifier' },
  appraiser: { bg: ['#FFF3E0', '#FFE0B2'], fg: '#B0762A', accent: '#FFCC80', motif: 'magnifier' },
  library: { bg: ['#E8F0E3', '#CDE0C4'], fg: '#5B7A4B', accent: '#A5C99A', motif: 'book' },
  school: { bg: ['#E3F2FD', '#BBDEFB'], fg: '#3F72A8', accent: '#90CAF9', motif: 'book' },
  perfume: { bg: ['#FCE4EC', '#F8BBD0'], fg: '#C2185B', accent: '#F48FB1', motif: 'bottle' },
  sneaker: { bg: ['#E0F7FA', '#B2EBF2'], fg: '#00838F', accent: '#80DEEA', motif: 'shoe' },
  space: { bg: ['#E8EAF6', '#C5CAE9'], fg: '#3949AB', accent: '#9FA8DA', motif: 'planet' },
  cafe: { bg: ['#EFEBE9', '#D7CCC8'], fg: '#795548', accent: '#BCAAA4', motif: 'cup' },
  garden: { bg: ['#F1F8E9', '#DCEDC8'], fg: '#689F38', accent: '#C5E1A5', motif: 'flower' },
  orchestra: { bg: ['#FBE9E7', '#FFCCBC'], fg: '#C0492B', accent: '#FFAB91', motif: 'note' },
  toyshop: { bg: ['#FFF8E1', '#FFECB3'], fg: '#E0952A', accent: '#FFE082', motif: 'toy' },
  aquarium: { bg: ['#E0F7FA', '#B2EBF2'], fg: '#0097A7', accent: '#80DEEA', motif: 'fish' },
  bakeoff: { bg: ['#FFF3E0', '#FFE0B2'], fg: '#D9822B', accent: '#FFCC80', motif: 'cake' },
  dessert: { bg: ['#FCE4EC', '#F8BBD0'], fg: '#D81B60', accent: '#F48FB1', motif: 'cake' },
  cooking: { bg: ['#FBE9E7', '#FFCCBC'], fg: '#D84315', accent: '#FFAB91', motif: 'cake' },
  wizardcup: { bg: ['#EDE7F6', '#D1C4E9'], fg: '#5E35B1', accent: '#B39DDB', motif: 'gate' },
  hunter: { bg: ['#ECEFF1', '#CFD8DC'], fg: '#455A64', accent: '#90A4AE', motif: 'gate' },
  magictower: { bg: ['#E8EAF6', '#C5CAE9'], fg: '#3F51B5', accent: '#9FA8DA', motif: 'gate' },
  jewelry: { bg: ['#E0F2F1', '#B2DFDB'], fg: '#00897B', accent: '#80CBC4', motif: 'gem' },
  chaebol: { bg: ['#FFF8E1', '#FFECB3'], fg: '#C9971C', accent: '#FFE082', motif: 'gem' },
  sports: { bg: ['#E3F2FD', '#BBDEFB'], fg: '#1976D2', accent: '#90CAF9', motif: 'trophy' },
  gamer: { bg: ['#EDE7F6', '#D1C4E9'], fg: '#6A3FB5', accent: '#B39DDB', motif: 'trophy' },
  train: { bg: ['#E8F5E9', '#C8E6C9'], fg: '#388E3C', accent: '#A5D6A7', motif: 'train' },
  amusement: { bg: ['#FCE4EC', '#F8BBD0'], fg: '#EC407A', accent: '#F48FB1', motif: 'ferris' },
};

const DEFAULT: Palette = { bg: ['#EDE7F6', '#D7CCF0'], fg: '#7E57C2', accent: '#B39DDB', motif: 'sparkle' };

// 작은 별(반짝임) 하나.
function Star({ x, y, r, fill, opacity }: { x: number; y: number; r: number; fill: string; opacity?: number }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${x + rad * Math.cos(a)},${y + rad * Math.sin(a)}`);
  }
  return <Polygon points={pts.join(' ')} fill={fill} opacity={opacity} />;
}

function Motif({ kind, fg, accent }: { kind: MotifKey; fg: string; accent: string }) {
  switch (kind) {
    case 'magnifier':
      return (
        <G>
          <Circle cx={-8} cy={-8} r={30} fill="#FFFFFF" opacity={0.55} />
          <Circle cx={-8} cy={-8} r={30} fill="none" stroke={fg} strokeWidth={9} />
          <Line x1={13} y1={13} x2={40} y2={40} stroke={fg} strokeWidth={14} strokeLinecap="round" />
        </G>
      );
    case 'bottle':
      return (
        <G>
          <Rect x={-24} y={-8} width={48} height={54} rx={12} fill={fg} />
          <Rect x={-10} y={-34} width={20} height={28} rx={5} fill={fg} />
          <Rect x={-14} y={-46} width={28} height={13} rx={4} fill={accent} />
          <Circle cx={0} cy={20} r={9} fill="#FFFFFF" opacity={0.5} />
        </G>
      );
    case 'shoe':
      return (
        <G>
          <Path
            d="M-42 18 Q-44 -2 -18 -4 L-4 -16 Q4 -22 10 -12 L16 0 Q42 4 44 18 Q44 27 34 27 L-34 27 Q-42 27 -42 18 Z"
            fill={fg}
          />
          <Line x1={-8} y1={-8} x2={-2} y2={2} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <Line x1={4} y1={-10} x2={10} y2={0} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <Rect x={-42} y={24} width={86} height={6} rx={3} fill={accent} />
        </G>
      );
    case 'planet':
      return (
        <G>
          <Circle cx={0} cy={0} r={30} fill={fg} />
          <Circle cx={-10} cy={-8} r={6} fill="#FFFFFF" opacity={0.4} />
          <Circle cx={9} cy={7} r={4} fill="#FFFFFF" opacity={0.35} />
          <G transform="rotate(-22)">
            <Ellipse cx={0} cy={0} rx={48} ry={13} fill="none" stroke={accent} strokeWidth={7} />
          </G>
          <Star x={40} y={-34} r={7} fill={accent} />
          <Star x={-42} y={30} r={5} fill={accent} />
        </G>
      );
    case 'book':
      return (
        <G>
          <Rect x={-36} y={-26} width={34} height={52} rx={4} fill={fg} />
          <Rect x={2} y={-26} width={34} height={52} rx={4} fill={fg} />
          <Rect x={-4} y={-26} width={8} height={52} fill={accent} />
          <Line x1={-30} y1={-12} x2={-8} y2={-12} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
          <Line x1={-30} y1={-2} x2={-8} y2={-2} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
          <Line x1={10} y1={-12} x2={32} y2={-12} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
          <Line x1={10} y1={-2} x2={32} y2={-2} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
        </G>
      );
    case 'cup':
      return (
        <G>
          <Rect x={-26} y={-14} width={44} height={42} rx={9} fill={fg} />
          <Ellipse cx={-4} cy={-14} rx={22} ry={6} fill={accent} />
          <Path d="M18 -4 Q42 -4 42 12 Q42 26 20 24" fill="none" stroke={fg} strokeWidth={8} />
          <Path d="M-12 -26 Q-6 -32 -12 -38" fill="none" stroke={accent} strokeWidth={4} strokeLinecap="round" />
          <Path d="M4 -26 Q10 -32 4 -38" fill="none" stroke={accent} strokeWidth={4} strokeLinecap="round" />
        </G>
      );
    case 'flower':
      return (
        <G>
          <Rect x={-3} y={0} width={6} height={40} rx={3} fill={accent} />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const a = (deg * Math.PI) / 180;
            return <Circle key={deg} cx={20 * Math.cos(a)} cy={20 * Math.sin(a) - 6} r={13} fill={fg} />;
          })}
          <Circle cx={0} cy={-6} r={12} fill={accent} />
        </G>
      );
    case 'note':
      return (
        <G>
          <Ellipse cx={-18} cy={28} rx={14} ry={10} fill={fg} />
          <Ellipse cx={18} cy={22} rx={14} ry={10} fill={fg} />
          <Rect x={-8} y={-26} width={6} height={56} fill={fg} />
          <Rect x={28} y={-32} width={6} height={56} fill={fg} />
          <Path d="M-8 -26 L34 -32 L34 -18 L-8 -12 Z" fill={fg} />
        </G>
      );
    case 'cake':
      return (
        <G>
          <Ellipse cx={0} cy={30} rx={44} ry={8} fill={accent} />
          <Rect x={-34} y={2} width={68} height={28} rx={6} fill={fg} />
          <Rect x={-34} y={-12} width={68} height={18} rx={6} fill={accent} />
          <Rect x={-3} y={-30} width={6} height={18} rx={2} fill={fg} />
          <Circle cx={0} cy={-34} r={5} fill="#FFB300" />
          <Path d="M-16 -12 Q-8 -2 0 -12 Q8 -2 16 -12 Q24 -2 32 -12" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
        </G>
      );
    case 'gate':
      return (
        <G>
          <Path d="M-32 42 L-32 -6 A32 30 0 0 1 32 -6 L32 42 Z" fill={fg} />
          <Path d="M-20 42 L-20 -2 A20 20 0 0 1 20 -2 L20 42 Z" fill={accent} />
          <Star x={0} y={8} r={9} fill="#FFFFFF" />
          <Star x={-38} y={-20} r={6} fill={fg} />
          <Star x={40} y={-14} r={5} fill={fg} />
        </G>
      );
    case 'gem':
      return (
        <G>
          <Polygon points="-30,-8 -16,-26 16,-26 30,-8 0,34" fill={fg} />
          <Polygon points="-30,-8 -16,-26 -8,-8 0,34" fill={accent} opacity={0.85} />
          <Polygon points="-16,-26 16,-26 8,-8 -8,-8" fill="#FFFFFF" opacity={0.5} />
          <Line x1={-30} y1={-8} x2={30} y2={-8} stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
        </G>
      );
    case 'trophy':
      return (
        <G>
          <Path d="M-24 -30 L24 -30 L20 -2 Q0 16 -20 -2 Z" fill={fg} />
          <Path d="M-24 -24 Q-42 -24 -42 -8 Q-42 4 -24 4" fill="none" stroke={fg} strokeWidth={6} />
          <Path d="M24 -24 Q42 -24 42 -8 Q42 4 24 4" fill="none" stroke={fg} strokeWidth={6} />
          <Rect x={-6} y={12} width={12} height={16} fill={accent} />
          <Rect x={-22} y={26} width={44} height={10} rx={3} fill={fg} />
          <Star x={0} y={-16} r={9} fill="#FFFFFF" opacity={0.7} />
        </G>
      );
    case 'fish':
      return (
        <G>
          <Ellipse cx={0} cy={0} rx={34} ry={22} fill={fg} />
          <Polygon points="28,0 52,-18 52,18" fill={accent} />
          <Circle cx={-16} cy={-4} r={6} fill="#FFFFFF" />
          <Circle cx={-16} cy={-4} r={3} fill="#333333" />
          <Path d="M-6 6 Q6 14 20 6" fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.6} />
          <Circle cx={40} cy={-30} r={4} fill={accent} />
          <Circle cx={30} cy={-38} r={3} fill={accent} />
        </G>
      );
    case 'train':
      return (
        <G>
          <Rect x={-38} y={-16} width={64} height={34} rx={7} fill={fg} />
          <Rect x={-14} y={-30} width={40} height={16} rx={4} fill={accent} />
          <Rect x={-30} y={-32} width={12} height={18} rx={3} fill={fg} />
          <Circle cx={2} cy={-4} r={9} fill="#FFFFFF" opacity={0.85} />
          <Circle cx={-22} cy={24} r={8} fill={accent} />
          <Circle cx={10} cy={24} r={8} fill={accent} />
          <Rect x={26} y={2} width={12} height={10} rx={2} fill={accent} />
        </G>
      );
    case 'ferris':
      return (
        <G>
          <Polygon points="0,6 -26,44 26,44" fill={accent} />
          <Circle cx={0} cy={0} r={38} fill="none" stroke={fg} strokeWidth={5} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const a = (deg * Math.PI) / 180;
            return <Line key={deg} x1={0} y1={0} x2={38 * Math.cos(a)} y2={38 * Math.sin(a)} stroke={fg} strokeWidth={3} />;
          })}
          {[0, 90, 180, 270].map((deg) => {
            const a = (deg * Math.PI) / 180;
            return <Rect key={deg} x={38 * Math.cos(a) - 6} y={38 * Math.sin(a) - 6} width={12} height={12} rx={3} fill={fg} />;
          })}
          <Circle cx={0} cy={0} r={7} fill={fg} />
        </G>
      );
    case 'toy':
      return (
        <G>
          <Rect x={-30} y={8} width={30} height={26} rx={5} fill={fg} />
          <Rect x={4} y={8} width={26} height={26} rx={5} fill={accent} />
          <Rect x={-16} y={-20} width={30} height={26} rx={5} fill={accent} />
          <Circle cx={-1} cy={-7} r={7} fill="#FFFFFF" opacity={0.7} />
          <Star x={26} y={-18} r={9} fill={fg} />
        </G>
      );
    case 'sparkle':
    default:
      return (
        <G>
          <Star x={0} y={0} r={30} fill={fg} />
          <Star x={-38} y={-24} r={10} fill={accent} />
          <Star x={40} y={22} r={13} fill={accent} />
        </G>
      );
  }
}

export function SceneArt({ theme, height = 150 }: { theme?: string; height?: number }) {
  const p = (theme && THEME_ART[theme]) || DEFAULT;
  return (
    <Svg width="100%" height={height} viewBox="0 0 300 150">
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={p.bg[0]} />
          <Stop offset="1" stopColor={p.bg[1]} />
        </LinearGradient>
      </Defs>
      <Rect x={6} y={6} width={288} height={138} rx={22} fill="url(#bg)" />
      {/* 은은한 배경 점 */}
      <Circle cx={40} cy={34} r={10} fill={p.accent} opacity={0.35} />
      <Circle cx={262} cy={116} r={14} fill={p.accent} opacity={0.3} />
      <Circle cx={250} cy={30} r={6} fill={p.accent} opacity={0.4} />
      <Circle cx={54} cy={118} r={7} fill={p.accent} opacity={0.35} />
      <G transform="translate(150, 74)">
        <Motif kind={p.motif} fg={p.fg} accent={p.accent} />
      </G>
    </Svg>
  );
}
