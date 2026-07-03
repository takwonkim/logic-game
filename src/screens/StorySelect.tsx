import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useGame } from '../state/gameStore';
import { STORIES } from '../content/stories';
import { getProgress } from '../state/progressStore';
import { theme } from '../theme';

const THEME_EMOJI: Record<string, string> = {
  hunter: '🌀',
  chaebol: '🏢',
  magictower: '🧙',
  gamer: '🎮',
  appraiser: '💎',
  fashion: '👗',
  bakery: '🧁',
  magic: '🪄',
  detective: '🔎',
  space: '🚀',
  school: '🎒',
  perfume: '🌸',
  sneaker: '👟',
  cafe: '☕',
  garden: '🌷',
  orchestra: '🎻',
  aquarium: '🐠',
  toyshop: '🧸',
  cooking: '🍳',
  train: '🚂',
  amusement: '🎡',
  library: '📚',
  sports: '🏅',
  jewelry: '💎',
  dessert: '🍰',
  bakeoff: '🥐',
  wizardcup: '🔮',
};

export function StorySelectScreen() {
  const chooseStory = useGame((s) => s.chooseStory);
  const goHome = useGame((s) => s.goHome);
  const progress = getProgress();

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Pressable onPress={goHome} style={styles.back}>
        <Text style={styles.backTxt}>← 뒤로</Text>
      </Pressable>
      <Text style={styles.title}>스토리 선택</Text>
      {STORIES.map((story, idx) => {
        // 잠금 해제: 첫 스토리는 항상, 이후는 직전 스토리 클리어 시.
        const unlocked = idx === 0 || progress.clearedStories.includes(STORIES[idx - 1].id);
        const cleared = progress.clearedCases[story.id] ?? 0;
        return (
          <Pressable
            key={story.id}
            disabled={!unlocked}
            onPress={() => chooseStory(story.id)}
            style={[styles.card, !unlocked && styles.locked]}
          >
            <Text style={styles.emoji}>{unlocked ? THEME_EMOJI[story.theme] ?? '📖' : '🔒'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{unlocked ? story.title : '???'}</Text>
              <Text style={styles.desc} numberOfLines={2}>
                {unlocked ? story.intro : '이전 스토리를 클리어하면 열려요.'}
              </Text>
              {unlocked && (
                <Text style={styles.progress}>
                  진행 {cleared}/6판 {cleared >= 6 ? '· ✅ 완료' : ''}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: theme.space(5), paddingTop: theme.space(8), gap: 12 },
  back: { marginBottom: theme.space(2) },
  backTxt: { color: theme.colors.inkSoft, fontWeight: '700', fontSize: 15 },
  title: { fontSize: 24, fontWeight: '900', color: theme.colors.ink, marginBottom: theme.space(2) },
  card: { flexDirection: 'row', gap: 14, backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space(4), borderWidth: 1, borderColor: theme.colors.line, ...theme.shadow },
  locked: { opacity: 0.55 },
  emoji: { fontSize: 40 },
  name: { fontSize: 18, fontWeight: '800', color: theme.colors.ink },
  desc: { fontSize: 13, color: theme.colors.inkSoft, marginTop: 3, lineHeight: 18 },
  progress: { fontSize: 12, color: theme.colors.primary, fontWeight: '700', marginTop: 4 },
});
