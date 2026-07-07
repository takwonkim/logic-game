import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Animated } from 'react-native';
import { TopBar } from '../ui/TopBar';
import { Board } from '../ui/Board';
import { ClueTray } from '../ui/ClueTray';
import { ValueSheet } from '../ui/ValueSheet';
import { WinBurst } from '../ui/WinBurst';
import { useGame, goToDecision } from '../state/gameStore';
import { theme } from '../theme';

export function GameScreen() {
  const status = useGame((s) => s.status);
  const feedback = useGame((s) => s.feedback);
  const useHint = useGame((s) => s.useHint);
  const hints = useGame((s) => s.hints);

  const won = status === 'won';

  // 오답 시 보드 흔들림 + 피드백 배너 등장 애니메이션.
  const shake = useRef(new Animated.Value(0)).current;
  const banner = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!feedback) return;
    banner.setValue(0);
    Animated.spring(banner, { toValue: 1, useNativeDriver: true, friction: 7, tension: 90 }).start();
    if (feedback.kind === 'error') {
      shake.setValue(0);
      Animated.sequence(
        [1, -1, 1, -0.6, 0].map((v) =>
          Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: true })
        )
      ).start();
    }
  }, [feedback]);
  const shakeX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-9, 9] });

  return (
    <View style={{ flex: 1 }}>
      <TopBar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: theme.space(4) }}>
        <Animated.View style={{ transform: [{ translateX: shakeX }] }}>
          <Board />
        </Animated.View>

        {feedback && (
          <Animated.View
            style={[
              styles.banner,
              feedback.kind === 'win' && { backgroundColor: theme.colors.good },
              feedback.kind === 'error' && { backgroundColor: theme.colors.bad },
              feedback.kind === 'incomplete' && { backgroundColor: theme.colors.warn },
              {
                opacity: banner,
                transform: [
                  { translateY: banner.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) },
                ],
              },
            ]}
          >
            <Text style={styles.bannerTxt}>
              {feedback.kind === 'win' && '완벽해요! 모든 칸이 정답이에요 🎉'}
              {feedback.kind === 'error' && '틀렸어요! 하트가 줄었어요 💔'}
              {feedback.kind === 'incomplete' && '아직 맞지만 비어 있는 칸이 있어요.'}
            </Text>
          </Animated.View>
        )}

        <ClueTray />
      </ScrollView>

      <View style={styles.dock}>
        {won ? (
          <Pressable
            onPress={goToDecision}
            accessibilityRole="button"
            accessibilityLabel="다음으로 진행"
            style={[styles.action, styles.win]}
          >
            <Text style={styles.winTxt}>다음으로 →</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={useHint}
            accessibilityRole="button"
            accessibilityLabel={`힌트 사용, 남은 ${hints}개`}
            accessibilityState={{ disabled: hints <= 0 }}
            style={[styles.action, styles.hint, hints <= 0 && styles.disabled]}
          >
            <Text style={styles.hintTxt}>💡 힌트 {hints}</Text>
          </Pressable>
        )}
      </View>

      <ValueSheet />
      <WinBurst visible={won} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { marginHorizontal: theme.space(3), marginTop: theme.space(2), padding: theme.space(3), borderRadius: theme.radius.md },
  bannerTxt: { color: '#fff', fontWeight: '700', textAlign: 'center' },
  dock: { flexDirection: 'row', gap: 10, padding: theme.space(3), borderTopWidth: 1, borderTopColor: theme.colors.line, backgroundColor: theme.colors.bg },
  action: { flex: 1, paddingVertical: 15, borderRadius: theme.radius.md, alignItems: 'center' },
  hint: { backgroundColor: theme.colors.accentSoft },
  hintTxt: { color: theme.colors.accent, fontWeight: '800' },
  win: { backgroundColor: theme.colors.good },
  winTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  disabled: { opacity: 0.4 },
});
