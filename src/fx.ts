// 촉감(햅틱) + 효과음(SFX) 중앙 헬퍼.
// 원칙: 어떤 플랫폼에서도 죽지 않는다. 웹/미지원/로드 실패는 조용히 무시(no-op).
// 게임 로직(gameStore)에서 이벤트 시점에 fx* 를 호출한다.

import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const SOURCES = {
  place: require('../assets/sfx/place.wav'),
  win: require('../assets/sfx/win.wav'),
  error: require('../assets/sfx/error.wav'),
  hint: require('../assets/sfx/hint.wav'),
  clue: require('../assets/sfx/clue.wav'),
} as const;
type Sfx = keyof typeof SOURCES;

const players: Partial<Record<Sfx, AudioPlayer>> = {};
let started = false;

// 앱 시작 시 1회 호출. 무음 모드에서도 소리가 나도록 오디오 모드 설정 + 플레이어 준비.
export async function initFx(): Promise<void> {
  if (started) return;
  started = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
    for (const k of Object.keys(SOURCES) as Sfx[]) {
      players[k] = createAudioPlayer(SOURCES[k]);
    }
  } catch {
    // 오디오 초기화 실패(웹 자동재생 정책 등)는 무시 — 게임은 그대로 진행.
  }
}

function playSfx(name: Sfx): void {
  const p = players[name];
  if (!p) return;
  try {
    p.seekTo(0);
    p.play();
  } catch {
    // 재생 실패 무시.
  }
}

function haptic(kind: 'light' | 'success' | 'error' | 'warning'): void {
  try {
    if (kind === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // 햅틱 미지원 무시.
  }
}

// 이벤트별 조합(촉감 + 소리).
export const fxPlace = () => {
  haptic('light');
  playSfx('place');
};
export const fxWin = () => {
  haptic('success');
  playSfx('win');
};
export const fxError = () => {
  haptic('error');
  playSfx('error');
};
export const fxHint = () => {
  haptic('light');
  playSfx('hint');
};
export const fxClue = () => {
  haptic('warning');
  playSfx('clue');
};
