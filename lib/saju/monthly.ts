import { SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES, MONTH_STEM_STARTS } from './constants';

export interface MonthFortune {
  month: number; // 1-12 (Gregorian)
  stemIdx: number;
  branchIdx: number;
  stemHanja: string;
  branchHanja: string;
  stemKorean: string;
  branchKorean: string;
  element: string;
  clashes: string[];
  harmonies: string[];
}

// Branch clash pairs (충)
const BRANCH_CLASHES: [number, number][] = [
  [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11],
];

// Stem harmony pairs (합)
const STEM_HARMONIES: [number, number, string][] = [
  [0, 5, '토합'], [1, 6, '금합'], [2, 7, '수합'], [3, 8, '목합'], [4, 9, '화합'],
];

/**
 * Calculate monthly fortune for all 12 months of a given year.
 * Month pillar = same formula as birth month pillar,
 * using the current year's stem to determine month stems.
 */
export function getMonthlyFortune(chart: SajuChart, year: number): MonthFortune[] {
  // Year stem for the given year (adjusted for 立春, approximate)
  const yearStemIdx = ((year - 4) % 10 + 10) % 10;
  const stemStart = MONTH_STEM_STARTS[yearStemIdx % 5];

  const months: MonthFortune[] = [];

  // termIdx 0=小寒(Jan)..11=大雪(Dec)
  for (let termIdx = 0; termIdx < 12; termIdx++) {
    const branchIdx = (termIdx + 1) % 12;
    const monthIndex = (termIdx - 1 + 12) % 12; // from 立春 perspective
    const stemIdx = (stemStart + monthIndex) % 10;

    const stem = STEMS[stemIdx];
    const branch = BRANCHES[branchIdx];

    // Check interactions with natal chart
    const clashes: string[] = [];
    const harmonies: string[] = [];
    const chartPillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
    const pillarLabels = ['년', '월', '일', '시'];

    chartPillars.forEach((p, i) => {
      if (!p) return;

      // Branch clash
      for (const [a, b] of BRANCH_CLASHES) {
        if ((branchIdx === a && p.branch.index === b) || (branchIdx === b && p.branch.index === a)) {
          clashes.push(`${pillarLabels[i]}지 ${p.branch.hanja}와 충`);
        }
      }

      // Stem harmony
      for (const [a, b, label] of STEM_HARMONIES) {
        if ((stemIdx === a && p.stem.index === b) || (stemIdx === b && p.stem.index === a)) {
          harmonies.push(`${pillarLabels[i]}간 ${p.stem.hanja}과 ${label}`);
        }
      }
    });

    months.push({
      month: termIdx + 1, // Gregorian month (approximate)
      stemIdx,
      branchIdx,
      stemHanja: stem.hanja,
      branchHanja: branch.hanja,
      stemKorean: stem.korean,
      branchKorean: branch.korean,
      element: stem.element,
      clashes,
      harmonies,
    });
  }

  return months;
}
