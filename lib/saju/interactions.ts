import { SajuChart, Pillar } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';

// ── Heavenly Stems Interactions (천간 합충) ─────────────────────

// 천간합 (Stems Harmony) — pairs that combine to form an element
const STEM_HARMONY_PAIRS: [number, number, string][] = [
  [0, 5, '토(Earth)'],   // 甲己 → 토
  [1, 6, '금(Metal)'],   // 乙庚 → 금
  [2, 7, '수(Water)'],   // 丙辛 → 수
  [3, 8, '목(Wood)'],    // 丁壬 → 목
  [4, 9, '화(Fire)'],    // 戊癸 → 화
];

// 천간충 (Stems Clash) — 6 positions apart
const STEM_CLASH_PAIRS: [number, number][] = [
  [0, 6], // 甲庚
  [1, 7], // 乙辛
  [2, 8], // 丙壬
  [3, 9], // 丁癸
];

export interface StemInteraction {
  type: '합' | '충';
  stem1: { hanja: string; korean: string; position: string };
  stem2: { hanja: string; korean: string; position: string };
  result?: string; // element for harmony
}

const PILLAR_NAMES = ['년', '월', '일', '시'];

function getPillarName(pillar: Pillar): string {
  if (pillar.label.includes('년')) return '년';
  if (pillar.label.includes('월')) return '월';
  if (pillar.label.includes('일')) return '일';
  return '시';
}

export function findStemInteractions(chart: SajuChart): StemInteraction[] {
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean) as Pillar[];
  const results: StemInteraction[] = [];

  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const s1 = pillars[i].stem.index;
      const s2 = pillars[j].stem.index;

      // Check harmony
      for (const [a, b, element] of STEM_HARMONY_PAIRS) {
        if ((s1 === a && s2 === b) || (s1 === b && s2 === a)) {
          results.push({
            type: '합',
            stem1: { hanja: STEMS[s1].hanja, korean: STEMS[s1].korean, position: getPillarName(pillars[i]) },
            stem2: { hanja: STEMS[s2].hanja, korean: STEMS[s2].korean, position: getPillarName(pillars[j]) },
            result: element,
          });
        }
      }

      // Check clash
      for (const [a, b] of STEM_CLASH_PAIRS) {
        if ((s1 === a && s2 === b) || (s1 === b && s2 === a)) {
          results.push({
            type: '충',
            stem1: { hanja: STEMS[s1].hanja, korean: STEMS[s1].korean, position: getPillarName(pillars[i]) },
            stem2: { hanja: STEMS[s2].hanja, korean: STEMS[s2].korean, position: getPillarName(pillars[j]) },
          });
        }
      }
    }
  }

  return results;
}

// ── Earthly Branch Interactions (지지 형충회합) ─────────────────

export interface BranchInteraction {
  type: string;
  branches: { hanja: string; korean: string; position: string }[];
  result?: string;
}

// 삼합 (Triple Harmony)
const TRIPLE_HARMONY: [number[], string][] = [
  [[2, 6, 10], '화(Fire)'],   // 인오술
  [[8, 0, 4], '수(Water)'],   // 신자진
  [[11, 3, 7], '목(Wood)'],   // 해묘미
  [[5, 9, 1], '금(Metal)'],   // 사유축
];

// 방합 (Directional Harmony)
const DIRECTIONAL_HARMONY: [number[], string][] = [
  [[2, 3, 4], '목(Wood)'],    // 인묘진
  [[5, 6, 7], '화(Fire)'],    // 사오미
  [[8, 9, 10], '금(Metal)'],  // 신유술
  [[11, 0, 1], '수(Water)'],  // 해자축
];

// 육합 (Six Harmonies)
const SIX_HARMONY: [number, number][] = [
  [0, 1],   // 자축
  [2, 11],  // 인해
  [3, 10],  // 묘술
  [4, 9],   // 진유
  [5, 8],   // 사신
  [6, 7],   // 오미
];

// 충 (Clash) — opposite branches (6 apart)
const BRANCH_CLASH: [number, number][] = [
  [0, 6],   // 자오
  [1, 7],   // 축미
  [2, 8],   // 인신
  [3, 9],   // 묘유
  [4, 10],  // 진술
  [5, 11],  // 사해
];

// 삼형 (Triple Punishment)
const TRIPLE_PUNISHMENT: number[][] = [
  [2, 5, 8],   // 인사신
  [1, 10, 7],  // 축술미
];

// 자형 (Self Punishment)
const SELF_PUNISHMENT: number[] = [0, 6, 9, 11]; // 자, 오, 유, 해

// 파 (Disruption)
const DISRUPTION: [number, number][] = [
  [0, 9],   // 자유
  [6, 3],   // 오묘
  [2, 11],  // 인해
  [1, 4],   // 축진
  [10, 7],  // 술미
  [8, 5],   // 신사
];

// 해 (Harm)
const HARM: [number, number][] = [
  [0, 7],   // 자미
  [1, 6],   // 축오
  [2, 5],   // 인사
  [3, 4],   // 묘진
  [8, 11],  // 신해
  [9, 10],  // 유술
];

// 원진 (Grudge)
const GRUDGE: [number, number][] = [
  [0, 7],   // 자미
  [1, 6],   // 축오
  [2, 9],   // 인유
  [3, 8],   // 묘신
  [4, 11],  // 진해
  [5, 10],  // 사술
];

export function findBranchInteractions(chart: SajuChart): BranchInteraction[] {
  const pillars = [chart.year, chart.month, chart.day, chart.hour].filter(Boolean) as Pillar[];
  const branchIndices = pillars.map(p => p.branch.index);
  const results: BranchInteraction[] = [];

  function makeBranchInfo(idx: number, pillar: Pillar) {
    return { hanja: BRANCHES[idx].hanja, korean: BRANCHES[idx].korean, position: getPillarName(pillar) };
  }

  // Check Triple Harmony (need 3 matching)
  for (const [combo, element] of TRIPLE_HARMONY) {
    const matches = combo.map(b => pillars.findIndex(p => p.branch.index === b)).filter(i => i >= 0);
    if (matches.length >= 3) {
      results.push({
        type: '삼합(三合)',
        branches: matches.map(i => makeBranchInfo(pillars[i].branch.index, pillars[i])),
        result: element,
      });
    } else if (matches.length === 2) {
      // 반합 (Half Harmony) — 2 of 3 삼합 branches present
      results.push({
        type: '반합(半合)',
        branches: matches.map(i => makeBranchInfo(pillars[i].branch.index, pillars[i])),
        result: element,
      });
    }
  }

  // Directional Harmony (need 3)
  for (const [combo, element] of DIRECTIONAL_HARMONY) {
    const matches = combo.map(b => pillars.findIndex(p => p.branch.index === b)).filter(i => i >= 0);
    if (matches.length >= 3) {
      results.push({
        type: '방합(方合)',
        branches: matches.map(i => makeBranchInfo(pillars[i].branch.index, pillars[i])),
        result: element,
      });
    }
  }

  // Six Harmonies (pairs)
  for (const [a, b] of SIX_HARMONY) {
    for (let i = 0; i < pillars.length; i++) {
      for (let j = i + 1; j < pillars.length; j++) {
        if ((branchIndices[i] === a && branchIndices[j] === b) ||
            (branchIndices[i] === b && branchIndices[j] === a)) {
          results.push({
            type: '육합(六合)',
            branches: [makeBranchInfo(branchIndices[i], pillars[i]), makeBranchInfo(branchIndices[j], pillars[j])],
          });
        }
      }
    }
  }

  // Branch Clash (충)
  for (const [a, b] of BRANCH_CLASH) {
    for (let i = 0; i < pillars.length; i++) {
      for (let j = i + 1; j < pillars.length; j++) {
        if ((branchIndices[i] === a && branchIndices[j] === b) ||
            (branchIndices[i] === b && branchIndices[j] === a)) {
          results.push({
            type: '충(沖)',
            branches: [makeBranchInfo(branchIndices[i], pillars[i]), makeBranchInfo(branchIndices[j], pillars[j])],
          });
        }
      }
    }
  }

  // Triple Punishment
  for (const combo of TRIPLE_PUNISHMENT) {
    const matches = combo.map(b => pillars.findIndex(p => p.branch.index === b)).filter(i => i >= 0);
    if (matches.length >= 2) {
      results.push({
        type: '형(刑)',
        branches: matches.map(i => makeBranchInfo(pillars[i].branch.index, pillars[i])),
      });
    }
  }

  // Self Punishment
  for (const sp of SELF_PUNISHMENT) {
    const matches = pillars.filter(p => p.branch.index === sp);
    if (matches.length >= 2) {
      results.push({
        type: '자형(自刑)',
        branches: matches.map(p => makeBranchInfo(p.branch.index, p)),
      });
    }
  }

  // Disruption (파)
  for (const [a, b] of DISRUPTION) {
    for (let i = 0; i < pillars.length; i++) {
      for (let j = i + 1; j < pillars.length; j++) {
        if ((branchIndices[i] === a && branchIndices[j] === b) ||
            (branchIndices[i] === b && branchIndices[j] === a)) {
          results.push({
            type: '파(破)',
            branches: [makeBranchInfo(branchIndices[i], pillars[i]), makeBranchInfo(branchIndices[j], pillars[j])],
          });
        }
      }
    }
  }

  // Harm (해)
  for (const [a, b] of HARM) {
    for (let i = 0; i < pillars.length; i++) {
      for (let j = i + 1; j < pillars.length; j++) {
        if ((branchIndices[i] === a && branchIndices[j] === b) ||
            (branchIndices[i] === b && branchIndices[j] === a)) {
          results.push({
            type: '해(害)',
            branches: [makeBranchInfo(branchIndices[i], pillars[i]), makeBranchInfo(branchIndices[j], pillars[j])],
          });
        }
      }
    }
  }

  // Grudge (원진)
  for (const [a, b] of GRUDGE) {
    for (let i = 0; i < pillars.length; i++) {
      for (let j = i + 1; j < pillars.length; j++) {
        if ((branchIndices[i] === a && branchIndices[j] === b) ||
            (branchIndices[i] === b && branchIndices[j] === a)) {
          results.push({
            type: '원진(怨嗔)',
            branches: [makeBranchInfo(branchIndices[i], pillars[i]), makeBranchInfo(branchIndices[j], pillars[j])],
          });
        }
      }
    }
  }

  return results;
}

// ── Per-pillar Korean-formatted interactions ──────────────────────
// Returns e.g. { '시': ['자오충'], '일': [], '월': ['인오술삼합'], '년': [] }
export function getInteractionsByPillarKorean(chart: SajuChart): Record<string, string[]> {
  const stemInts = findStemInteractions(chart);
  const branchInts = findBranchInteractions(chart);
  const result: Record<string, string[]> = { '시': [], '일': [], '월': [], '년': [] };

  // Stem interactions
  for (const si of stemInts) {
    const koreanType = si.type; // '합' or '충'
    const label = `${si.stem1.hanja}${si.stem2.hanja}${koreanType}`;
    if (result[si.stem1.position]) result[si.stem1.position].push(label);
    if (result[si.stem2.position] && si.stem2.position !== si.stem1.position) result[si.stem2.position].push(label);
  }

  // Branch interactions
  for (const bi of branchInts) {
    const typeShort = bi.type.split('(')[0]; // e.g. '삼합', '충', '형'
    const branchKoreans = bi.branches.map(b => b.korean).join('');
    const label = `${branchKoreans}${typeShort}`;
    for (const b of bi.branches) {
      if (result[b.position] && !result[b.position].includes(label)) {
        result[b.position].push(label);
      }
    }
  }

  return result;
}
