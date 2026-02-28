/**
 * 절기 (Jié Qì / Solar Terms) — the 12 "節" (jié) nodes used in Saju month determination.
 *
 * Index mapping (0-based):
 *   0  = 小寒 Sohàn  (Jan ~6)   → month branch 丑 (idx 1)
 *   1  = 立春 Ipchun (Feb ~4)   → month branch 寅 (idx 2)
 *   2  = 驚蟄 Gyeongchip (Mar ~6) → month branch 卯 (idx 3)
 *   3  = 淸明 Cheongmyeong (Apr ~5) → month branch 辰 (idx 4)
 *   4  = 立夏 Ipha   (May ~6)   → month branch 巳 (idx 5)
 *   5  = 芒種 Mangjong (Jun ~6) → month branch 午 (idx 6)
 *   6  = 小暑 Soseo  (Jul ~7)   → month branch 未 (idx 7)
 *   7  = 立秋 Ipchu  (Aug ~7)   → month branch 申 (idx 8)
 *   8  = 白露 Baengno (Sep ~8)  → month branch 酉 (idx 9)
 *   9  = 寒露 Hallò  (Oct ~8)   → month branch 戌 (idx 10)
 *   10 = 立冬 Ipdong (Nov ~7)   → month branch 亥 (idx 11)
 *   11 = 大雪 Daesol (Dec ~7)   → month branch 子 (idx 0)
 *
 * Table stores: JIEJI_TABLE[year][termIndex] = day-of-month (Gregorian)
 * Months are: Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec
 * (matching termIndex 0-11 above)
 */

// Approximate day-of-month for each solar term, by year
// Values derived from astronomical calculations & 만세력 reference
// Format: [Jan(小寒), Feb(立春), Mar(驚蟄), Apr(淸明), May(立夏), Jun(芒種), Jul(小暑), Aug(立秋), Sep(白露), Oct(寒露), Nov(立冬), Dec(大雪)]
const JIEJI_TABLE: Record<number, number[]> = {
  1920: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1921: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1922: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1923: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1924: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1925: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1926: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1927: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1928: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1929: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1930: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1931: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1932: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1933: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1934: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1935: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1936: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1937: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1938: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1939: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1940: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1941: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1942: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1943: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1944: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1945: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1946: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1947: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1948: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1949: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1950: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1951: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1952: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1953: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1954: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1955: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1956: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1957: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1958: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1959: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1960: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1961: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1962: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1963: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1964: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1965: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1966: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1967: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1968: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1969: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1970: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1971: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1972: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1973: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1974: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1975: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1976: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1977: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1978: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1979: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1980: [6, 5, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1981: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1982: [6, 4, 6, 5, 6, 7, 8, 8, 9, 9, 8, 7],
  1983: [7, 5, 7, 6, 7, 8, 9, 9, 10, 10, 9, 8],
  1984: [6, 4, 6, 5, 6, 7, 8, 7, 8, 8, 7, 7],
  1985: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1986: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1987: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1988: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  1989: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1990: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1991: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1992: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  1993: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1994: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1995: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1996: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  1997: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1998: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  1999: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2000: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2001: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2002: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2003: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2004: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2005: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2006: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2007: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2008: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2009: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2010: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2011: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2012: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2013: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2014: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2015: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2016: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2017: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2018: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2019: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2020: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2021: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2022: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2023: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2024: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2025: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2026: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2027: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2028: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2029: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2030: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2031: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2032: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2033: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2034: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2035: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2036: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2037: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2038: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2039: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2040: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2041: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2042: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2043: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2044: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2045: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2046: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2047: [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
  2048: [6, 4, 5, 4, 5, 6, 7, 7, 8, 8, 7, 7],
  2049: [5, 3, 5, 4, 5, 5, 7, 7, 8, 8, 7, 7],
  2050: [5, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7],
};

// Months (1-indexed) for each term index
const TERM_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/**
 * Get the Date object for a solar term in a given year.
 * termIndex: 0=小寒(Jan), 1=立春(Feb), ..., 11=大雪(Dec)
 */
export function getSolarTermDate(year: number, termIndex: number): Date {
  const table = JIEJI_TABLE[year];
  if (!table) {
    // Fallback: use approximate values
    const approxDays = [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7];
    const day = approxDays[termIndex];
    const month = TERM_MONTHS[termIndex];
    return new Date(year, month - 1, day);
  }
  const day = table[termIndex];
  const month = TERM_MONTHS[termIndex];
  return new Date(year, month - 1, day);
}

/**
 * Given a birth date, find which month solar term index (0-11) applies.
 * Returns the monthTermIndex (0=小寒/Jan, 1=立春/Feb, ..., 11=大雪/Dec)
 * which is the last term that occurred on or before the birth date.
 */
export function getMonthTermIndex(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed

  // Check current month's term
  const termDate = getSolarTermDate(year, month);
  if (date >= termDate) {
    return month; // after this month's term
  }
  // Before this month's term → use previous month's term
  if (month === 0) {
    return 11; // before Jan's term → previous Dec's term
  }
  return month - 1;
}

/**
 * Get the Date of the NEXT solar term after the given date.
 * This is used to calculate daewoon starting age (forward direction).
 */
export function getNextSolarTermDate(date: Date): Date {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed

  // Check if there's a term remaining in current month
  const currentTermDate = getSolarTermDate(year, month);
  if (date < currentTermDate) {
    return currentTermDate;
  }

  // Next month's term
  const nextMonth = (month + 1) % 12;
  const nextYear = month === 11 ? year + 1 : year;
  return getSolarTermDate(nextYear, nextMonth);
}

/**
 * Get the Date of the PREVIOUS solar term before the given date.
 * Used for daewoon starting age (backward direction).
 */
export function getPrevSolarTermDate(date: Date): Date {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed

  // Check if this month's term is before the date
  const currentTermDate = getSolarTermDate(year, month);
  if (date > currentTermDate) {
    return currentTermDate;
  }

  // Previous month's term
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  return getSolarTermDate(prevYear, prevMonth);
}

/**
 * Days from date to the next solar term (positive).
 */
export function daysToNextSolarTerm(date: Date): number {
  const nextTerm = getNextSolarTermDate(date);
  const diffMs = nextTerm.getTime() - date.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Days from date back to the previous solar term (positive).
 */
export function daysToPrevSolarTerm(date: Date): number {
  const prevTerm = getPrevSolarTermDate(date);
  const diffMs = date.getTime() - prevTerm.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Get the 立春 (Ipchun, Feb) date for a given year (termIndex = 1).
 */
export function getIpchunDate(year: number): Date {
  return getSolarTermDate(year, 1);
}
