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

// 코어 셀 하나. 값이 새로 채워지면(빈 칸→값) 살짝 팝(scale) 애니메이션.
function CoreCell({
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
      style={[styles.cell, isLocked && styles.cellLocked, isSel && styles.cellSel]}
    >
      {val !== null ? (
        <>
          <Animated.View style={[styles.cellContent, { transform: [{ scale }] }]}>
            <Text style={styles.cellIcon}>{values[val].icon}</Text>
            <Text style={styles.cellName} numberOfLines={1}>
              {values[val].name}
            </Text>
          </Animated.View>
          {isLocked && <Text style={styles.lockBadge}>🔒</Text>}
        </>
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
        <Text style={styles.empty}>·</Text>
      )}
    </Pressable>
  );
}

const CELL = 54;
const LABELW = 70;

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
      <View>
        {/* 헤더: 엔티티(열) */}
        <View style={styles.row}>
          <View style={{ width: LABELW }} />
          {session.entityNames.map((name, ent) => (
            <View key={ent} style={styles.head}>
              <View style={[styles.avatar, { backgroundColor: AV_COLORS[ent % AV_COLORS.length] }]}>
                <Text style={styles.avatarTxt}>{String.fromCharCode(65 + ent)}</Text>
              </View>
              <Text style={styles.headTxt} numberOfLines={1}>
                {name}
              </Text>
            </View>
          ))}
        </View>

        {/* 카테고리(행) × 엔티티(열) */}
        {session.cats.map((c, cat) => (
          <View key={c.key} style={styles.row}>
            <View style={[styles.label, { width: LABELW }]}>
              <Text style={styles.labelTxt} numberOfLines={2}>
                {c.label}
              </Text>
            </View>
            {session.entityNames.map((_, ent) => (
              <CoreCell
                key={ent}
                val={board[cat][ent]}
                isLocked={locked[cat][ent]}
                isSel={selected?.cat === cat && selected?.ent === ent}
                marks={memo[cat][ent]}
                values={c.values}
                label={c.label}
                entityName={session.entityNames[ent]}
                onPress={(e) => selectCell(cat, ent, e.nativeEvent.pageX, e.nativeEvent.pageY)}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const AV_COLORS = ['#FFB3C1', '#A0D8EF', '#C3F0CA', '#FFE08A', '#D5C6F0', '#FFC4A3', '#B5EAD7'];

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch' },
  head: { width: CELL, alignItems: 'center', marginHorizontal: 2, marginBottom: 4 },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontWeight: '800', color: '#5A4A55' },
  headTxt: { fontSize: 10, color: theme.colors.inkSoft, marginTop: 2, maxWidth: CELL },
  label: { justifyContent: 'center', paddingRight: 6 },
  labelTxt: { fontSize: 12, fontWeight: '700', color: theme.colors.ink, textAlign: 'right' },
  cell: {
    width: CELL,
    height: CELL,
    marginHorizontal: 2,
    marginVertical: 2,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.cell,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellLocked: { backgroundColor: theme.colors.lockSoft, borderColor: theme.colors.lock },
  cellSel: { borderColor: theme.colors.primary, backgroundColor: theme.colors.cellPicked, borderWidth: 2.5 },
  cellContent: { alignItems: 'center', justifyContent: 'center' },
  cellIcon: { fontSize: 20 },
  cellName: { fontSize: 8.5, color: theme.colors.inkSoft, marginTop: 1 },
  lockBadge: { position: 'absolute', top: 1, right: 3, fontSize: 9 },
  empty: { color: theme.colors.line, fontSize: 22, fontWeight: '900' },
  memoWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: CELL - 8 },
  memoDot: { fontSize: 9, opacity: 0.7 },
});
