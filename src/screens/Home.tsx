import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useGame } from '../state/gameStore';
import { theme } from '../theme';

export function HomeScreen() {
  const openStorySelect = useGame((s) => s.openStorySelect);
  return (
    <View style={styles.wrap}>
      <Text style={styles.logo}>🧩</Text>
      <Text style={styles.title}>로직 퍼즐 스토리</Text>
      <Text style={styles.sub}>단서를 논리로 엮어 유일한 정답을 찾는 추론 게임</Text>
      <Pressable
        onPress={openStorySelect}
        accessibilityRole="button"
        accessibilityLabel="스토리 시작"
        style={styles.play}
      >
        <Text style={styles.playTxt}>스토리 시작 ▶</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.space(6) },
  logo: { fontSize: 88, marginBottom: theme.space(4) },
  title: { fontSize: 30, fontWeight: '900', color: theme.colors.ink },
  sub: { fontSize: 15, color: theme.colors.inkSoft, textAlign: 'center', marginTop: theme.space(2), marginBottom: theme.space(8) },
  play: { backgroundColor: theme.colors.primary, paddingHorizontal: 40, paddingVertical: 18, borderRadius: theme.radius.pill, ...theme.shadow },
  playTxt: { color: '#fff', fontWeight: '900', fontSize: 18 },
});
