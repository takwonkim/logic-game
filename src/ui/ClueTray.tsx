import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { useGame } from '../state/gameStore';
import { clueReflected } from '../engine';
import { theme } from '../theme';

// 단서 카드 하나. 새로 공개된 단서는(isNew) 오른쪽에서 슬라이드-인 하며 "열렸다"는 걸 알린다.
function ClueCard({ text, done, isNew }: { text: string; done: boolean; isNew: boolean }) {
  const a = useRef(new Animated.Value(isNew ? 0 : 1)).current;
  useEffect(() => {
    if (isNew) {
      Animated.spring(a, { toValue: 1, useNativeDriver: true, friction: 6, tension: 80 }).start();
    }
  }, []);
  return (
    <Animated.View
      style={[
        styles.card,
        done && styles.cardDone,
        {
          opacity: a,
          transform: [
            { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [44, 0] }) },
            { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
          ],
        },
      ]}
    >
      <Text style={[styles.cardTxt, done && styles.cardTxtOff]}>{text}</Text>
    </Animated.View>
  );
}

// 하단 단서 트레이. 보드에 다 반영된(=다 쓴) 단서는 자동으로 줄긋고 아랫줄로 내린다.
// 나머지는 잠금 + 공개 버튼.
export function ClueTray() {
  const session = useGame((s) => s.session);
  const revealed = useGame((s) => s.revealed);
  const board = useGame((s) => s.board);
  const revealClue = useGame((s) => s.revealClue);

  // 직전 공개 개수를 기억해, 이번에 새로 늘어난 단서만 슬라이드-인 시킨다.
  const prevRevealed = useRef(revealed);
  const newFrom = revealed > prevRevealed.current ? prevRevealed.current : -1;
  useEffect(() => {
    prevRevealed.current = revealed;
  }, [revealed]);

  if (!session) return null;

  const total = session.constraints.length;
  const hasHidden = revealed < total;
  // 전체 단서(앞으로 공개될 것 포함) 중 지금 보드에서 만족된 단서 수.
  const satisfied = session.constraints.filter((c) => clueReflected(c, board, session.N)).length;
  const isNewIdx = (i: number) => newFrom >= 0 && i >= newFrom && i < revealed;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>🔍 단서</Text>
        <Text style={styles.counter}>✅ {satisfied}/{total} 해결</Text>
        {hasHidden && (
          <Pressable
            onPress={revealClue}
            accessibilityRole="button"
            accessibilityLabel="다음 단서 공개"
            style={styles.revealBtn}
          >
            <Text style={styles.revealTxt}>단서 공개</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.list}>
        {(() => {
          // 공개된 단서: 보드에 다 반영된(다 쓴) 것은 자동으로 맨 아래 + 줄긋기.
          const revealedIdx = session.clueTexts.map((_, i) => i).filter((i) => i < revealed);
          const isDone = (i: number) => clueReflected(session.constraints[i], board, session.N);
          const active = revealedIdx.filter((i) => !isDone(i));
          const done = revealedIdx.filter((i) => isDone(i));
          const ordered = [...active, ...done];
          return ordered.map((i) => (
            <ClueCard key={i} text={session.clueTexts[i]} done={isDone(i)} isNew={isNewIdx(i)} />
          ));
        })()}
        {session.clueTexts.map((txt, i) =>
          i >= revealed ? (
            <View key={`lock${i}`} style={[styles.card, styles.cardLocked]}>
              <Text style={styles.lockedTxt}>🔒 잠긴 단서</Text>
            </View>
          ) : null
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: theme.space(3),
    paddingTop: theme.space(2),
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: theme.space(2) },
  title: { fontSize: 15, fontWeight: '800', color: theme.colors.ink },
  counter: { marginLeft: 8, fontSize: 13, fontWeight: '700', color: theme.colors.inkSoft },
  revealBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
  },
  revealTxt: { color: '#fff', fontWeight: '800', fontSize: 12 },
  list: { gap: 8 },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: theme.colors.line,
    ...theme.shadow,
  },
  cardLocked: { backgroundColor: theme.colors.lockSoft, borderColor: theme.colors.lock, borderStyle: 'dashed' },
  cardDone: { opacity: 0.55, backgroundColor: theme.colors.bg },
  lockedTxt: { color: theme.colors.lock, fontWeight: '700', fontSize: 13 },
  cardTxt: { color: theme.colors.ink, fontSize: 14, lineHeight: 20 },
  cardTxtOff: { textDecorationLine: 'line-through', color: theme.colors.inkSoft },
});
