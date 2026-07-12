// 앱 전역 상태: 화면 라우팅 + 현재 판(session) 플레이 상태.
// "Simplicity First": 별도 네비게이션 라이브러리 없이 store 로 화면을 전환한다.

import { create } from 'zustand';
import { Flavor, DIFFICULTY, deduceGrid } from '../engine';
import { Story } from '../content/types';
import {
  Session,
  buildSession,
  initialRevealCount,
  resolveDecision,
  seedFor,
} from '../game/session';
import { getStory } from '../content/stories';
import { markCaseCleared, markStoryCleared } from './progressStore';
import { fxPlace, fxWin, fxError, fxHint, fxClue } from '../fx';

export type Screen =
  | 'home'
  | 'storySelect'
  | 'difficulty'
  | 'game'
  | 'decision'
  | 'cutscene'
  | 'result'
  | 'gameover';

type Board = (number | null)[][]; // [cat][ent] = val | null

export type CheckFeedback =
  | { wrong: number; kind: 'error' | 'win' | 'incomplete' }
  | null;

type State = {
  screen: Screen;
  // 선택 컨텍스트
  story: Story | null;
  caseIndex: number;
  flavor: Flavor;
  // 현재 세션
  session: Session | null;
  board: Board;
  locked: boolean[][]; // [cat][ent]
  memo: boolean[][][]; // [cat][ent][val]
  hearts: number;
  hints: number;
  revealed: number; // 공개된 단서 수
  selected: { cat: number; ent: number } | null;
  sheetAnchor: { x: number; y: number } | null; // 값 선택 팝오버를 띄울 화면 좌표(탭 위치)
  memoMode: boolean;
  viewMode: 'cards' | 'grid'; // 보드 표시: 프로필 카드 vs 정렬 그리드
  feedback: CheckFeedback;
  status: 'playing' | 'won' | 'lost';
  cutsceneText: string;
  pendingCase: number; // 컷신 다음에 시작할 판 index

  // 네비/셀렉션
  goHome: () => void;
  openStorySelect: () => void;
  chooseStory: (storyId: string) => void;
  chooseFlavor: (flavor: Flavor) => void;

  // 판 진행
  startCase: (caseIndex: number, salt?: number) => void;
  retryCase: () => void; // 같은 퍼즐 재도전
  restartStory: () => void;
  lowerDifficulty: () => void;

  // 플레이 액션
  selectCell: (cat: number, ent: number, x?: number, y?: number) => void;
  setValue: (val: number) => void;
  toggleMemo: (val: number) => void;
  setMemoMode: (on: boolean) => void;
  toggleView: () => void;
  closeSheet: () => void;
  useHint: () => void;
  revealClue: () => void;
  autoReveal: (silent?: boolean) => void; // 막히면(놓을 강제 칸이 없으면) 자동으로 단서 공개
  clearFeedback: () => void;

  // 결정(지목)
  answerDecision: (option: string) => void;
  proceedFromCutscene: () => void;
};

function emptyBoard(K: number, N: number): Board {
  return Array.from({ length: K }, () => new Array(N).fill(null));
}
function falseGrid(K: number, N: number): boolean[][] {
  return Array.from({ length: K }, () => new Array(N).fill(false));
}
// 메모 배열: memo[cat][ent][val]. val 차원은 카테고리별 pool 크기(디코이는 N 보다 큼).
function memoGrid(pools: number[], N: number): boolean[][][] {
  return pools.map((p) => Array.from({ length: N }, () => new Array(p).fill(false)));
}

// 셀 (cat,ent) 를 val 로 채우되, 같은 값 그룹이면 그룹 전체를 함께 채운다(연동 칸).
// 그룹은 정답상 값이 동일하므로 한 칸이 정답이면 그룹 전체가 정답.
function fillLinked(b: Board, session: Session, cat: number, ent: number, val: number | null) {
  b[cat][ent] = val;
  const g = session.groups.find((gr) => gr.cat === cat && gr.ents.includes(ent));
  if (g) for (const e of g.ents) b[cat][e] = val;
}

const ORDER: Flavor[] = ['kind', 'mild', 'normal', 'spicy', 'hell'];

export const useGame = create<State>((set, get) => ({
  screen: 'home',
  story: null,
  caseIndex: 0,
  flavor: 'kind',
  session: null,
  board: [],
  locked: [],
  memo: [],
  hearts: 0,
  hints: 0,
  revealed: 0,
  selected: null,
  sheetAnchor: null,
  memoMode: false,
  viewMode: 'grid',
  feedback: null,
  status: 'playing',
  cutsceneText: '',
  pendingCase: 0,

  goHome: () => set({ screen: 'home' }),
  openStorySelect: () => set({ screen: 'storySelect' }),
  chooseStory: (storyId) => {
    const story = getStory(storyId);
    set({ story, screen: 'difficulty' });
  },
  chooseFlavor: (flavor) => {
    const { story } = get();
    if (!story) return;
    set({
      flavor,
      pendingCase: 0,
      cutsceneText: `${story.intro}\n\n${story.cases[0].brief}`,
      screen: 'cutscene',
    });
  },

  startCase: (caseIndex, salt = 0) => {
    const { story, flavor } = get();
    if (!story) return;
    const c = story.cases[caseIndex];
    const seed = seedFor(story.id, caseIndex, flavor, salt);
    const session = buildSession(story.id, c, caseIndex, flavor, seed);
    const spec = DIFFICULTY[flavor];

    const board = emptyBoard(session.K, session.N);
    const locked = falseGrid(session.K, session.N);
    for (const lk of session.locks) {
      const v = session.solutionByEnt[lk.cat][lk.ent];
      // 잠금 셀이 그룹에 속하면 그룹 전체를 함께 공개·잠금(연동 칸의 일관성).
      const g = session.groups.find((gr) => gr.cat === lk.cat && gr.ents.includes(lk.ent));
      const ents = g ? g.ents : [lk.ent];
      for (const e of ents) {
        board[lk.cat][e] = v;
        locked[lk.cat][e] = true;
      }
    }

    set({
      screen: 'game',
      caseIndex,
      session,
      board,
      locked,
      memo: memoGrid(session.shape.pool, session.N),
      hearts: spec.hearts,
      hints: spec.hints,
      revealed: initialRevealCount(session),
      selected: null,
      memoMode: false,
      feedback: null,
      status: 'playing',
    });
    // 시작 시 놓을 수 있는 강제 칸이 하나도 없으면(막힘) 조용히 단서 공개.
    get().autoReveal(true);
  },

  retryCase: () => get().startCase(get().caseIndex, 0),
  restartStory: () => get().startCase(0, 0),
  lowerDifficulty: () => {
    const idx = ORDER.indexOf(get().flavor);
    const flavor = ORDER[Math.max(0, idx - 1)];
    set({ flavor });
    get().startCase(0, 0);
  },

  selectCell: (cat, ent, x, y) => {
    if (get().status !== 'playing') return;
    if (get().locked[cat]?.[ent]) return;
    const anchor = x !== undefined && y !== undefined ? { x, y } : null;
    set({ selected: { cat, ent }, sheetAnchor: anchor });
  },
  closeSheet: () => set({ selected: null }),
  setMemoMode: (on) => set({ memoMode: on }),
  toggleView: () => set((s) => ({ viewMode: s.viewMode === 'cards' ? 'grid' : 'cards' })),

  // 즉시 채점: 누르는 즉시 맞/틀 판정. 틀리면 놓지 않고 하트를 깎는다.
  setValue: (val) => {
    const { selected, board, session, hearts } = get();
    if (!selected || !session) return;
    const correct = session.solutionByEnt[selected.cat][selected.ent];

    if (val !== correct) {
      // 오답 → 하트 차감(놓지 않음). 0이면 게임오버.
      fxError();
      const hp = hearts - 1;
      if (hp <= 0) {
        set({ hearts: 0, status: 'lost', screen: 'gameover', selected: null, feedback: { wrong: 1, kind: 'error' } });
      } else {
        set({ hearts: hp, selected: null, feedback: { wrong: 1, kind: 'error' } });
      }
      return;
    }

    // 정답 → 배치(그룹이면 연동 칸 전체).
    const b = board.map((r) => r.slice());
    fillLinked(b, session, selected.cat, selected.ent, val);
    set({ board: b, selected: null, feedback: null });
    fxPlace();

    // 모든 칸이 채워졌으면(즉시 채점이라 전부 정답) 승리.
    let filled = 0;
    for (let cat = 0; cat < session.K; cat++)
      for (let ent = 0; ent < session.N; ent++) if (b[cat][ent] !== null) filled++;
    if (filled === session.K * session.N) {
      set({ status: 'won', feedback: { wrong: 0, kind: 'win' } });
      fxWin();
      return;
    }
    get().autoReveal();
  },
  toggleMemo: (val) => {
    const { selected, memo } = get();
    if (!selected) return;
    const m = memo.map((r) => r.map((c) => c.slice()));
    m[selected.cat][selected.ent][val] = !m[selected.cat][selected.ent][val];
    set({ memo: m });
  },

  useHint: () => {
    const { session, board, locked, hints } = get();
    if (!session || hints <= 0 || get().status !== 'playing') return;
    // 아직 비었거나 틀린 셀 하나를 정답으로 채운다.
    const cands: { cat: number; ent: number }[] = [];
    for (let cat = 0; cat < session.K; cat++)
      for (let ent = 0; ent < session.N; ent++) {
        if (locked[cat][ent]) continue;
        const correct = session.solutionByEnt[cat][ent];
        if (board[cat][ent] !== correct) cands.push({ cat, ent });
      }
    if (cands.length === 0) return;
    const pick = cands[0];
    const b = board.map((r) => r.slice());
    fillLinked(b, session, pick.cat, pick.ent, session.solutionByEnt[pick.cat][pick.ent]);
    set({ board: b, hints: hints - 1, feedback: null });
    fxHint();
    // 힌트로 마지막 칸을 채웠으면 승리.
    let filled = 0;
    for (let cat = 0; cat < session.K; cat++)
      for (let ent = 0; ent < session.N; ent++) if (b[cat][ent] !== null) filled++;
    if (filled === session.K * session.N) {
      set({ status: 'won', feedback: { wrong: 0, kind: 'win' } });
      fxWin();
      return;
    }
    get().autoReveal();
  },

  revealClue: () => {
    const { revealed, session } = get();
    if (!session) return;
    if (revealed < session.constraints.length) set({ revealed: revealed + 1 });
  },

  // 막힘 감지: 현재 공개 단서로 '강제되지만 아직 안 놓인 칸'이 하나도 없고, 아직 전부
  // 확정되지도 않았으면 → 플레이어가 놓을 수 있는 게 없다(막힘). 새 강제 칸이 생길 때까지
  // 또는 전부 확정될 때까지 단서를 자동 공개한다.
  autoReveal: (silent = false) => {
    const { session, board, status } = get();
    if (!session || status !== 'playing') return;
    const T = session.constraints.length;
    let revealed = get().revealed;
    let added = 0;
    while (revealed < T) {
      const grid = deduceGrid(session.constraints.slice(0, revealed), session.shape, session.groups);
      let forcedEmpty = false;
      let anyUndetermined = false;
      for (let cat = 0; cat < session.K; cat++)
        for (let ent = 0; ent < session.N; ent++) {
          if (grid[cat][ent] === null) anyUndetermined = true;
          else if (board[cat][ent] === null) forcedEmpty = true;
        }
      if (forcedEmpty) break; // 놓을 강제 칸이 남아있음 → 막힘 아님
      if (!anyUndetermined) break; // 공개분이 전부 확정 → 채우기만 하면 됨(막힘 아님)
      revealed++;
      added++;
    }
    if (added > 0) {
      // 배너는 띄우지 않는다. 새로 공개된 단서 카드가 트레이에서 슬라이드-인 하며 알린다.
      set({ revealed });
      if (!silent) fxClue();
    }
  },
  clearFeedback: () => set({ feedback: null }),

  // 승리 후 결정 화면으로 넘어가기 위한 진입(check 성공 시 UI가 호출).
  answerDecision: (option) => {
    const { session, story, caseIndex, hearts } = get();
    if (!session || !story) return;
    const { answer } = resolveDecision(session);
    if (option === answer) {
      fxWin();
      markCaseCleared(story.id, caseIndex, session.flavor);
      if (caseIndex + 1 < story.cases.length) {
        set({
          screen: 'cutscene',
          pendingCase: caseIndex + 1,
          cutsceneText: story.cases[caseIndex + 1].brief,
        });
      } else {
        markStoryCleared(story.id);
        set({ screen: 'result' });
      }
    } else {
      fxError();
      const hp = hearts - 1;
      if (hp <= 0) {
        set({ hearts: 0, status: 'lost', screen: 'gameover' });
      } else {
        set({ hearts: hp });
      }
    }
  },

  proceedFromCutscene: () => {
    get().startCase(get().pendingCase, 0);
  },
}));

// 승리 확정 후 결정 화면으로 이동(게임 화면에서 호출).
export function goToDecision() {
  useGame.setState({ screen: 'decision' });
}
