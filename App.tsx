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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loading: { fontSize: 64 },
});
