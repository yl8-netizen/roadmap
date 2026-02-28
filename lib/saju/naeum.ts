import { SajuChart, Pillar } from '@/types/saju';

export interface NaeumEntry {
  kr: string;
  en: string;
  element: string;
}

// Correct 납음오행 table from prompt.txt (30 pairs for 60 gapja)
// Source: 갑자을축=해중금, 병인정묘=노중화, ... 임술계해=대해수
const NAEUM: NaeumEntry[] = [
  { kr: '해중금', en: 'Sea Gold', element: 'Metal' },           // 0: 갑자 을축
  { kr: '노중화', en: 'Furnace Fire', element: 'Fire' },        // 1: 병인 정묘
  { kr: '대림목', en: 'Great Forest Wood', element: 'Wood' },   // 2: 무진 기사
  { kr: '노방토', en: 'Roadside Earth', element: 'Earth' },     // 3: 경오 신미
  { kr: '검봉금', en: 'Sword Metal', element: 'Metal' },        // 4: 임신 계유
  { kr: '산두화', en: 'Mountaintop Fire', element: 'Fire' },    // 5: 갑술 을해
  { kr: '간하수', en: 'Brook Water', element: 'Water' },        // 6: 병자 정축
  { kr: '성두토', en: 'Castle Earth', element: 'Earth' },       // 7: 무인 기묘
  { kr: '백랍금', en: 'White Wax Metal', element: 'Metal' },    // 8: 경진 신사
  { kr: '양류목', en: 'Willow Wood', element: 'Wood' },         // 9: 임오 계미
  { kr: '천중수', en: 'Spring Water', element: 'Water' },       // 10: 갑신 을유
  { kr: '옥상토', en: 'Roof Earth', element: 'Earth' },         // 11: 병술 정해
  { kr: '벽력화', en: 'Thunder Fire', element: 'Fire' },        // 12: 무자 기축
  { kr: '송백목', en: 'Pine Wood', element: 'Wood' },           // 13: 경인 신묘
  { kr: '장류수', en: 'Long Stream Water', element: 'Water' },  // 14: 임진 계사
  { kr: '사중금', en: 'Sand Gold', element: 'Metal' },          // 15: 갑오 을미
  { kr: '산하화', en: 'Mountain Fire', element: 'Fire' },       // 16: 병신 정유
  { kr: '평지목', en: 'Flatland Wood', element: 'Wood' },       // 17: 무술 기해
  { kr: '벽상토', en: 'Wall Earth', element: 'Earth' },         // 18: 경자 신축
  { kr: '금박금', en: 'Gold Foil Metal', element: 'Metal' },    // 19: 임인 계묘
  { kr: '복등화', en: 'Lamp Fire', element: 'Fire' },           // 20: 갑진 을사
  { kr: '천하수', en: 'Heavenly River Water', element: 'Water' }, // 21: 병오 정미
  { kr: '대역토', en: 'Station Earth', element: 'Earth' },      // 22: 무신 기유
  { kr: '차천금', en: 'Hairpin Metal', element: 'Metal' },      // 23: 경술 신해
  { kr: '상자목', en: 'Mulberry Wood', element: 'Wood' },       // 24: 임자 계축
  { kr: '대계수', en: 'Great Stream Water', element: 'Water' }, // 25: 갑인 을묘
  { kr: '사중토', en: 'Sand Earth', element: 'Earth' },         // 26: 병진 정사
  { kr: '천상화', en: 'Heavenly Fire', element: 'Fire' },       // 27: 무오 기미
  { kr: '석류목', en: 'Pomegranate Wood', element: 'Wood' },    // 28: 경신 신유
  { kr: '대해수', en: 'Great Sea Water', element: 'Water' },    // 29: 임술 계해
];

function getCycleIndex(stemIdx: number, branchIdx: number): number {
  for (let n = 0; n < 60; n++) {
    if (n % 10 === stemIdx && n % 12 === branchIdx) return n;
  }
  return 0;
}

export function getNaeum(stemIdx: number, branchIdx: number): NaeumEntry {
  const cycleIdx = getCycleIndex(stemIdx, branchIdx);
  const pairIdx = Math.floor(cycleIdx / 2);
  return NAEUM[pairIdx];
}

export interface PillarNaeum {
  position: string;
  stemHanja: string;
  branchHanja: string;
  naeum: NaeumEntry;
}

export function getChartNaeum(chart: SajuChart): PillarNaeum[] {
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const labels = ['년', '월', '일', '시'];

  return pillars.map((p, i) => {
    if (!p) return { position: labels[i], stemHanja: '—', branchHanja: '—', naeum: { kr: '—', en: '', element: '' } };
    return {
      position: labels[i],
      stemHanja: p.stem.hanja,
      branchHanja: p.branch.hanja,
      naeum: getNaeum(p.stem.index, p.branch.index),
    };
  });
}
