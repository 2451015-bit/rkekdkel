import { generateSandboxMissions, scaleMissionToDifficulty } from '../src/data/gameData';
import { MissionDifficulty } from '../src/types/game';
import { SimResult, SimTier, buildSimPreset, getSimAvgPartyLevel, simulateBattle } from '../src/utils/battleSim';

function summarize(list: SimResult[]) {
  const wins = list.filter((r) => r.winner === 'ALLY').length;
  const draws = list.filter((r) => r.winner === 'DRAW').length;
  const wr = Math.round((wins / list.length) * 100);
  const at = (list.reduce((s, r) => s + r.turns, 0) / list.length).toFixed(1);
  const al = (list.reduce((s, r) => s + r.aliveCount, 0) / list.length).toFixed(1);
  const hp = Math.round(list.reduce((s, r) => s + r.allyHpPct, 0) / list.length);
  const s0 = list[0];
  return { wr, draws, at, al, hp, s0 };
}

function runSuite() {
  console.log('=== PART A: NATIVE MISSIONS (generateSandboxMissions across seeds 1..6) ===');
  const tiers: SimTier[] = [
    'STARTER_SHU',
    'EARLY_MID',
    'MID_LATE',
    'MID_LATE_NEW_GEAR',
    'ENDGAME_MED_BOOK',
    'ENDGAME_HIGH_BOOK',
    'ENDGAME_NEW_GEAR',
  ];

  for (const tier of tiers) {
    const preset = buildSimPreset(tier);
    const avgLv = getSimAvgPartyLevel(preset.roster);
    console.log(`\n--- ${preset.name} (avgPartyLv=${avgLv.toFixed(1)}) ---`);
    console.log('Diff | Samples | WinRate | Draw | AvgTurns | Survivors | AllyHP% | EnemyCnt | BossLv | BossHP | BossATK | AllyHP | AllyATK');

    const byDiff = new Map<MissionDifficulty, SimResult[]>();
    for (let seed = 1; seed <= 10; seed++) {
      const missions = generateSandboxMissions(avgLv, seed);
      for (const m of missions) {
        const res = simulateBattle(preset, m, seed * 100 + m.difficulty * 7 + m.enemies.length);
        const list = byDiff.get(m.difficulty) ?? [];
        list.push(res);
        byDiff.set(m.difficulty, list);
      }
    }

    const sortedDiffs = [...byDiff.keys()].sort((a, b) => a - b);
    for (const d of sortedDiffs) {
      const list = byDiff.get(d)!;
      const { wr, draws, at, al, hp, s0 } = summarize(list);
      console.log(
        `  D${String(d).padEnd(2)} | ${String(list.length).padStart(7)} | ${String(wr + '%').padStart(7)} | ${String(draws).padStart(4)} | ${at.padStart(8)} | ${(al + '/' + s0.totalAllies).padStart(9)} | ${String(hp + '%').padStart(7)} | ${String(s0.enemyCount).padStart(8)} | ${String(s0.bossLv).padStart(6)} | ${String(s0.bossHp).padStart(6)} | ${String(s0.bossAtk).padStart(7)} | ${String(s0.allyAvgHp).padStart(6)} | ${String(s0.allyAvgAtk).padStart(7)}`
      );
    }
  }

  console.log('\n=== PART B: SCALED DIFFICULTY MATRIX (scaleMissionToDifficulty D1..D10 on representative tiers) ===');
  const matrixTiers: Array<{ tier: SimTier; diffs: MissionDifficulty[] }> = [
    { tier: 'STARTER_SHU', diffs: [1, 2, 3] },
    { tier: 'EARLY_MID', diffs: [1, 2, 3, 4] },
    { tier: 'MID_LATE_NEW_GEAR', diffs: [3, 4, 5, 6] },
    { tier: 'ENDGAME_MED_BOOK', diffs: [5, 6, 7, 8, 9, 10] },
    { tier: 'ENDGAME_HIGH_BOOK', diffs: [5, 6, 7, 8, 9, 10] },
    { tier: 'ENDGAME_NEW_GEAR', diffs: [5, 6, 7, 8, 9, 10] },
  ];

  for (const { tier, diffs } of matrixTiers) {
    const preset = buildSimPreset(tier);
    const avgLv = getSimAvgPartyLevel(preset.roster);
    console.log(`\n--- Scaled ${preset.name} (avgPartyLv=${avgLv.toFixed(1)}) ---`);
    console.log('Diff | Samples | WinRate | Draw | AvgTurns | Survivors | AllyHP% | EnemyCnt | BossLv | BossHP | BossATK | AllyHP | AllyATK');
    for (const d of diffs) {
      const list: SimResult[] = [];
      for (let seed = 1; seed <= 8; seed++) {
        const missions = generateSandboxMissions(avgLv, seed);
        for (const baseM of missions.slice(0, 3)) {
          const scaled = scaleMissionToDifficulty(baseM, d);
          list.push(simulateBattle(preset, scaled, seed * 1000 + d * 13));
        }
      }
      const { wr, draws, at, al, hp, s0 } = summarize(list);
      console.log(
        `  D${String(d).padEnd(2)} | ${String(list.length).padStart(7)} | ${String(wr + '%').padStart(7)} | ${String(draws).padStart(4)} | ${at.padStart(8)} | ${(al + '/' + s0.totalAllies).padStart(9)} | ${String(hp + '%').padStart(7)} | ${String(s0.enemyCount).padStart(8)} | ${String(s0.bossLv).padStart(6)} | ${String(s0.bossHp).padStart(6)} | ${String(s0.bossAtk).padStart(7)} | ${String(s0.allyAvgHp).padStart(6)} | ${String(s0.allyAvgAtk).padStart(7)}`
      );
    }
  }
}

runSuite();
