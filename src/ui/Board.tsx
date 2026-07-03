import React, { useEffect, useRef } from 'react';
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

// 프로필 카드의 속성 슬롯 하나. 값이 새로 채워지면(빈 칸→값) 살짝 팝(scale) 애니메이션.
function Slot({
  val,
  isLocked,
  isSel,
  marks,
  values,
  label,
  entityName,
  onPress,
}: {
  val: number | null;
  isLocked: boolean;
  isSel: boolean;
  marks: boolean[];
  values: CatVal[];
  label: string;
  entityName: string;
  onPress: (e: GestureResponderEvent) => void;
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
      style={[styles.slot, isLocked && styles.slotLocked, isSel && styles.slotSel]}
    >
      <Text style={styles.slotLabel} numberOfLines={1}>
        {label}
      </Text>
      {val !== null ? (
        <Animated.View style={[styles.slotValue, { transform: [{ scale }] }]}>
          <Text style={styles.slotIcon}>{values[val].icon}</Text>
          <Text style={styles.slotName} numberOfLines={1}>
            {values[val].name}
          </Text>
        </Animated.View>
      ) : marks.some(Boolean) ? (
        <View style={styles.memoWrap}>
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

// 엔티티마다 프로필 카드 한 장. 카드의 좌→우 순서가 곧 위치 단서의 순서다.
export function Board() {
  const session = useGame((s) => s.session);
  const board = useGame((s) => s.board);
  const locked = useGame((s) => s.locked);
  const memo = useGame((s) => s.memo);
  const selected = useGame((s) => s.selected);
  const selectCell = useGame((s) => s.selectCell);
  if (!session) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ padding: theme.space(2), flexGrow: 1, justifyContent: 'center' }}
    >
      {session.entityNames.map((name, ent) => (
        <View key={ent} style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.avatar, { backgroundColor: AV_COLORS[ent % AV_COLORS.length] }]}>
              <Text style={styles.avatarTxt}>{String.fromCharCode(65 + ent)}</Text>
            </View>
            <Text style={styles.cardName} numberOfLines={1}>
              {name}
            </Text>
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
              onPress={(e) => selectCell(cat, ent, e.nativeEvent.pageX, e.nativeEvent.pageY)}
            />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const AV_COLORS = ['#FFB3C1', '#A0D8EF', '#C3F0CA', '#FFE08A', '#D5C6F0', '#FFC4A3', '#B5EAD7'];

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
  avatarTxt: { fontWeight: '800', fontSize: 16, color: '#5A4A55' },
  cardName: { fontSize: 12, fontWeight: '700', color: theme.colors.ink, marginTop: 4, maxWidth: CARD_W - 16 },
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
  slotLocked: { backgroundColor: theme.colors.lockSoft, borderColor: theme.colors.lock },
  slotSel: { borderColor: theme.colors.primary, backgroundColor: theme.colors.cellPicked, borderWidth: 2.5 },
  slotLabel: { fontSize: 9, fontWeight: '700', color: theme.colors.inkSoft },
  slotValue: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  slotIcon: { fontSize: 16 },
  slotName: { fontSize: 10.5, color: theme.colors.ink, fontWeight: '600', marginLeft: 3, flexShrink: 1 },
  lockBadge: { position: 'absolute', top: 2, right: 4, fontSize: 9 },
  empty: { color: theme.colors.line, fontSize: 18, fontWeight: '900', marginTop: 1 },
  memoWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 2, maxWidth: CARD_W - 24 },
  memoDot: { fontSize: 9, opacity: 0.7 },
});
