import { Pillar, SajuChart } from '@/types/saju';
import { STEMS, BRANCHES, MONTH_STEM_STARTS } from './constants';
import { getIpchunDate, getMonthTermIndex } from './jieji';

/**
 * Calculate Julian Day Number for a Gregorian date.
 * This is needed for accurate day pillar calculation.
 */
function toJulianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y +
    Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/**
 * Build a Pillar object from stem and branch indices.
 */
function makePillar(stemIdx: number, branchIdx: number, label: string): Pillar {
  const stem = STEMS[((stemIdx % 10) + 10) % 10];
  const branch = BRANCHES[((branchIdx % 12) + 12) % 12];
  return { stem, branch, label };
}

/**
 * Calculate the Year Pillar (년주).
 * Adjusts year if birth is before 立春 of that year.
 */
function calcYearPillar(date: Date): Pillar {
  const year = date.getFullYear();
  const ipchun = getIpchunDate(year);

  // If birth is before 立春, use previous year's cycle
  const adjustedYear = date < ipchun ? year - 1 : year;

  const stemIdx = ((adjustedYear - 4) % 10 + 10) % 10;
  const branchIdx = ((adjustedYear - 4) % 12 + 12) % 12;

  return makePillar(stemIdx, branchIdx, '년(年)');
}

/**
 * Calculate the Month Pillar (월주).
 * monthTermIndex: which of the 12 절 the date falls in (0=小寒, 1=立春, ..., 11=大雪)
 * Branch cycle: 小寒(idx0)→丑, 立春(idx1)→寅, ..., 大雪(idx11)→子
 * So branchIdx = (termIdx + 1) % 12  [0→1(丑), 1→2(寅), ..., 11→0(子)]
 */
function calcMonthPillar(date: Date, yearPillar: Pillar): Pillar {
  const termIdx = getMonthTermIndex(date);
  // Branch: termIdx 0 (小寒/Jan) = 丑 (branch 1), termIdx 1 (立春/Feb) = 寅 (branch 2), ...
  const branchIdx = (termIdx + 1) % 12;

  const yearStemIdx = yearPillar.stem.index;
  const stemStart = MONTH_STEM_STARTS[yearStemIdx % 5];
  // monthIndex within the year: 立春=0, 驚蟄=1, ..., 小寒=11
  // Reframe: monthIndex from 立春(termIdx=1) perspective
  const monthIndex = (termIdx - 1 + 12) % 12;
  const stemIdx = (stemStart + monthIndex) % 10;

  return makePillar(stemIdx, branchIdx, '월(月)');
}

/**
 * Calculate the Day Pillar (일주).
 * Uses the standard 만세력 formula:
 *   stemIdx  = (JDN + 9) % 10
 *   branchIdx = (JDN + 1) % 12
 * Verified: 1986-08-12 = 戊子 (KASI 만세력 기준)
 */
function calcDayPillar(date: Date): Pillar {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const jdn = toJulianDayNumber(year, month, day);
  const stemIdx = (jdn + 9) % 10;
  const branchIdx = (jdn + 1) % 12;

  return makePillar(stemIdx, branchIdx, '일(日)');
}

/**
 * Calculate the Hour Pillar (시주).
 * Hour branches:
 *   子: 23:00-00:59, 丑: 01:00-02:59, 寅: 03:00-04:59,
 *   卯: 05:00-06:59, 辰: 07:00-08:59, 巳: 09:00-10:59,
 *   午: 11:00-12:59, 未: 13:00-14:59, 申: 15:00-16:59,
 *   酉: 17:00-18:59, 戌: 19:00-20:59, 亥: 21:00-22:59
 */
function calcHourPillar(hour: number, dayPillar: Pillar): Pillar {
  // Map hour to branch index
  // 子 = 0 when hour is 23 or 0
  let branchIdx: number;
  if (hour === 23) {
    branchIdx = 0;
  } else {
    branchIdx = Math.floor((hour + 1) / 2) % 12;
  }

  const dayStemIdx = dayPillar.stem.index;
  const stemStart = [0, 2, 4, 6, 8][dayStemIdx % 5];
  const stemIdx = (stemStart + branchIdx) % 10;

  return makePillar(stemIdx, branchIdx, '시(時)');
}

/**
 * Main entry point: Calculate the Four Pillars chart.
 */
export function calculateFourPillars(
  dateStr: string,
  timeStr: string | null
): SajuChart {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);

  const yearPillar = calcYearPillar(date);
  const monthPillar = calcMonthPillar(date, yearPillar);
  const dayPillar = calcDayPillar(date);

  let hourPillar = null;
  if (timeStr) {
    const [h] = timeStr.split(':').map(Number);
    hourPillar = calcHourPillar(h, dayPillar);
  }

  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
  };
}
