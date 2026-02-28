import { SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';

// 지장간 (Hidden Stems) per branch with 여기/중기/정기 labels
// Format: [branchIdx] = [[stemIdx, label], ...]
// 여기(餘氣) = Residual Qi, 중기(中氣) = Middle Qi, 정기(正氣) = Main Qi

export interface HiddenStemEntry {
  stemIdx: number;
  hanja: string;
  korean: string;
  element: string;
  qiType: '여기' | '중기' | '정기';
  qiLabel: string; // "Residual Qi" etc.
}

const HIDDEN_STEMS_TABLE: Record<number, [number, '여기' | '중기' | '정기'][]> = {
  0:  [[8, '중기'], [9, '여기']],                         // 자: 임(중기), 계(여기) → wait
  // Per the prompt's table:
  // 자=임계, 축=기신계, 인=무병갑, 묘=갑을, 진=을계무, 사=무경병
  // 오=병기정, 미=정을기, 신=무임경, 유=경신, 술=신정무, 해=무갑임
  // Standard ordering: 여기 → 중기 → 정기 (residual → middle → main)
};

// Rebuild with correct 여기/중기/정기 ordering
// The LAST stem listed is 정기 (Main Qi), middle is 중기, first is 여기
function buildTable(): Record<number, [number, '여기' | '중기' | '정기'][]> {
  // [branchIdx]: stemIndices ordered as [여기, 중기, 정기] or [여기, 정기] or [정기]
  const raw: Record<number, number[]> = {
    0:  [8, 9],           // 자: 임, 계 → 임=여기, 계=정기...
    // Actually per standard 지장간:
    // 자: 임(정기), 계(여기) — but some systems differ. Let me use the prompt's order.
    // The prompt says: 자=임계 → listed order
  };

  // Let me just define them directly per standard saju convention:
  // Branch → [여기, 중기, 정기] (or fewer entries)
  return {
    0:  [[9, '여기'], [8, '정기']],                           // 자: 계(여기), 임(정기)
    1:  [[9, '여기'], [7, '중기'], [5, '정기']],              // 축: 계(여기), 신(중기), 기(정기)
    2:  [[4, '여기'], [2, '중기'], [0, '정기']],              // 인: 무(여기), 병(중기), 갑(정기)
    3:  [[0, '여기'], [1, '정기']],                           // 묘: 갑(여기), 을(정기)
    4:  [[1, '여기'], [9, '중기'], [4, '정기']],              // 진: 을(여기), 계(중기), 무(정기)
    5:  [[4, '여기'], [6, '중기'], [2, '정기']],              // 사: 무(여기), 경(중기), 병(정기)
    6:  [[2, '여기'], [5, '중기'], [3, '정기']],              // 오: 병(여기), 기(중기), 정(정기)
    7:  [[3, '여기'], [1, '중기'], [5, '정기']],              // 미: 정(여기), 을(중기), 기(정기)
    8:  [[4, '여기'], [8, '중기'], [6, '정기']],              // 신: 무(여기), 임(중기), 경(정기)
    9:  [[6, '여기'], [7, '정기']],                           // 유: 경(여기), 신(정기)
    10: [[7, '여기'], [3, '중기'], [4, '정기']],              // 술: 신(여기), 정(중기), 무(정기)
    11: [[4, '여기'], [0, '중기'], [8, '정기']],              // 해: 무(여기), 갑(중기), 임(정기)
  };
}

const TABLE = buildTable();

const QI_LABELS: Record<string, string> = {
  '여기': 'Residual Qi',
  '중기': 'Middle Qi',
  '정기': 'Main Qi',
};

/** Returns the 정기 (main qi) stem index for a branch. Used for branch 십신. */
export function getMainHiddenStem(branchIdx: number): number {
  const entries = TABLE[branchIdx] || [];
  const jeonggi = entries.find(([, qi]) => qi === '정기');
  return jeonggi ? jeonggi[0] : entries[entries.length - 1]?.[0] ?? 0;
}

export function getHiddenStems(branchIdx: number): HiddenStemEntry[] {
  const entries = TABLE[branchIdx] || [];
  return entries.map(([stemIdx, qiType]) => ({
    stemIdx,
    hanja: STEMS[stemIdx].hanja,
    korean: STEMS[stemIdx].korean,
    element: STEMS[stemIdx].element,
    qiType,
    qiLabel: QI_LABELS[qiType],
  }));
}

export interface PillarHiddenStems {
  position: string;
  branchHanja: string;
  branchKorean: string;
  hiddenStems: HiddenStemEntry[];
}

export function getChartHiddenStems(chart: SajuChart): PillarHiddenStems[] {
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];

  return pillars.map((p, i) => {
    if (!p) return { position: labels[i], branchHanja: '—', branchKorean: '', hiddenStems: [] };
    return {
      position: labels[i],
      branchHanja: p.branch.hanja,
      branchKorean: p.branch.korean,
      hiddenStems: getHiddenStems(p.branch.index),
    };
  });
}
