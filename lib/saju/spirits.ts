import { SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';

// ── 천을귀인 (Heavenly Nobleman) ────────────────────────────────
// 갑무경=축미, 을기=자신, 병정=해유, 임계=사묘, 신=인오
const CHEONUL_TABLE: Record<number, number[]> = {
  0: [1, 7],   // 甲 → 丑未
  1: [0, 8],   // 乙 → 子申
  2: [11, 9],  // 丙 → 亥酉
  3: [11, 9],  // 丁 → 亥酉
  4: [1, 7],   // 戊 → 丑未
  5: [0, 8],   // 己 → 子申
  6: [1, 7],   // 庚 → 丑未
  7: [2, 6],   // 辛 → 寅午
  8: [5, 3],   // 壬 → 巳卯
  9: [5, 3],   // 癸 → 巳卯
};

export interface NoblesResult {
  dayStem: string;
  nobleBranches: { hanja: string; korean: string }[];
  found: { branch: string; position: string }[];
}

export function findNobles(chart: SajuChart): NoblesResult {
  const dayStemIdx = chart.day.stem.index;
  const nobleBranchIdxs = CHEONUL_TABLE[dayStemIdx];
  const nobleBranches = nobleBranchIdxs.map(idx => ({
    hanja: BRANCHES[idx].hanja,
    korean: BRANCHES[idx].korean,
  }));

  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];
  const found: { branch: string; position: string }[] = [];

  pillars.forEach((p, i) => {
    if (!p) return;
    if (nobleBranchIdxs.includes(p.branch.index)) {
      found.push({ branch: BRANCHES[p.branch.index].hanja + BRANCHES[p.branch.index].korean, position: labels[i] });
    }
  });

  return { dayStem: STEMS[dayStemIdx].hanja, nobleBranches, found };
}

// ── 공망 (Void / Empty) ─────────────────────────────────────────
function getCycleIndex(stemIdx: number, branchIdx: number): number {
  for (let n = 0; n < 60; n++) {
    if (n % 10 === stemIdx && n % 12 === branchIdx) return n;
  }
  return 0;
}

export function getVoidBranches(stemIdx: number, branchIdx: number): number[] {
  const cycleIdx = getCycleIndex(stemIdx, branchIdx);
  const decadeStart = Math.floor(cycleIdx / 10) * 10;
  const coveredBranches = new Set<number>();
  for (let i = 0; i < 10; i++) {
    coveredBranches.add((decadeStart + i) % 12);
  }
  const voidBranches: number[] = [];
  for (let b = 0; b < 12; b++) {
    if (!coveredBranches.has(b)) voidBranches.push(b);
  }
  return voidBranches;
}

export interface VoidResult {
  basis: string;
  pillarHanja: string;
  voidBranches: { hanja: string; korean: string }[];
  found: { branch: string; position: string }[];
}

export function findVoid(chart: SajuChart, basis: 'year' | 'day'): VoidResult {
  const pillar = basis === 'year' ? chart.year : chart.day;
  const voidBranchIdxs = getVoidBranches(pillar.stem.index, pillar.branch.index);
  const voidBranches = voidBranchIdxs.map(idx => ({
    hanja: BRANCHES[idx].hanja,
    korean: BRANCHES[idx].korean,
  }));

  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];
  const found: { branch: string; position: string }[] = [];

  pillars.forEach((p, i) => {
    if (!p) return;
    if (voidBranchIdxs.includes(p.branch.index)) {
      found.push({ branch: BRANCHES[p.branch.index].hanja + BRANCHES[p.branch.index].korean, position: labels[i] });
    }
  });

  return {
    basis: basis === 'year' ? '년주' : '일주',
    pillarHanja: pillar.stem.hanja + pillar.branch.hanja,
    voidBranches,
    found,
  };
}

// ── 12신살 (12 Spirit Stars) ────────────────────────────────────
// Based on year branch (연지) — from prompt.txt table
// 인오술년: 겁살=해, 재살=자, 천살=축, 지살=인, 년살=묘, 월살=진, 망신=사, 장성=오, 반안=미, 역마=신, 육해=유, 화개=술
// 신자진년: 겁살=사, 재살=오, 천살=미, 지살=신, 년살=유, 월살=술, 망신=해, 장성=자, 반안=축, 역마=인, 육해=묘, 화개=진
// 해묘미년: 겁살=신, 재살=유, 천살=술, 지살=해, 년살=자, 월살=축, 망신=인, 장성=묘, 반안=진, 역마=사, 육해=오, 화개=미
// 사유축년: 겁살=인, 재살=묘, 천살=진, 지살=사, 년살=오, 월살=미, 망신=신, 장성=유, 반안=술, 역마=해, 육해=자, 화개=축

const SPIRIT_STAR_NAMES = [
  { kr: '겁살', en: 'Robbery' },
  { kr: '재살', en: 'Disaster' },
  { kr: '천살', en: 'Heaven' },
  { kr: '지살', en: 'Earth' },
  { kr: '년살(도화)', en: 'Peach Blossom' },
  { kr: '월살', en: 'Month' },
  { kr: '망신살', en: 'Body Loss' },
  { kr: '장성살', en: 'General' },
  { kr: '반안살', en: 'Saddle' },
  { kr: '역마살', en: 'Post Horse' },
  { kr: '육해살', en: 'Six Harm' },
  { kr: '화개살', en: 'Canopy' },
];

// Mapped by 삼합 group → 12 branches for the 12 stars
const SPIRIT_MAP: Record<string, number[]> = {
  // 인오술 group: yearBranch 2,6,10
  '인오술': [11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  // 신자진 group: yearBranch 8,0,4
  '신자진': [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4],
  // 해묘미 group: yearBranch 11,3,7
  '해묘미': [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7],
  // 사유축 group: yearBranch 5,9,1
  '사유축': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1],
};

function getSpiritGroup(yearBranchIdx: number): string {
  if ([2, 6, 10].includes(yearBranchIdx)) return '인오술';
  if ([8, 0, 4].includes(yearBranchIdx)) return '신자진';
  if ([11, 3, 7].includes(yearBranchIdx)) return '해묘미';
  return '사유축'; // 5,9,1
}

export interface SpiritStarResult {
  starKr: string;
  starEn: string;
  branchHanja: string;
  branchKorean: string;
  foundAt: string[];
}

export function find12SpiritStars(chart: SajuChart): SpiritStarResult[] {
  const group = getSpiritGroup(chart.year.branch.index);
  const branchMap = SPIRIT_MAP[group];

  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];

  return SPIRIT_STAR_NAMES.map((star, i) => {
    const branchIdx = branchMap[i];
    const foundAt: string[] = [];
    pillars.forEach((p, pi) => {
      if (p && p.branch.index === branchIdx) foundAt.push(labels[pi]);
    });
    return {
      starKr: star.kr,
      starEn: star.en,
      branchHanja: BRANCHES[branchIdx].hanja,
      branchKorean: BRANCHES[branchIdx].korean,
      foundAt,
    };
  });
}

// ── 기타 신살 (Additional Spirit Stars) ─────────────────────────
// Extended list from prompt.txt

export interface AdditionalSpiritResult {
  name: string;
  found: boolean;
  positions: string[];
}

// Lookup helper
function findInChart(chart: SajuChart, targetBranch: number): string[] {
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];
  const found: string[] = [];
  pillars.forEach((p, i) => { if (p && p.branch.index === targetBranch) found.push(labels[i]); });
  return found;
}

function findStemInChart(chart: SajuChart, targetStem: number): string[] {
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];
  const found: string[] = [];
  pillars.forEach((p, i) => { if (p && p.stem.index === targetStem) found.push(labels[i]); });
  return found;
}

// 양인살: 갑=묘, 병=오, 무=오, 경=유, 임=자 (Yang stems only)
const YANGIN: Record<number, number> = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };

// 괴강살: 경진, 경술, 임진, 임술, 무진, 무술
const GOEGANG: [number, number][] = [[6,4],[6,10],[8,4],[8,10],[4,4],[4,10]];

// 백호대살
const BAEKHO: [number, number][] = [[0,4],[1,7],[2,10],[3,1],[4,4],[5,1],[6,4],[7,7],[8,10],[9,1]];

// 귀문관살 pairs (branch pairs)
const GWIMUN: [number, number][] = [[0,9],[1,6],[2,7],[3,8],[4,11],[5,10]];

// 문창귀인
const MUNCHANG: Record<number, number> = { 0:5, 1:6, 2:8, 3:9, 4:8, 5:9, 6:11, 7:0, 8:2, 9:3 };

// 건록
const GEONROK: Record<number, number> = { 0:2, 1:3, 2:5, 3:6, 4:5, 5:6, 6:8, 7:9, 8:11, 9:0 };

// 암록
const AMROK: Record<number, number> = { 0:11, 1:10, 2:8, 3:7, 4:8, 5:7, 6:5, 7:4, 8:2, 9:1 };

// 학당귀인
const HAKDANG: Record<number, number> = { 0:11, 1:6, 2:2, 3:9, 4:2, 5:9, 6:5, 7:0, 8:8, 9:3 };

// 문곡귀인 (stem-based: 갑=임, 을=계, 병=갑, 정=을, 무=병, 기=정, 경=무, 신=기, 임=경, 계=신)
const MUNGOK: Record<number, number> = { 0:8, 1:9, 2:0, 3:1, 4:2, 5:3, 6:4, 7:5, 8:6, 9:7 };

// 협록 (pairs of branches per day stem)
const HYEOPROK: Record<number, number[]> = { 0:[3,2], 1:[2,3], 2:[6,5], 3:[5,6], 4:[6,5], 5:[5,6], 6:[9,8], 7:[8,9], 8:[11,0], 9:[0,11] };

// 비인살
const BIIN: Record<number, number> = { 0:9, 1:8, 2:0, 3:11, 4:0, 5:11, 6:3, 7:2, 8:6, 9:5 };

// 현침살 (branch-based per day stem group)
const HYEONCHIM: Record<number, number[]> = { 0:[0], 1:[0], 2:[3], 3:[3], 4:[4,10,1,7], 6:[6], 7:[6], 8:[9], 9:[9] };

// 복성귀인
const BOKSEONG: Record<number, number> = { 0:2, 1:1, 2:0, 3:11, 4:10, 5:9, 6:8, 7:7, 8:6, 9:5 };

// 천주귀인
const CHEONJU: Record<number, number> = { 0:9, 1:8, 2:0, 3:11, 4:0, 5:11, 6:3, 7:2, 8:6, 9:5 };

// 천덕귀인 (based on month branch)
const CHEONDEOK: Record<number, number> = { 2:3, 3:7, 4:8, 5:7, 6:0, 7:8, 8:9, 9:2, 10:0, 11:1, 0:2, 1:6 };

// 월덕귀인 (based on 삼합 group of month branch → stem)
const WOLDEOK_STEM: Record<string, number> = { '인오술': 2, '해묘미': 0, '신자진': 8, '사유축': 6 };

export function findAdditionalSpirits(chart: SajuChart): AdditionalSpiritResult[] {
  const ds = chart.day.stem.index;
  const db = chart.day.branch.index;
  const mb = chart.month.branch.index;
  const results: AdditionalSpiritResult[] = [];

  // 양인살
  if (ds in YANGIN) {
    const pos = findInChart(chart, YANGIN[ds]);
    results.push({ name: '양인살', found: pos.length > 0, positions: pos });
  }

  // 괴강살
  const isGoegang = GOEGANG.some(([s,b]) => ds === s && db === b);
  results.push({ name: '괴강살', found: isGoegang, positions: isGoegang ? ['일'] : [] });

  // 백호대살
  const isBackho = BAEKHO.some(([s,b]) => ds === s && db === b);
  results.push({ name: '백호대살', found: isBackho, positions: isBackho ? ['일'] : [] });

  // 귀문관살
  const gwimunPos: string[] = [];
  const pillars: (Pillar|null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const pLabels = ['년','월','일','시'];
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i+1; j < pillars.length; j++) {
      if (!pillars[i] || !pillars[j]) continue;
      const bi = pillars[i]!.branch.index, bj = pillars[j]!.branch.index;
      if (GWIMUN.some(([a,b]) => (bi===a&&bj===b)||(bi===b&&bj===a))) {
        if (!gwimunPos.includes(pLabels[i])) gwimunPos.push(pLabels[i]);
        if (!gwimunPos.includes(pLabels[j])) gwimunPos.push(pLabels[j]);
      }
    }
  }
  results.push({ name: '귀문관살', found: gwimunPos.length > 0, positions: gwimunPos });

  // 천을귀인
  const cheonulBranches = CHEONUL_TABLE[ds];
  const cheonulPos = cheonulBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '천을귀인', found: cheonulPos.length > 0, positions: cheonulPos });

  // 문창귀인
  const munchangPos = findInChart(chart, MUNCHANG[ds]);
  results.push({ name: '문창귀인', found: munchangPos.length > 0, positions: munchangPos });

  // 천덕귀인 (month branch based)
  const cheondeokStem = CHEONDEOK[mb];
  if (cheondeokStem !== undefined) {
    const pos = findStemInChart(chart, cheondeokStem);
    results.push({ name: '천덕귀인', found: pos.length > 0, positions: pos });
  }

  // 월덕귀인 (month branch group based)
  const mGroup = getSpiritGroup(mb);
  const woldeokStem = WOLDEOK_STEM[mGroup];
  if (woldeokStem !== undefined) {
    const pos = findStemInChart(chart, woldeokStem);
    results.push({ name: '월덕귀인', found: pos.length > 0, positions: pos });
  }

  // 건록
  const geonrokPos = findInChart(chart, GEONROK[ds]);
  results.push({ name: '건록', found: geonrokPos.length > 0, positions: geonrokPos });

  // 암록
  const amrokPos = findInChart(chart, AMROK[ds]);
  results.push({ name: '암록', found: amrokPos.length > 0, positions: amrokPos });

  // 학당귀인
  const hakdangPos = findInChart(chart, HAKDANG[ds]);
  results.push({ name: '학당귀인', found: hakdangPos.length > 0, positions: hakdangPos });

  // 문곡귀인 (stem match)
  const mungokPos = findStemInChart(chart, MUNGOK[ds]);
  results.push({ name: '문곡귀인', found: mungokPos.length > 0, positions: mungokPos });

  // 협록
  const hyeoprokBranches = HYEOPROK[ds];
  const hyeoprokPos = hyeoprokBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '협록', found: hyeoprokPos.length > 0, positions: [...new Set(hyeoprokPos)] });

  // 비인살
  const biinPos = findInChart(chart, BIIN[ds]);
  results.push({ name: '비인살', found: biinPos.length > 0, positions: biinPos });

  // 현침살
  const hyeonchimBranches = HYEONCHIM[ds] || [];
  const hyeonchimPos = hyeonchimBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '현침살', found: hyeonchimPos.length > 0, positions: [...new Set(hyeonchimPos)] });

  // 복성귀인
  const bokseongPos = findInChart(chart, BOKSEONG[ds]);
  results.push({ name: '복성귀인', found: bokseongPos.length > 0, positions: bokseongPos });

  // 천주귀인
  const cheonjuPos = findInChart(chart, CHEONJU[ds]);
  results.push({ name: '천주귀인', found: cheonjuPos.length > 0, positions: cheonjuPos });

  // ── 11 new sinsal ──────────────────────────────────────────────

  // 효신살: stem group → branch indices that match
  const HYOSIN: Record<number, number[]> = {
    0: [2,3], 1: [2,3],     // 갑을 → 인묘
    2: [5,6], 3: [5,6],     // 병정 → 사오
    4: [4,10,1,7], 5: [4,10,1,7], // 무기 → 진술축미
    6: [8,9], 7: [8,9],     // 경신 → 신유
    8: [11,0], 9: [11,0],   // 임계 → 해자
  };
  const hyosinBranches = HYOSIN[ds] || [];
  const hyosinPos = hyosinBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '효신살', found: hyosinPos.length > 0, positions: [...new Set(hyosinPos)] });

  // 음양살: per-pillar check — stem yinyang !== branch yinyang
  const yinYangPos: string[] = [];
  const allPillars: (Pillar|null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const allLabels = ['년','월','일','시'];
  allPillars.forEach((p, i) => {
    if (!p) return;
    const stemYang = p.stem.index % 2 === 0; // even=Yang
    const branchYang = p.branch.index % 2 === 0; // even=Yang
    if (stemYang !== branchYang) yinYangPos.push(allLabels[i]);
  });
  results.push({ name: '음양살', found: yinYangPos.length > 0, positions: yinYangPos });

  // 구추방해: specific gapja combos [stem,branch]
  const GUCHUBANG: [number,number][] = [
    [6,6],[6,0],[4,0],[4,6],[8,0],[8,6],[0,6],[0,0],[2,0],[2,6]
  ]; // 경오,경자,무자,무오,임자,임오,갑오,갑자,병자,병오
  const guchuPos: string[] = [];
  allPillars.forEach((p, i) => {
    if (!p) return;
    if (GUCHUBANG.some(([s,b]) => p!.stem.index === s && p!.branch.index === b)) {
      guchuPos.push(allLabels[i]);
    }
  });
  results.push({ name: '구추방해', found: guchuPos.length > 0, positions: guchuPos });

  // 육수: stem → name
  const YUKSU: Record<number, string> = {
    0: '청룡', 1: '청룡', 2: '주작', 3: '주작',
    4: '구진', 5: '등사',
    6: '백호', 7: '백호', 8: '현무', 9: '현무',
  };
  const yuksuName = YUKSU[ds];
  if (yuksuName) {
    results.push({ name: `육수(${yuksuName})`, found: true, positions: ['일'] });
  }

  // 일인: specific gapja combos
  const ILIN: [number,number][] = [[4,6],[0,6],[2,6],[8,0],[6,9]]; // 무오,갑오,병오,임자,경유
  const ilinPos: string[] = [];
  allPillars.forEach((p, i) => {
    if (!p) return;
    if (ILIN.some(([s,b]) => p!.stem.index === s && p!.branch.index === b)) {
      ilinPos.push(allLabels[i]);
    }
  });
  results.push({ name: '일인', found: ilinPos.length > 0, positions: ilinPos });

  // 장군전: yearBranch → direction
  const JANGGUN: Record<number, string> = {
    0:'남', 1:'동북', 2:'남', 3:'동', 4:'서북', 5:'동',
    6:'북', 7:'서남', 8:'북', 9:'서', 10:'동남', 11:'서',
  };
  const yearBranchIdx = chart.year.branch.index;
  const janggunDir = JANGGUN[yearBranchIdx];
  if (janggunDir) {
    results.push({ name: `장군전(${janggunDir})`, found: true, positions: ['년'] });
  }

  // 여연살: yearGroup → branch
  const YEOYEON: Record<string, number> = {
    '인오술': 11, // 해
    '해묘미': 8,  // 신
    '신자진': 5,  // 사
    '사유축': 2,  // 인
  };
  const yearGroup = getSpiritGroup(yearBranchIdx);
  const yeoyeonBranch = YEOYEON[yearGroup];
  if (yeoyeonBranch !== undefined) {
    const yeoyeonPos = findInChart(chart, yeoyeonBranch);
    results.push({ name: '여연살', found: yeoyeonPos.length > 0, positions: yeoyeonPos });
  }

  // 관귀학관: stem → branch[]
  const GWANGWI: Record<number, number[]> = {
    0:[2,11], 1:[6,7], 2:[2], 3:[6], 4:[2],
    5:[6], 6:[5,8], 7:[0,9], 8:[8,11], 9:[3,0],
  };
  const gwangwiBranches = GWANGWI[ds] || [];
  const gwangwiPos = gwangwiBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '관귀학관', found: gwangwiPos.length > 0, positions: [...new Set(gwangwiPos)] });

  // 철사관: element → branch[]
  const CHEOLSA: Record<string, number[]> = {
    'Wood': [8,9],    // 신유
    'Fire': [11,0],   // 해자
    'Earth': [5,6],   // 사오
    'Metal': [2,3],   // 인묘
    'Water': [5,6],   // 사오
  };
  const dayElement = chart.day.stem.element;
  const cheolsaBranches = CHEOLSA[dayElement] || [];
  const cheolsaPos = cheolsaBranches.flatMap(b => findInChart(chart, b));
  results.push({ name: '철사관', found: cheolsaPos.length > 0, positions: [...new Set(cheolsaPos)] });

  // 홍염살: stem → branch
  const HONGYEOM: Record<number, number> = {
    0:6, 1:8, 2:2, 3:7, 4:6, 5:6, 6:9, 7:10, 8:11, 9:8,
  }; // 갑=오, 을=신, 병=인, 정=미, 무=오, 기=오(alternate: 신), 경=유, 신=술, 임=해, 계=신(alternate)
  const hongyeomPos = findInChart(chart, HONGYEOM[ds]);
  results.push({ name: '홍염살', found: hongyeomPos.length > 0, positions: hongyeomPos });

  // 평두살: specific gapja combos
  const PYEONGDU: [number,number][] = [[0,0],[0,6],[4,0],[4,6],[6,0],[6,6],[8,0],[8,6]];
  // 갑자,갑오,무자,무오,경자,경오,임자,임오
  const pyeongduPos: string[] = [];
  allPillars.forEach((p, i) => {
    if (!p) return;
    if (PYEONGDU.some(([s,b]) => p!.stem.index === s && p!.branch.index === b)) {
      pyeongduPos.push(allLabels[i]);
    }
  });
  results.push({ name: '평두살', found: pyeongduPos.length > 0, positions: pyeongduPos });

  return results;
}

// ── Per-pillar 12신살 ─────────────────────────────────────────────
// Returns a map: position ('시'|'일'|'월'|'년') → list of star names found at that pillar
export function get12SpiritsByPillar(chart: SajuChart): Record<string, string[]> {
  const stars = find12SpiritStars(chart);
  const result: Record<string, string[]> = { '시': [], '일': [], '월': [], '년': [] };
  for (const star of stars) {
    for (const pos of star.foundAt) {
      result[pos].push(star.starKr);
    }
  }
  return result;
}

// ── Per-pillar 기타신살 ───────────────────────────────────────────
export function getAdditionalSpiritsByPillar(chart: SajuChart): Record<string, string[]> {
  const spirits = findAdditionalSpirits(chart);
  const result: Record<string, string[]> = { '시': [], '일': [], '월': [], '년': [] };
  for (const spirit of spirits) {
    if (!spirit.found) continue;
    for (const pos of spirit.positions) {
      if (result[pos]) result[pos].push(spirit.name);
    }
  }
  return result;
}
