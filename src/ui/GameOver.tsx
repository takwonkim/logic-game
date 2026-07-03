import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useGame } from '../state/gameStore';
import { DIFFICULTY } from '../engine';
import { theme, FLAVOR_META } from '../theme';

// 하트 소진 게임 오버. 지옥맛은 재시작 범위가 스토리.
export function GameOver() {
  const flavor = useGame((s) => s.flavor);
  const retryCase = useGame((s) => s.retryCase);
  const restartStory = useGame((s) => s.restartStory);
  const lowerDifficulty = useGame((s) => s.lowerDifficulty);
  const goHome = useGame((s) => s.goHome);

  const scope = DIFFICULTY[flavor].restartScope;
  const isKind = flavor === 'kind';

  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>💔</Text>
      <Text style={styles.title}>게임 오버</Text>
      <Text style={styles.sub}>
        하트를 모두 잃었어요.
        {scope === 'story' ? ' 지옥맛은 스토리 처음부터 다시 시작합니다.' : ''}
      </Text>

      <View style={styles.btns}>
        {scope === 'case' && (
          <Pressable onPress={retryCase} accessibilityRole="button" accessibilityLabel="같은 판 다시 도전" style={[styles.btn, styles.primary]}>
            <Text style={styles.primaryTxt}>같은 판 다시 도전</Text>
          </Pressable>
        )}
        <Pressable onPress={restartStory} accessibilityRole="button" accessibilityLabel="스토리 처음부터" style={[styles.btn, scope === 'story' ? styles.primary : styles.ghost]}>
          <Text style={scope === 'story' ? styles.primaryTxt : styles.ghostTxt}>스토리 처음부터</Text>
        </Pressable>
        {!isKind && (
          <Pressable onPress={lowerDifficulty} accessibilityRole="button" accessibilityLabel="난이도 낮추기" style={[styles.btn, styles.ghost]}>
            <Text style={styles.ghostTxt}>난이도 낮추기 ({FLAVOR_META[flavor].label} →)</Text>
          </Pressable>
        )}
        <Pressable onPress={goHome} accessibilityRole="button" accessibilityLabel="나가기" style={[styles.btn, styles.ghost]}>
          <Text style={styles.ghostTxt}>나가기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.space(6) },
  emoji: { fontSize: 72, marginBottom: theme.space(3) },
  title: { fontSize: 26, fontWeight: '900', color: theme.colors.ink },
  sub: { fontSize: 14, color: theme.colors.inkSoft, textAlign: 'center', marginTop: theme.space(2), marginBottom: theme.space(6), lineHeight: 20 },
  btns: { width: '100%', gap: 10 },
  btn: { paddingVertical: 15, borderRadius: theme.radius.md, alignItems: 'center' },
  primary: { backgroundColor: theme.colors.primary },
  primaryTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  ghost: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.line },
  ghostTxt: { color: theme.colors.ink, fontWeight: '700' },
});
