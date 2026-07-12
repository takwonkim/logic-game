import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Animated,
  GestureResponderEvent,
} from 'react-native';
import { useGame } from '../state/gameStore';
import { theme } from '../theme';

type CatVal = { name: string; icon: string };

// 한 칸(슬롯). 값이 새로 채워지면(빈 칸→값) 살짝 팝(scale) 애니메이션.
// compact=true 면 라벨을 숨기고 정사각형에 가깝게 — 정렬 그리드 뷰에서 재사용한다.
function Slot({
  val,
  isLocked,
  isSel,
  marks,
  values,
  label,
  entityName,
  onPress,
  compact,
  linkColor,
}: {
  val: number | null;
  isLocked: boolean;
  isSel: boolean;
  marks: boolean[];
  values: CatVal[];
  label: string;
  entityName: string;
  onPress: (e: GestureResponderEvent) => void;
  compact?: boolean;
  linkColor?: string; // 같은 값 그룹 테두리 색(있으면 표시)
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const prev = useRef<number | null>(val);
  useEffect(() => {
    if (prev.current === null && val !== null) {
      scale.setValue(0.5);
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5, tension: 160 }).start();
    }
    prev.current = val;
  }, [val]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isLocked, selected: isSel }}
      accessibilityLabel={`${entityName} ${label}: ${
        val !== null ? values[val].name : isLocked ? '잠김' : '비어 있음'
      }`}
      style={[
        styles.slot,
        compact && styles.slotCompact,
        isLocked && styles.slotLocked,
        linkColor && { borderColor: linkColor, borderWidth: 3 },
        isSel && styles.slotSel,
      ]}
    >
      {!compact && (
        <Text style={styles.slotLabel} numberOfLines={1}>
          {label}
        </Text>
      )}
      {val !== null ? (
        <Animated.View style={[compact ? styles.slotValueCol : styles.slotValue, { transform: [{ scale }] }]}>
          <Text style={styles.slotIcon}>{values[val].icon}</Text>
          <Text style={[styles.slotName, compact && styles.slotNameCompact]} numberOfLines={1}>
            {values[val].name}
          </Text>
        </Animated.View>
      ) : marks.some(Boolean) ? (
        <View style={[styles.memoWrap, compact && styles.memoWrapCompact]}>
          {marks.map((on, v) =>
            on ? (
              <Text key={v} style={styles.memoDot}>
                {values[v].icon}
              </Text>
            ) : null
          )}
        </View>
      ) : (
        <Text style={styles.empty}>?</Text>
      )}
      {isLocked && <Text style={styles.lockBadge}>🔒</Text>}
    </Pressable>
  );
}

const CARD_W = 128;
const AV_COLORS = ['#FFB3C1', '#A0D8EF', '#C3F0CA', '#FFE08A', '#D5C6F0', '#FFC4A3', '#B5EAD7'];
// 같은 값 그룹 테두리 색(그룹마다 다른 색 → "이 칸들은 같은 값"을 미리 알려줌).
const GROUP_COLORS = ['#E8743B', '#2E9E5B', '#7B5EA7', '#C0392B', '#1F8FB5', '#B8860B', '#C2477F'];

// (cat,ent) → 그룹 테두리 색. 같은 값 그룹(≥2 엔티티)만 색을 받고 나머지는 undefined.
function useGroupColors(): (cat: number, ent: number) => string | undefined {
  const session = useGame((s) => s.session)!;
  return useMemo(() => {
    const map = new Map<string, string>();
    session.groups.forEach((g, i) => {
      const color = GROUP_COLORS[i % GROUP_COLORS.length];
      for (const e of g.ents) map.set(`${g.cat}:${e}`, color);
    });
    return (cat: number, ent: number) => map.get(`${cat}:${ent}`);
  }, [session]);
}

// 엔티티 한 명 = 프로필 카드 한 장. 값을 맞출수록 헤더의 배지 스트립이 채워지고,
// 모두 맞히면 아바타에 초록 링 + ✓ 가 붙는다(시각적 축적/성취).
function Card({ ent, name }: { ent: number; name: string }) {
  const session = useGame((s) => s.session)!;
  const board = useGame((s) => s.board);
  const locked = useGame((s) => s.locked);
  const memo = useGame((s) => s.memo);
  const selected = useGame((s) => s.selected);
  const selectCell = useGame((s) => s.selectCell);
  const groupColor = useGroupColors();

  const filledCount = session.cats.reduce((n, _c, cat) => n + (board[cat][ent] !== null ? 1 : 0), 0);
  const complete = filledCount === session.K;

  // 배지가 하나 새로 채워질 때 스트립을 살짝 팝.
  const pop = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(filledCount);
  useEffect(() => {
    if (filledCount > prevCount.current) {
      pop.setValue(0.7);
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 5, tension: 180 }).start();
    }
    prevCount.current = filledCount;
  }, [filledCount]);

  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={[styles.avatar, { backgroundColor: AV_COLORS[ent % AV_COLORS.length] }, complete && styles.avatarDone]}>
          <Text style={styles.avatarTxt}>{String.fromCharCode(65 + ent)}</Text>
          {complete && <Text style={styles.avatarCheck}>✓</Text>}
        </View>
        <Text style={styles.cardName} numberOfLines={1}>
          {name}
        </Text>
        <Animated.View style={[styles.badges, { transform: [{ scale: pop }] }]}>
          {session.cats.map((c, cat) => {
            const v = board[cat][ent];
            return (
              <Text key={c.key} style={[styles.badge, v === null && styles.badgeEmpty]}>
                {v !== null ? c.values[v].icon : '·'}
              </Text>
            );
          })}
        </Animated.View>
      </View>
      {session.cats.map((c, cat) => (
        <Slot
          key={c.key}
          val={board[cat][ent]}
          isLocked={locked[cat][ent]}
          isSel={selected?.cat === cat && selected?.ent === ent}
          marks={memo[cat][ent]}
          values={c.values}
          label={c.label}
          entityName={name}
          linkColor={groupColor(cat, ent)}
          onPress={(e) => selectCell(cat, ent, e.nativeEvent.pageX, e.nativeEvent.pageY)}
        />
      ))}
    </View>
  );
}

// 프로필 카드 가로 배열. 카드의 좌→우 순서가 곧 위치 단서의 순서다.
function CardsBoard() {
  const session = useGame((s) => s.session)!;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ padding: theme.space(2), flexGrow: 1, justifyContent: 'center' }}
    >
      {session.entityNames.map((name, ent) => (
        <Card key={ent} ent={ent} name={name} />
      ))}
    </ScrollView>
  );
}

const GRID_CELL = 66;
const GRID_LABEL = 56;

// 정렬 그리드 뷰: 행=카테고리, 열=엔티티. 한 카테고리를 가로로 훑기 쉽다.
// 열의 좌→우 순서 = 위치 단서 순서(카드 뷰와 동일).
function GridBoard() {
  const session = useGame((s) => s.session)!;
  const board = useGame((s) => s.board);
  const locked = useGame((s) => s.locked);
  const memo = useGame((s) => s.memo);
  const selected = useGame((s) => s.selected);
  const selectCell = useGame((s) => s.selectCell);
  const groupColor = useGroupColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ padding: theme.space(2), flexGrow: 1, justifyContent: 'center' }}
    >
      <View>
        {/* 헤더: 엔티티 아바타 + 이름 */}
        <View style={styles.gridRow}>
          <View style={{ width: GRID_LABEL }} />
          {session.entityNames.map((name, ent) => {
            const done = session.cats.every((_c, cat) => board[cat][ent] !== null);
            return (
              <View key={ent} style={[styles.gridHeadCell, { width: GRID_CELL }]}>
                <View style={[styles.gridAvatar, { backgroundColor: AV_COLORS[ent % AV_COLORS.length] }, done && styles.avatarDone]}>
                  <Text style={styles.gridAvatarTxt}>{String.fromCharCode(65 + ent)}</Text>
                </View>
                <Text style={styles.gridHeadTxt} numberOfLines={1}>
                  {name}
                </Text>
              </View>
            );
          })}
        </View>
        {/* 카테고리 행 */}
        {session.cats.map((c, cat) => (
          <View key={c.key} style={styles.gridRow}>
            <Text style={[styles.gridRowLabel, { width: GRID_LABEL }]} numberOfLines={2}>
              {c.label}
            </Text>
            {session.entityNames.map((name, ent) => (
              <Slot
                key={ent}
                compact
                val={board[cat][ent]}
                isLocked={locked[cat][ent]}
                isSel={selected?.cat === cat && selected?.ent === ent}
                marks={memo[cat][ent]}
                values={c.values}
                label={c.label}
                entityName={name}
                linkColor={groupColor(cat, ent)}
                onPress={(e) => selectCell(cat, ent, e.nativeEvent.pageX, e.nativeEvent.pageY)}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export function Board() {
  const session = useGame((s) => s.session);
  const viewMode = useGame((s) => s.viewMode);
  if (!session) return null;
  return viewMode === 'grid' ? <GridBoard /> : <CardsBoard />;
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    marginHorizontal: 4,
    padding: theme.space(2),
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    ...theme.shadow,
  },
  cardHead: { alignItems: 'center', marginBottom: theme.space(2) },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarDone: { borderWidth: 2.5, borderColor: theme.colors.good },
  avatarTxt: { fontWeight: '800', fontSize: 16, color: '#5A4A55' },
  avatarCheck: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    fontSize: 11,
    fontWeight: '900',
    color: '#fff',
    backgroundColor: theme.colors.good,
    width: 16,
    height: 16,
    borderRadius: 8,
    textAlign: 'center',
    overflow: 'hidden',
    lineHeight: 16,
  },
  cardName: { fontSize: 12, fontWeight: '700', color: theme.colors.ink, marginTop: 4, maxWidth: CARD_W - 16 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 4, maxWidth: CARD_W - 16, minHeight: 16 },
  badge: { fontSize: 12, marginHorizontal: 1 },
  badgeEmpty: { color: theme.colors.line },
  slot: {
    marginVertical: 3,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.cell,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    alignItems: 'center',
    minHeight: 52,
  },
  slotCompact: {
    width: GRID_CELL,
    minHeight: 50,
    marginVertical: 2,
    marginHorizontal: 2,
    paddingHorizontal: 3,
    justifyContent: 'center',
  },
  slotLocked: { backgroundColor: theme.colors.lockSoft, borderColor: theme.colors.lock },
  slotSel: { borderColor: theme.colors.primary, backgroundColor: theme.colors.cellPicked, borderWidth: 2.5 },
  slotLabel: { fontSize: 9, fontWeight: '700', color: theme.colors.inkSoft },
  slotValue: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  slotValueCol: { flexDirection: 'column', alignItems: 'center' },
  slotIcon: { fontSize: 16 },
  slotName: { fontSize: 10.5, color: theme.colors.ink, fontWeight: '600', marginLeft: 3, flexShrink: 1 },
  slotNameCompact: { fontSize: 9, marginLeft: 0, marginTop: 1 },
  lockBadge: { position: 'absolute', top: 2, right: 4, fontSize: 9 },
  empty: { color: theme.colors.line, fontSize: 18, fontWeight: '900', marginTop: 1 },
  memoWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 2, maxWidth: CARD_W - 24 },
  memoWrapCompact: { maxWidth: GRID_CELL - 8, marginTop: 0 },
  memoDot: { fontSize: 9, opacity: 0.7 },
  // 정렬 그리드
  gridRow: { flexDirection: 'row', alignItems: 'center' },
  gridHeadCell: { alignItems: 'center', marginHorizontal: 2, paddingBottom: 2 },
  gridAvatar: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  gridAvatarTxt: { fontWeight: '800', fontSize: 12, color: '#5A4A55' },
  gridHeadTxt: { fontSize: 9, fontWeight: '700', color: theme.colors.ink, marginTop: 2, maxWidth: GRID_CELL },
  gridRowLabel: { fontSize: 11, fontWeight: '800', color: theme.colors.ink, textAlign: 'right', paddingRight: 6 },
});
