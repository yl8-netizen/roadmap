import { SajuChart, ElementCount, Pillar } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';

/**
 * Analyze five elements from the four pillars chart.
 *
 * Scoring:
 * - Each heavenly stem: 1.0 point for its element
 * - Each earthly branch:
 *   - Main hidden stem (first): 1.5 points
 *   - Secondary hidden stems: 0.5 points each
 */
export function analyzeElements(chart: SajuChart): ElementCount {
  const counts: ElementCount = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];

  for (const pillar of pillars) {
    if (!pillar) continue;

    // Heavenly stem: 1 point
    counts[pillar.stem.element] += 1.0;

    // Earthly branch hidden stems
    const branch = pillar.branch;
    const hiddenStems = branch.hiddenStems;

    if (hiddenStems.length > 0) {
      // Main hidden stem: 1.5 points
      const mainStem = STEMS[hiddenStems[0]];
      counts[mainStem.element] += 1.5;

      // Secondary hidden stems: 0.5 points each
      for (let i = 1; i < hiddenStems.length; i++) {
        const secStem = STEMS[hiddenStems[i]];
        counts[secStem.element] += 0.5;
      }
    }
  }

  return counts;
}

/**
 * Get total element points (for percentage calculation).
 */
export function getTotalElements(counts: ElementCount): number {
  return Object.values(counts).reduce((sum, v) => sum + v, 0);
}

/**
 * Get elements as percentages.
 */
export function getElementPercentages(counts: ElementCount): ElementCount {
  const total = getTotalElements(counts);
  if (total === 0) return { ...counts };
  return {
    Wood: Math.round((counts.Wood / total) * 100),
    Fire: Math.round((counts.Fire / total) * 100),
    Earth: Math.round((counts.Earth / total) * 100),
    Metal: Math.round((counts.Metal / total) * 100),
    Water: Math.round((counts.Water / total) * 100),
  };
}

/**
 * Calculate annual (세운) pillars for a range of years.
 * Each year's pillar = (year - 4) % 60 cycle.
 */
export function getAnnualPillar(year: number): { stemIdx: number; branchIdx: number } {
  const stemIdx = ((year - 4) % 10 + 10) % 10;
  const branchIdx = ((year - 4) % 12 + 12) % 12;
  return { stemIdx, branchIdx };
}
