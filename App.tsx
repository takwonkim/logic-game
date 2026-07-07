import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useGame } from './src/state/gameStore';
import { loadProgress } from './src/state/progressStore';
import { initFx } from './src/fx';
import { theme } from './src/theme';
import { HomeScreen } from './src/screens/Home';
import { StorySelectScreen } from './src/screens/StorySelect';
import { DifficultyPicker } from './src/ui/DifficultyPicker';
import { GameScreen } from './src/screens/Game';
import { DecisionScene } from './src/ui/DecisionScene';
import { Cutscene } from './src/ui/Cutscene';
import { ResultScreen } from './src/screens/Result';
import { GameOver } from './src/ui/GameOver';

export default function App() {
  const screen = useGame((s) => s.screen);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadProgress().finally(() => setReady(true));
    initFx();
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      {/* 넓은(웹/태블릿) 화면에서 폰 폭 컬럼으로 중앙 정렬 — 모바일에선 전체 폭. */}
      <View style={styles.frame}>
        {!ready ? (
          <View style={styles.center}>
            <Text style={styles.loading}>🧩</Text>
          </View>
        ) : (
          <>
            {screen === 'home' && <HomeScreen />}
            {screen === 'storySelect' && <StorySelectScreen />}
            {screen === 'difficulty' && <DifficultyPicker />}
            {screen === 'game' && <GameScreen />}
            {screen === 'decision' && <DecisionScene />}
            {screen === 'cutscene' && <Cutscene />}
            {screen === 'result' && <ResultScreen />}
            {screen === 'gameover' && <GameOver />}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loading: { fontSize: 64 },
});
