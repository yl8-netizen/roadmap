import { SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';

// 12운성 (Twelve Growth Stages / Poetal Law)
// Calculated based on day master (일간) against each branch

export const STAGE_NAMES = [
  { kr: '절(絶)', en: 'Extinction' },
  { kr: '태(胎)', en: 'Embryo' },
  { kr: '양(養)', en: 'Nurturing' },
  { kr: '장생(長生)', en: 'Birth' },
  { kr: '목욕(沐浴)', en: 'Bathing' },
  { kr: '관대(冠帶)', en: 'Crowning' },
  { kr: '건록(建祿)', en: 'Prosperity' },
  { kr: '제왕(帝旺)', en: 'Peak' },
  { kr: '쇠(衰)', en: 'Decline' },
  { kr: '병(病)', en: 'Illness' },
  { kr: '사(死)', en: 'Death' },
  { kr: '묘(墓)', en: 'Tomb' },
];

// Starting branch for 장생(長生, stage index 3) for each stem
// Yang stems go forward, Yin stems go backward through branches
// 甲: 장생 at 亥(11) → forward
// 乙: 장생 at 午(6) → backward
// 丙/戊: 장생 at 寅(2) → forward
// 丁/己: 장생 at 酉(9) → backward
// 庚: 장생 at 巳(5) → forward
// 辛: 장생 at 子(0) → backward
// 壬: 장생 at 申(8) → forward
// 癸: 장생 at 卯(3) → backward
const CHANGSEONG_BRANCH: Record<number, number> = {
  0: 11,  // 甲 → 亥
  1: 6,   // 乙 → 午
  2: 2,   // 丙 → 寅
  3: 9,   // 丁 → 酉
  4: 2,   // 戊 → 寅
  5: 9,   // 己 → 酉
  6: 5,   // 庚 → 巳
  7: 0,   // 辛 → 子
  8: 8,   // 壬 → 申
  9: 3,   // 癸 → 卯
};

/**
 * Get the 12운성 stage index for a given day stem and branch.
 * Yang stems: count forward from 장생 branch
 * Yin stems: count backward from 장생 branch
 */
export function getGrowthStage(dayStemIdx: number, branchIdx: number): number {
  const csb = CHANGSEONG_BRANCH[dayStemIdx];
  const isYang = dayStemIdx % 2 === 0;

  // 장생 is stage index 3
  let offset: number;
  if (isYang) {
    offset = ((branchIdx - csb) % 12 + 12) % 12;
  } else {
    offset = ((csb - branchIdx) % 12 + 12) % 12;
  }

  // offset 0 = 장생 = stage 3
  return (offset + 3) % 12;
}

export interface GrowthStageResult {
  position: string;
  branchHanja: string;
  branchKorean: string;
  stageIdx: number;
  stageKr: string;
  stageEn: string;
}

export function getChartGrowthStages(chart: SajuChart): GrowthStageResult[] {
  const dayStemIdx = chart.day.stem.index;
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];

  return pillars.map((p, i) => {
    if (!p) return { position: labels[i], branchHanja: '—', branchKorean: '', stageIdx: -1, stageKr: '—', stageEn: '' };
    const stageIdx = getGrowthStage(dayStemIdx, p.branch.index);
    const stage = STAGE_NAMES[stageIdx];
    return {
      position: labels[i],
      branchHanja: p.branch.hanja,
      branchKorean: p.branch.korean,
      stageIdx,
      stageKr: stage.kr,
      stageEn: stage.en,
    };
  });
}
