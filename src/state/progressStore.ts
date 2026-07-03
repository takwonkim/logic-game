// 진행도 로컬 저장(AsyncStorage). 스토리별 클리어한 판 수 / 스토리 클리어 여부.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Flavor } from '../engine';

const KEY = 'logicgame.progress.v1';

export type Progress = {
  // storyId → 클리어한 최대 판 index+1 (0 = 아직 없음)
  clearedCases: Record<string, number>;
  clearedStories: string[];
  lastFlavor: Flavor;
};

let cache: Progress = { clearedCases: {}, clearedStories: [], lastFlavor: 'kind' };

export async function loadProgress(): Promise<Progress> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) cache = { ...cache, ...JSON.parse(raw) };
  } catch {
    // 저장소 접근 실패 시 기본값 유지
  }
  return cache;
}

async function persist() {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // 무시(진행도 저장 실패는 치명적이지 않음)
  }
}

export function getProgress(): Progress {
  return cache;
}

export function markCaseCleared(storyId: string, caseIndex: number, flavor: Flavor) {
  const prev = cache.clearedCases[storyId] ?? 0;
  cache.clearedCases[storyId] = Math.max(prev, caseIndex + 1);
  cache.lastFlavor = flavor;
  void persist();
}

export function markStoryCleared(storyId: string) {
  if (!cache.clearedStories.includes(storyId)) cache.clearedStories.push(storyId);
  void persist();
}
