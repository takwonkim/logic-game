import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

// 판을 다 맞히면(승리) 한 번 터지는 파티클 연출. 의존성 없이 Animated 로만.
// pointerEvents="none" 이라 밑의 UI 조작을 막지 않는다.
const EMOJIS = ['⭐', '✨', '🎉', '💫', '🌸', '🩷'];
const N = 16;
const PARTICLES = Array.from({ length: N }, (_, i) => ({
  emoji: EMOJIS[i % EMOJIS.length],
  angle: (i / N) * Math.PI * 2 + (i % 2 ? 0.22 : -0.22),
  dist: 120 + (i % 4) * 26,
  spin: i % 2 ? 240 : -240,
}));

export function WinBurst({ visible }: { visible: boolean }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    p.setValue(0);
    Animated.timing(p, {
      toValue: 1,
      duration: 950,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {PARTICLES.map((pt, i) => {
        const translateX = p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(pt.angle) * pt.dist] });
        const translateY = p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(pt.angle) * pt.dist - 36] });
        const scale = p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.2, 1.2, 0.9] });
        const opacity = p.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });
        const rotate = p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${pt.spin}deg`] });
        return (
          <Animated.Text
            key={i}
            style={[styles.particle, { opacity, transform: [{ translateX }, { translateY }, { scale }, { rotate }] }]}
          >
            {pt.emoji}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  particle: { position: 'absolute', fontSize: 30 },
});
