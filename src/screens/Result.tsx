import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useGame } from '../state/gameStore';
import { theme } from '../theme';

// 스토리 6판 완주 결과.
export function ResultScreen() {
  const story = useGame((s) => s.story);
  const openStorySelect = useGame((s) => s.openStorySelect);
  const goHome = useGame((s) => s.goHome);

  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>🏆</Text>
      <Text style={styles.title}>스토리 클리어!</Text>
      <View style={styles.bubble}>
        <Text style={styles.outro}>{story?.outro}</Text>
      </View>
      <Pressable onPress={openStorySelect} style={[styles.btn, styles.primary]}>
        <Text style={styles.primaryTxt}>다른 스토리 →</Text>
      </Pressable>
      <Pressable onPress={goHome} style={[styles.btn, styles.ghost]}>
        <Text style={styles.ghostTxt}>홈으로</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.space(6) },
  emoji: { fontSize: 84, marginBottom: theme.space(3) },
  title: { fontSize: 28, fontWeight: '900', color: theme.colors.ink, marginBottom: theme.space(4) },
  bubble: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space(5), borderWidth: 1, borderColor: theme.colors.line, marginBottom: theme.space(6), ...theme.shadow },
  outro: { fontSize: 16, lineHeight: 24, color: theme.colors.ink, textAlign: 'center' },
  btn: { width: '100%', paddingVertical: 15, borderRadius: theme.radius.md, alignItems: 'center', marginTop: 10 },
  primary: { backgroundColor: theme.colors.primary },
  primaryTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  ghost: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.line },
  ghostTxt: { color: theme.colors.ink, fontWeight: '700' },
});
