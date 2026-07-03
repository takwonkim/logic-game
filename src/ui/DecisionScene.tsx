import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useGame } from '../state/gameStore';
import { resolveDecision } from '../game/session';
import { theme } from '../theme';

// 판 클리어 후 '지목' 장면. 암기가 아니라 완성된 보드를 보고 추론하게 한다.
export function DecisionScene() {
  const session = useGame((s) => s.session);
  const answer = useGame((s) => s.answerDecision);
  const hearts = useGame((s) => s.hearts);
  const [wrongPick, setWrongPick] = useState<string | null>(null);

  const derived = useMemo(() => (session ? resolveDecision(session) : null), [session]);
  if (!session || !derived) return null;

  const onPick = (opt: string) => {
    if (opt !== derived.answer) setWrongPick(opt);
    answer(opt);
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.badge}>
        <Text style={styles.badgeTxt}>🎉 이 판 클리어! 마지막 추론</Text>
      </View>

      {/* 완성된 보드(정보) — 여기서 답을 찾는다. */}
      <SolvedBoard />

      {/* 바로 묻지 않는다. 진실을 좁히는 단서부터 펼친다. */}
      {derived.clues.length > 0 && (
        <View style={styles.clues}>
          <Text style={styles.cluesTitle}>🧩 마지막 단서</Text>
          {derived.clues.map((c, i) => (
            <View key={i} style={styles.clueCard}>
              <Text style={styles.clueTxt}>{c}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.prompt}>{derived.prompt}</Text>
      {wrongPick && <Text style={styles.hint}>{session.decision.wrongText} (❤️ {hearts})</Text>}

      <View style={styles.options}>
        {derived.options.map((opt) => (
          <Pressable
            key={opt}
            onPress={() => onPick(opt)}
            accessibilityRole="button"
            accessibilityLabel={`선택: ${opt}`}
            style={[styles.opt, wrongPick === opt && styles.optWrong]}
          >
            <Text style={styles.optTxt}>{opt}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

// 정답이 채워진 읽기전용 미니 보드.
function SolvedBoard() {
  const session = useGame((s) => s.session)!;
  const CELL = 44;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.boardScroll}>
      <View>
        <View style={styles.row}>
          <View style={{ width: 56 }} />
          {session.entityNames.map((name, e) => (
            <Text key={e} style={[styles.head, { width: CELL }]} numberOfLines={1}>
              {name}
            </Text>
          ))}
        </View>
        {session.cats.map((c, cat) => (
          <View key={c.key} style={styles.row}>
            <Text style={[styles.rowLabel, { width: 56 }]} numberOfLines={1}>
              {c.label}
            </Text>
            {session.entityNames.map((_, ent) => {
              const val = session.solutionByEnt[cat][ent];
              return (
                <View key={ent} style={[styles.mini, { width: CELL, height: CELL }]}>
                  <Text style={styles.miniIcon}>{c.values[val].icon}</Text>
                  <Text style={styles.miniTxt} numberOfLines={1}>
                    {c.values[val].name}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: theme.space(5), paddingTop: theme.space(8), width: '100%', maxWidth: 560, alignSelf: 'center' },
  badge: { alignSelf: 'center', backgroundColor: theme.colors.good, paddingHorizontal: 16, paddingVertical: 8, borderRadius: theme.radius.pill, marginBottom: theme.space(4) },
  badgeTxt: { color: '#fff', fontWeight: '800' },
  boardScroll: { backgroundColor: theme.colors.card, borderRadius: theme.radius.md, padding: theme.space(2), marginBottom: theme.space(4), ...theme.shadow },
  row: { flexDirection: 'row', alignItems: 'center' },
  head: { fontSize: 9, color: theme.colors.inkSoft, textAlign: 'center', marginHorizontal: 1 },
  rowLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.ink, textAlign: 'right', paddingRight: 4 },
  mini: { marginHorizontal: 1, marginVertical: 1, borderRadius: 6, backgroundColor: theme.colors.cell, alignItems: 'center', justifyContent: 'center' },
  miniIcon: { fontSize: 16 },
  miniTxt: { fontSize: 7, color: theme.colors.inkSoft },
  clues: { marginBottom: theme.space(4), gap: 8 },
  cluesTitle: { fontSize: 13, fontWeight: '800', color: theme.colors.inkSoft, marginBottom: 2 },
  clueCard: { backgroundColor: theme.colors.accentSoft, borderRadius: theme.radius.md, paddingVertical: 11, paddingHorizontal: 14, borderWidth: 1, borderColor: theme.colors.accent },
  clueTxt: { fontSize: 14, lineHeight: 20, color: theme.colors.ink, fontWeight: '600' },
  prompt: { fontSize: 19, fontWeight: '800', color: theme.colors.ink, textAlign: 'center', marginBottom: theme.space(3) },
  hint: { color: theme.colors.bad, textAlign: 'center', marginBottom: theme.space(2), fontWeight: '600' },
  options: { gap: 10 },
  opt: { backgroundColor: theme.colors.card, borderRadius: theme.radius.md, paddingVertical: 15, paddingHorizontal: 18, borderWidth: 1.5, borderColor: theme.colors.line, ...theme.shadow },
  optWrong: { borderColor: theme.colors.bad, backgroundColor: '#FFECEC' },
  optTxt: { fontSize: 16, fontWeight: '700', color: theme.colors.ink, textAlign: 'center' },
});
