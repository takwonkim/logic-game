import { Story } from '../types';
import { S001 } from './S001';
import { S002 } from './S002';
import { S003 } from './S003';
import { S004 } from './S004';
import { S005 } from './S005';
import { S006 } from './S006';
import { S007 } from './S007';
import { S008 } from './S008';
import { S009 } from './S009';
import { S010 } from './S010';
import { S011 } from './S011';
import { S012 } from './S012';
import { S013 } from './S013';
import { S014 } from './S014';
import { S015 } from './S015';
import { S016 } from './S016';
import { S017 } from './S017';
import { S018 } from './S018';
import { S019 } from './S019';
import { S020 } from './S020';
import { generateTemplatedStories } from '../storyTemplates';

// 정성 작성 스토리 20개(명세 7단계 권장 비율).
const HAND: Story[] = [
  S001, S002, S003, S004, S005, S006, S007, S008, S009, S010,
  S011, S012, S013, S014, S015, S016, S017, S018, S019, S020,
];

// 나머지 80개는 테마 템플릿 + 소재 풀 조합으로 100개까지 채운다.
const TOTAL = 100;
const GENERATED = generateTemplatedStories(TOTAL - HAND.length, HAND.length + 1);

export const STORIES: Story[] = [...HAND, ...GENERATED];

export function getStory(id: string): Story {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown story ${id}`);
  return s;
}
