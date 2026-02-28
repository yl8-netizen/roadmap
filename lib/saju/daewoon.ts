import { Daewoon, Gender, SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES, MONTH_STEM_STARTS } from './constants';
import { daysToNextSolarTerm, daysToPrevSolarTerm, getMonthTermIndex } from './jieji';

function makePillar(stemIdx: number, branchIdx: number, label: string): Pillar {
  const stem = STEMS[((stemIdx % 10) + 10) % 10];
  const branch = BRANCHES[((branchIdx % 12) + 12) % 12];
  return { stem, branch, label };
}

/**
 * Determine if daewoon runs forward or backward.
 * Forward: Yang year + male, or Yin year + female
 * Backward: Yang year + female, or Yin year + male
 */
function isForwardDaewoon(yearStemIndex: number, gender: Gender): boolean {
  const isYangYear = yearStemIndex % 2 === 0;
  return (isYangYear && gender === 'male') || (!isYangYear && gender === 'female');
}

/**
 * Calculate the daewoon starting age from days count.
 * 3 days = 1 year, remainder days map to months.
 */
function daysToStartingAge(days: number): { years: number; months: number } {
  const years = Math.floor(days / 3);
  const remainingDays = days % 3;
  // Each remaining day = ~4 months (approximate: 1 day = 10/3 months... simplified to 4)
  const months = Math.round(remainingDays * 10 / 3);
  return { years, months };
}

/**
 * Calculate 10 daewoon periods starting from the month pillar of the birth chart.
 * Each daewoon advances (or retreats) one month pillar.
 */
export function calculateDaewoon(
  chart: SajuChart,
  gender: Gender,
  birthDateStr: string,
  birthYear: number
): Daewoon[] {
  const [by, bm, bd] = birthDateStr.split('-').map(Number);
  const birthDate = new Date(by, bm - 1, bd);

  const yearStemIdx = chart.year.stem.index;
  const forward = isForwardDaewoon(yearStemIdx, gender);

  // Calculate starting days
  let startDays: number;
  if (forward) {
    startDays = daysToNextSolarTerm(birthDate);
  } else {
    startDays = daysToPrevSolarTerm(birthDate);
  }

  const { years: startYears, months: startMonths } = daysToStartingAge(startDays);

  // Get the month term index at birth (which solar term month we're in)
  const birthTermIdx = getMonthTermIndex(birthDate);
  const birthYearStemIdx = chart.year.stem.index;

  // Generate 10 daewoon periods
  const daewoons: Daewoon[] = [];

  for (let i = 1; i <= 10; i++) {
    // Advance or retreat month term index
    const termOffset = forward ? i : -i;
    const termIdx = ((birthTermIdx + termOffset) % 12 + 12) % 12;

    // Branch: same logic as month pillar
    const branchIdx = (termIdx + 1) % 12;

    // Stem: need to figure out what year stem this corresponds to
    // Since month stem changes with year, we need the year for this daewoon
    // Approximate: each daewoon is 10 years, so we shift the year stem accordingly
    const yearOffset = forward ? Math.floor(i / 1) : -Math.floor(i / 1);
    // Actually, daewoon months advance independently; compute stem from the month index
    const monthIndex = (termIdx - 1 + 12) % 12; // months from 立春

    // Year stem for this daewoon pillar period
    // The month stem is determined by the year stem at the START of the daewoon period
    // For simplicity: use the birth year stem + the 60-cycle offset
    const cycleOffset = forward ? i : -i;
    // In the sexagenary cycle, each month pillar advances by 1
    const birthMonthStemIdx = chart.month.stem.index;
    const birthMonthBranchIdx = chart.month.branch.index;

    const stemIdx = ((birthMonthStemIdx + cycleOffset) % 10 + 10) % 10;
    const dBranchIdx = ((birthMonthBranchIdx + cycleOffset) % 12 + 12) % 12;

    const startAge = startYears + (i - 1) * 10;
    const startCalYear = birthYear + startAge;

    daewoons.push({
      index: i,
      startAge,
      startYear: startCalYear,
      pillar: makePillar(stemIdx, dBranchIdx, `${startAge}세`),
    });
  }

  return daewoons;
}

/**
 * Export the daewoon starting age info for display.
 */
export function getDaewoonStartInfo(
  chart: SajuChart,
  gender: Gender,
  birthDateStr: string
): { years: number; months: number; forward: boolean } {
  const [by, bm, bd] = birthDateStr.split('-').map(Number);
  const birthDate = new Date(by, bm - 1, bd);

  const yearStemIdx = chart.year.stem.index;
  const forward = isForwardDaewoon(yearStemIdx, gender);

  let startDays: number;
  if (forward) {
    startDays = daysToNextSolarTerm(birthDate);
  } else {
    startDays = daysToPrevSolarTerm(birthDate);
  }

  const { years, months } = daysToStartingAge(startDays);
  return { years, months, forward };
}
