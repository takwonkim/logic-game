import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useGame } from '../state/gameStore';
import { theme, FLAVOR_META } from '../theme';

export function TopBar() {
  const story = useGame((s) => s.story);
  const caseIndex = useGame((s) => s.caseIndex);
  const hearts = useGame((s) => s.hearts);
  const hints = useGame((s) => s.hints);
  const flavor = useGame((s) => s.flavor);
  const viewMode = useGame((s) => s.viewMode);
  const toggleView = useGame((s) => s.toggleView);
  const goHome = useGame((s) => s.goHome);

  const fm = FLAVOR_META[flavor];

  return (
    <View style={styles.bar}>
      <Pressable onPress={goHome} style={styles.back}>
        <Text style={styles.backTxt}>✕</Text>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>
          {story?.title ?? ''}
        </Text>
        <Text style={styles.sub}>
          {fm.emoji} {fm.label} · {caseIndex + 1}/6판
        </Text>
      </View>
      <Pressable
        onPress={toggleView}
        accessibilityRole="button"
        accessibilityLabel={viewMode === 'cards' ? '표 뷰로 전환' : '카드 뷰로 전환'}
        style={styles.stat}
      >
        <Text style={styles.statTxt}>{viewMode === 'cards' ? '▦ 표' : '▤ 카드'}</Text>
      </Pressable>
      <View style={styles.stat}>
        <Text style={styles.statTxt}>❤️ {hearts}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.statTxt}>💡 {hints}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.space(3),
    paddingVertical: theme.space(2),
    gap: 8,
  },
  back: { width: 34, height: 34, borderRadius: 17, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center', ...theme.shadow },
  backTxt: { fontSize: 16, color: theme.colors.inkSoft, fontWeight: '800' },
  title: { fontSize: 15, fontWeight: '800', color: theme.colors.ink },
  sub: { fontSize: 12, color: theme.colors.inkSoft, marginTop: 1 },
  stat: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.card, ...theme.shadow },
  statTxt: { fontWeight: '800', color: theme.colors.ink, fontSize: 13 },
});
