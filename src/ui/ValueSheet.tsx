import React from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useGame } from '../state/gameStore';
import { theme } from '../theme';

// 값 선택 팝오버. 바텀시트 대신 '클릭한 칸 근처'(탭 좌표)에 떠서 마우스 이동을 줄인다.
function Popover({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const anchor = useGame((s) => s.sheetAnchor);
  const { width, height } = useWindowDimensions();
  const W = Math.min(320, width - 20);
  const ax = anchor?.x ?? width / 2;
  const ay = anchor?.y ?? height / 2;
  const left = Math.max(10, Math.min(ax - W / 2, width - W - 10));
  // 탭 지점이 화면 위쪽이면 아래로, 아래쪽이면 위로 펼쳐 화면을 벗어나지 않게.
  const below = ay < height * 0.5;
  const vpos = below
    ? { top: Math.min(ay + 18, height - 80) }
    : { bottom: Math.max(height - ay + 18, 80) };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.popover, { left, width: W, maxHeight: height * 0.6 }, vpos]}>
        <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </Modal>
  );
}

export function ValueSheet() {
  const session = useGame((s) => s.session);
  const selected = useGame((s) => s.selected);
  const memoMode = useGame((s) => s.memoMode);
  const memo = useGame((s) => s.memo);
  const board = useGame((s) => s.board);
  const setValue = useGame((s) => s.setValue);
  const toggleMemo = useGame((s) => s.toggleMemo);
  const setMemoMode = useGame((s) => s.setMemoMode);
  const close = useGame((s) => s.closeSheet);

  const open = !!selected && !!session;
  if (!open || !selected || !session) return null;

  const cat = session.cats[selected.cat];
  const current = board[selected.cat][selected.ent];
  const marks = memo[selected.cat][selected.ent];
  // 유니크 카테고리만 라틴 가드(값 중복 금지)를 건다. 중복/디코이 카테고리는 같은 값을
  // 여러 칸이 가질 수 있으므로 막지 않는다(정답 여부는 즉시 채점이 판단).
  const isUnique = session.shape.unique[selected.cat];

  // 같은 행(카테고리)에서 다른 칸이 이미 쓴 값들.
  const usedByOthers = new Set<number>();
  const row = board[selected.cat];
  for (let e = 0; e < row.length; e++) {
    if (e !== selected.ent && row[e] !== null) usedByOthers.add(row[e] as number);
  }

  return (
    <Popover onClose={close}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>
          {session.entityNames[selected.ent]} · {cat.label}
        </Text>
        <Pressable
          onPress={() => setMemoMode(!memoMode)}
          style={[styles.memoBtn, memoMode && styles.memoBtnOn]}
        >
          <Text style={[styles.memoBtnTxt, memoMode && { color: '#fff' }]}>✏️ 메모</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {cat.values.map((v, idx) => {
          const picked = current === idx;
          const memoed = marks[idx];
          // 유니크 카테고리에서만: 다른 칸이 이미 이 값을 쓰면 지정 불가(라틴 방진).
          const usedElsewhere = isUnique && usedByOthers.has(idx);
          const disabled = usedElsewhere && !memoMode && !picked;
          return (
            <Pressable
              key={idx}
              disabled={disabled}
              onPress={() => (memoMode ? toggleMemo(idx) : setValue(idx))}
              accessibilityRole="button"
              accessibilityState={{ selected: picked, disabled }}
              accessibilityLabel={`${v.name}${memoMode ? ' 메모' : ''}${picked ? ' 선택됨' : ''}${
                disabled ? ' 사용 중' : ''
              }`}
              style={[
                styles.chip,
                picked && styles.chipPicked,
                !picked && memoed && styles.chipMemo,
                disabled && styles.chipUsed,
              ]}
            >
              <Text style={[styles.chipIcon, disabled && styles.dim]}>{v.icon}</Text>
              <Text
                style={[
                  styles.chipTxt,
                  picked && { color: '#fff' },
                  disabled && styles.dim,
                  disabled && styles.strike,
                ]}
                numberOfLines={1}
              >
                {v.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {memoMode && <Text style={styles.memoHint}>바깥을 탭하면 닫혀요</Text>}
    </Popover>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(58,49,64,0.18)' },
  popover: {
    position: 'absolute',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.space(3),
    borderWidth: 1,
    borderColor: theme.colors.line,
    ...theme.shadow,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.space(2) },
  title: { fontSize: 15, fontWeight: '800', color: theme.colors.ink },
  memoBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.accentSoft },
  memoBtnOn: { backgroundColor: theme.colors.accent },
  memoBtnTxt: { color: theme.colors.accent, fontWeight: '700', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.cell,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    minWidth: 96,
  },
  chipPicked: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipMemo: { borderColor: theme.colors.accent, borderStyle: 'dashed' },
  chipUsed: { backgroundColor: theme.colors.line, borderColor: theme.colors.line },
  dim: { opacity: 0.4 },
  strike: { textDecorationLine: 'line-through' },
  chipIcon: { fontSize: 18, marginRight: 6 },
  chipTxt: { fontSize: 13, fontWeight: '600', color: theme.colors.ink },
  memoHint: { fontSize: 11, color: theme.colors.inkSoft, textAlign: 'center', marginTop: theme.space(2) },
});
