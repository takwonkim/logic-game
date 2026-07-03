import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useGame } from '../state/gameStore';
import { SceneArt } from './SceneArt';
import { theme } from '../theme';

// 판 사이 컷신(서사 대사 + 귀여운 캐릭터).
export function Cutscene() {
  const text = useGame((s) => s.cutsceneText);
  const story = useGame((s) => s.story);
  const pendingCase = useGame((s) => s.pendingCase);
  const proceed = useGame((s) => s.proceedFromCutscene);

  return (
    <View style={styles.wrap}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.art}>
          <SceneArt theme={story?.theme} />
        </View>
        {story && <Text style={styles.title}>{story.title}</Text>}
        <View style={styles.bubble}>
          <Text style={styles.txt}>{text}</Text>
        </View>
      </ScrollView>
      <Pressable
        onPress={proceed}
        accessibilityRole="button"
        accessibilityLabel={`${pendingCase + 1}판 시작`}
        style={styles.btn}
      >
        <Text style={styles.btnTxt}>{pendingCase + 1}판 시작 →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: theme.space(6) },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: theme.space(4) },
  art: { width: '100%', maxWidth: 420, marginBottom: theme.space(3) },
  title: { fontSize: 18, fontWeight: '900', color: theme.colors.primary, marginBottom: theme.space(3), textAlign: 'center' },
  bubble: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space(5), borderWidth: 1, borderColor: theme.colors.line, ...theme.shadow },
  txt: { fontSize: 16, lineHeight: 25, color: theme.colors.ink, textAlign: 'center' },
  btn: { marginTop: theme.space(4), backgroundColor: theme.colors.primary, paddingHorizontal: 28, paddingVertical: 15, borderRadius: theme.radius.pill, alignSelf: 'center' },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
