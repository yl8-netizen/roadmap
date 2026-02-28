import { SajuChart, ElementCount, Pillar, Element } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';
import { getHiddenStems } from './hidden-stems';

/**
 * Count elements across stems only (4 stems, 1 point each).
 */
export function countStemElements(chart: SajuChart): ElementCount {
  const counts: ElementCount = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean) as Pillar[];
  for (const p of pillars) {
    counts[p.stem.element] += 1;
  }
  return counts;
}

/**
 * Count elements across branches only (4 branches, main element).
 */
export function countBranchElements(chart: SajuChart): ElementCount {
  const counts: ElementCount = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean) as Pillar[];
  for (const p of pillars) {
    counts[p.branch.element] += 1;
  }
  return counts;
}

/**
 * Count elements from hidden stems (지장간).
 * Main (정기): 1.0, Middle (중기): 0.5, Residual (여기): 0.3
 */
export function countHiddenStemElements(chart: SajuChart): ElementCount {
  const counts: ElementCount = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean) as Pillar[];

  for (const p of pillars) {
    const hidden = getHiddenStems(p.branch.index);
    for (const h of hidden) {
      const weight = h.qiType === '정기' ? 1.0 : h.qiType === '중기' ? 0.5 : 0.3;
      counts[h.element as Element] += weight;
    }
  }

  return counts;
}

/**
 * Sum all element counts into a total.
 */
export function sumElements(...counts: ElementCount[]): ElementCount {
  const total: ElementCount = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const c of counts) {
    total.Wood += c.Wood;
    total.Fire += c.Fire;
    total.Earth += c.Earth;
    total.Metal += c.Metal;
    total.Water += c.Water;
  }
  return total;
}
