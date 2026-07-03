import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useGame } from '../state/gameStore';
import { DIFFICULTY, Flavor } from '../engine';
import { theme, FLAVOR_META } from '../theme';

const ORDER: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];

export function DifficultyPicker() {
  const story = useGame((s) => s.story);
  const chooseFlavor = useGame((s) => s.chooseFlavor);
  const goHome = useGame((s) => s.goHome);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Pressable onPress={goHome} style={styles.back}>
        <Text style={styles.backTxt}>← 뒤로</Text>
      </Pressable>
      <Text style={styles.title}>{story?.title}</Text>
      <Text style={styles.sub}>맛(난이도)을 골라주세요. 스토리 6판 전체에 적용됩니다.</Text>

      {ORDER.map((f) => {
        const m = FLAVOR_META[f];
        const spec = DIFFICULTY[f];
        return (
          <Pressable
            key={f}
            onPress={() => chooseFlavor(f)}
            accessibilityRole="button"
            accessibilityLabel={`난이도 ${m.label} 선택`}
            style={[styles.card, { borderColor: m.color }]}
          >
            <Text style={styles.emoji}>{m.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{m.label}</Text>
              <Text style={styles.meta}>
                무대 {spec.nRange[0]}~{spec.nRange[1]} · 카테고리 {spec.kRange[0]}~{spec.kRange[1]} · ❤️{spec.hearts} · 💡
                {spec.hints} · 공개 {Math.round(spec.revealPct * 100)}%
              </Text>
              <Text style={styles.meta2}>
                {spec.wrongCount === 'cell' ? '틀린 칸당 하트 -1' : '확인당 하트 -1'} ·{' '}
                {spec.restartScope === 'story' ? '실패 시 스토리 처음부터' : '실패 시 같은 판'}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: theme.space(5), paddingTop: theme.space(8), gap: 10 },
  back: { marginBottom: theme.space(2) },
  backTxt: { color: theme.colors.inkSoft, fontWeight: '700', fontSize: 15 },
  title: { fontSize: 22, fontWeight: '900', color: theme.colors.ink },
  sub: { fontSize: 14, color: theme.colors.inkSoft, marginBottom: theme.space(3) },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.space(4),
    borderWidth: 2,
    ...theme.shadow,
  },
  emoji: { fontSize: 34 },
  name: { fontSize: 18, fontWeight: '800', color: theme.colors.ink },
  meta: { fontSize: 12, color: theme.colors.inkSoft, marginTop: 3 },
  meta2: { fontSize: 11, color: theme.colors.inkSoft, marginTop: 2 },
});
