import { SajuChart, Pillar, Element } from '@/types/saju';
import { STEMS, BRANCHES } from './constants';
import { getGrowthStage, STAGE_NAMES } from './growth-stages';
import { getTenGodLabel } from './ten-gods';

// ── Types ──────────────────────────────────────────────────────

export interface SipsinDist {
  bikyeob: number;   // 비겁 (비견+겁재)
  inseong: number;   // 인성 (편인+정인)
  siksang: number;   // 식상 (식신+상관)
  jaeseong: number;  // 재성 (편재+정재)
  gwanseong: number; // 관성 (편관+정관)
}

export type StrengthType = '신강' | '신약' | '중화' | '종강격' | '종아격' | '종재격' | '종살격';
export type WolStat = '왕' | '상' | '휴' | '수' | '사';

export interface YongshinResult {
  strength: StrengthType;
  strengthScore: number;        // 0-100
  deukryeong: boolean;
  deukji: boolean;
  deukse: boolean;
  wolStat: WolStat;
  dayBranchUnsong: string;

  sipsinDist: SipsinDist;

  yongshin: string[];  // 용신 오행 (e.g. ['금'])
  heesin: string[];    // 희신
  gishin: string[];    // 기신
  guishin: string[];   // 구신
  hansin: string[];    // 한신
  jonggyeok: { type: string; desc: string } | null;

  dmChar: string;
  dmElement: string;   // 일간 오행 한글
  primaryYong: string; // 용신 오행
  careers: string[];
  colors: string[];
  direction: string;
  foods: string[];

  promptSummary: string;
}

// ── Constants ──────────────────────────────────────────────────

const ELEMENT_ORDER: Element[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

const OH_KR: Record<Element, string> = {
  Wood: '목', Fire: '화', Earth: '토', Metal: '금', Water: '수',
};

function krToElement(kr: string): Element {
  return (Object.entries(OH_KR).find(([, v]) => v === kr)?.[0] as Element) || 'Wood';
}

// ── Season / 왕상휴수사 ────────────────────────────────────────

function getSeason(monthBranchIdx: number): 'Spring' | 'Summer' | 'Autumn' | 'Winter' {
  if ([2, 3, 4].includes(monthBranchIdx)) return 'Spring';
  if ([5, 6, 7].includes(monthBranchIdx)) return 'Summer';
  if ([8, 9, 10].includes(monthBranchIdx)) return 'Autumn';
  return 'Winter'; // 11, 0, 1
}

const SEASONAL_STATUS: Record<string, Record<Element, WolStat>> = {
  Spring: { Wood: '왕', Fire: '상', Water: '휴', Metal: '수', Earth: '사' },
  Summer: { Fire: '왕', Earth: '상', Wood: '휴', Water: '수', Metal: '사' },
  Autumn: { Metal: '왕', Water: '상', Earth: '휴', Fire: '수', Wood: '사' },
  Winter: { Water: '왕', Wood: '상', Metal: '휴', Earth: '수', Fire: '사' },
};

// ── Hidden stem weights (from prompt specification) ────────────
// Different from hidden-stems.ts — these follow the prompt's 지장간 weight table exactly

const HIDDEN_STEM_WEIGHTS: Record<number, [number, number][]> = {
  0:  [[8, 0.3], [9, 0.7]],            // 자: 임0.3, 계0.7
  1:  [[5, 0.1], [7, 0.3], [9, 0.7]],  // 축: 기0.1, 신0.3, 계0.7
  2:  [[4, 0.1], [2, 0.3], [0, 0.7]],  // 인: 무0.1, 병0.3, 갑0.7
  3:  [[0, 0.3], [1, 0.7]],            // 묘: 갑0.3, 을0.7
  4:  [[1, 0.1], [9, 0.3], [4, 0.7]],  // 진: 을0.1, 계0.3, 무0.7
  5:  [[4, 0.1], [6, 0.3], [2, 0.7]],  // 사: 무0.1, 경0.3, 병0.7
  6:  [[2, 0.1], [5, 0.3], [3, 0.7]],  // 오: 병0.1, 기0.3, 정0.7
  7:  [[3, 0.1], [1, 0.3], [5, 0.7]],  // 미: 정0.1, 을0.3, 기0.7
  8:  [[4, 0.1], [8, 0.3], [6, 0.7]],  // 신: 무0.1, 임0.3, 경0.7
  9:  [[6, 0.3], [7, 0.7]],            // 유: 경0.3, 신0.7
  10: [[7, 0.1], [3, 0.3], [4, 0.7]],  // 술: 신0.1, 정0.3, 무0.7
  11: [[4, 0.1], [0, 0.3], [8, 0.7]],  // 해: 무0.1, 갑0.3, 임0.7
};

// ── Sipsin category from element relationship ──────────────────

function getSipsinCategory(dmElement: Element, targetElement: Element): keyof SipsinDist {
  const dmIdx = ELEMENT_ORDER.indexOf(dmElement);
  const tIdx = ELEMENT_ORDER.indexOf(targetElement);

  if (dmIdx === tIdx) return 'bikyeob';             // same element
  if ((dmIdx + 1) % 5 === tIdx) return 'siksang';   // DM produces
  if ((dmIdx + 2) % 5 === tIdx) return 'jaeseong';  // DM controls
  if ((tIdx + 2) % 5 === dmIdx) return 'gwanseong'; // controls DM
  return 'inseong';                                   // produces DM
}

// ── Day Master character descriptions ──────────────────────────

const DM_CHARS: Record<number, string> = {
  0: '소나무 같은 곧은 기질, 정의감과 리더십이 강함',
  1: '풀처럼 유연하고 적응력이 뛰어남, 외유내강',
  2: '태양처럼 밝고 활발, 열정적이고 카리스마 있음',
  3: '촛불처럼 섬세하고 따뜻함, 지혜롭고 예리',
  4: '산처럼 듬직하고 믿음직함, 안정적이고 포용력 있음',
  5: '논밭처럼 부드럽고 실리적, 포용하면서도 현실적',
  6: '쇠처럼 결단력 있고 의리있음, 강인하고 정확',
  7: '보석처럼 예리하고 미적 감각이 뛰어남, 민감함',
  8: '바다처럼 넓은 포용력, 지혜롭고 유연함',
  9: '빗물처럼 섬세한 감성, 인내심과 깊은 사고력',
};

// ── Element-based recommendations ──────────────────────────────

const YONG_CAREERS: Record<Element, string[]> = {
  Wood: ['교육', '기획', '법조', '출판', '한의학'],
  Fire: ['예술', '방송', '마케팅', '요식업', 'IT혁신'],
  Earth: ['부동산', '건설', '농업', '행정', '금융중개'],
  Metal: ['금융', '회계', '군경', '기계공학', '외과의료'],
  Water: ['무역', 'IT', '여행', '철학', '서비스업'],
};

const YONG_COLORS: Record<Element, string[]> = {
  Wood: ['초록', '청록'],
  Fire: ['빨강', '주황', '보라'],
  Earth: ['노랑', '갈색', '베이지'],
  Metal: ['흰색', '은색', '금색'],
  Water: ['검정', '파랑', '남색'],
};

const YONG_DIRECTIONS: Record<Element, string> = {
  Wood: '동쪽', Fire: '남쪽', Earth: '중앙', Metal: '서쪽', Water: '북쪽',
};

const YONG_FOODS: Record<Element, string[]> = {
  Wood: ['푸른잎 채소', '레몬', '신맛 과일'],
  Fire: ['쓴나물', '커피', '다크초콜릿'],
  Earth: ['고구마', '호박', '곡류', '단맛'],
  Metal: ['생강', '마늘', '양파', '매운맛'],
  Water: ['해조류', '생선', '된장', '짠맛'],
};

// ── 1-1. 득령 (Deukryeong) ─────────────────────────────────────

function calcDeukryeong(dmElement: Element, monthBranchIdx: number): { deukryeong: boolean; wolStat: WolStat } {
  const season = getSeason(monthBranchIdx);
  const status = SEASONAL_STATUS[season][dmElement];
  return { deukryeong: status === '왕' || status === '상', wolStat: status };
}

// ── 1-1. 득지 (Deukji) ─────────────────────────────────────────

function calcDeukji(dayStemIdx: number, dayBranchIdx: number): { deukji: boolean; dayUnsong: string } {
  const stageIdx = getGrowthStage(dayStemIdx, dayBranchIdx);
  // Strong positions: 양(2), 장생(3), 관대(5), 건록(6), 제왕(7)
  const strongStages = [2, 3, 5, 6, 7];
  return {
    deukji: strongStages.includes(stageIdx),
    dayUnsong: STAGE_NAMES[stageIdx].kr,
  };
}

// ── 1-1. 득세 (Deukse) + Sipsin Distribution ───────────────────

function calcDeukseAndDist(chart: SajuChart): {
  deukse: boolean;
  dist: SipsinDist;
  supportScore: number;
  weakenScore: number;
} {
  const dm = chart.day.stem;
  const dmElement = dm.element;

  const dist: SipsinDist = { bikyeob: 0, inseong: 0, siksang: 0, jaeseong: 0, gwanseong: 0 };

  // Collect pillars with metadata
  const entries: { pillar: Pillar; label: string; isMonth: boolean }[] = [
    { pillar: chart.year, label: '년', isMonth: false },
    { pillar: chart.month, label: '월', isMonth: true },
    { pillar: chart.day, label: '일', isMonth: false },
  ];
  if (chart.hour) {
    entries.push({ pillar: chart.hour, label: '시', isMonth: false });
  }

  for (const { pillar, label, isMonth } of entries) {
    // 천간 (weight 1.0) — EXCLUDE day master stem (일간 본인)
    if (label !== '일') {
      const cat = getSipsinCategory(dmElement, pillar.stem.element);
      dist[cat] += 1.0;
    }

    // 지지 hidden stems (weighted)
    // 월지 지장간 gets 2.0x additional weight
    const hiddenStems = HIDDEN_STEM_WEIGHTS[pillar.branch.index] || [];
    const monthMultiplier = isMonth ? 2.0 : 1.0;

    for (const [stemIdx, weight] of hiddenStems) {
      const stemElement = STEMS[stemIdx].element;
      const cat = getSipsinCategory(dmElement, stemElement);
      dist[cat] += weight * monthMultiplier;
    }
  }

  const supportScore = dist.bikyeob + dist.inseong;
  const weakenScore = dist.siksang + dist.jaeseong + dist.gwanseong;

  return { deukse: supportScore >= weakenScore, dist, supportScore, weakenScore };
}

// ── Prompt Summary Builder ─────────────────────────────────────

function buildPromptSummary(
  chart: SajuChart,
  data: {
    strength: StrengthType;
    strengthScore: number;
    deukryeong: boolean;
    deukji: boolean;
    deukse: boolean;
    wolStat: WolStat;
    dayUnsong: string;
    dist: SipsinDist;
    yongshin: string[];
    heesin: string[];
    gishin: string[];
    guishin: string[];
    jonggyeok: { type: string; desc: string } | null;
  },
): string {
  const dm = chart.day.stem;
  const { strength, strengthScore, deukryeong, deukji, deukse, wolStat, dayUnsong, dist, yongshin, heesin, gishin, guishin, jonggyeok } = data;

  // 12운성 for all pillars
  const pillars: (Pillar | null)[] = [chart.year, chart.month, chart.day, chart.hour];
  const pLabels = ['연지', '월지', '일지', '시지'];
  const unsongStrs = pillars.map((p, i) => {
    if (!p) return `${pLabels[i]}:미상`;
    const idx = getGrowthStage(dm.index, p.branch.index);
    return `${pLabels[i]}:${STAGE_NAMES[idx].kr}`;
  });

  // 십신 for all stems
  const stemSS: string[] = [];
  if (chart.year) stemSS.push(`년간(${chart.year.stem.hanja})=${getTenGodLabel(dm.index, chart.year.stem.index)}`);
  stemSS.push(`월간(${chart.month.stem.hanja})=${getTenGodLabel(dm.index, chart.month.stem.index)}`);
  if (chart.hour) stemSS.push(`시간(${chart.hour.stem.hanja})=${getTenGodLabel(dm.index, chart.hour.stem.index)}`);

  const lines: string[] = [];

  lines.push(`【사주팔자】`);
  lines.push(`연주: ${chart.year.stem.hanja}${chart.year.branch.hanja} / 월주: ${chart.month.stem.hanja}${chart.month.branch.hanja} / 일주: ${dm.hanja}${chart.day.branch.hanja} / 시주: ${chart.hour ? chart.hour.stem.hanja + chart.hour.branch.hanja : '미상'}`);
  lines.push('');
  lines.push(`【일간 분석】`);
  lines.push(`일간: ${dm.hanja}${dm.korean}(${OH_KR[dm.element]}) — ${DM_CHARS[dm.index]}`);
  lines.push(`월령: ${wolStat}(${deukryeong ? '득령' : '실령'})`);
  lines.push(`일지 12운성: ${dayUnsong}`);
  lines.push(`득지: ${deukji ? 'O' : 'X'} / 득세: ${deukse ? 'O' : 'X'}`);
  lines.push('');
  lines.push(`【강약 판정】`);
  lines.push(`${strength} (지수: ${strengthScore}/100)`);
  lines.push(`십신 분포: 비겁${dist.bikyeob.toFixed(1)} / 인성${dist.inseong.toFixed(1)} / 식상${dist.siksang.toFixed(1)} / 재성${dist.jaeseong.toFixed(1)} / 관성${dist.gwanseong.toFixed(1)}`);
  lines.push(`천간 십신: ${stemSS.join(', ')}`);
  lines.push('');
  lines.push(`【용신 체계】`);
  lines.push(`용신(用神): ${yongshin.join('·')}`);
  lines.push(`희신(喜神): ${heesin.join('·') || '없음'}`);
  lines.push(`기신(忌神): ${gishin.join('·') || '없음'}`);
  lines.push(`구신(仇神): ${guishin.join('·') || '없음'}`);
  if (jonggyeok) {
    lines.push(`【특수격】 ${jonggyeok.type}: ${jonggyeok.desc}`);
  }
  lines.push('');
  lines.push(`【12운성 전체】 ${unsongStrs.join(' ')}`);

  return lines.join('\n');
}

// ── Main Engine ────────────────────────────────────────────────

export function analyzeYongshin(chart: SajuChart): YongshinResult {
  const dm = chart.day.stem;
  const dmElement = dm.element;
  const dmIdx = ELEMENT_ORDER.indexOf(dmElement);

  // Element relationships
  const bikyeobEl = dmElement;
  const siksangEl = ELEMENT_ORDER[(dmIdx + 1) % 5];
  const jaeseongEl = ELEMENT_ORDER[(dmIdx + 2) % 5];
  const gwanseongEl = ELEMENT_ORDER[(dmIdx + 3) % 5];
  const inseongEl = ELEMENT_ORDER[(dmIdx + 4) % 5];

  // 1. 득령
  const { deukryeong, wolStat } = calcDeukryeong(dmElement, chart.month.branch.index);

  // 2. 득지
  const { deukji, dayUnsong } = calcDeukji(dm.index, chart.day.branch.index);

  // 3. 득세 + 십신 분포
  const { deukse, dist, supportScore, weakenScore } = calcDeukseAndDist(chart);

  const totalScore = supportScore + weakenScore;

  // 4. 종격 check
  let jonggyeok: { type: string; desc: string } | null = null;
  let strength: StrengthType;
  let strengthScore: number;

  const supportPct = totalScore > 0 ? supportScore / totalScore : 0;
  const siksangPct = totalScore > 0 ? dist.siksang / totalScore : 0;
  const jaePct = totalScore > 0 ? dist.jaeseong / totalScore : 0;
  const gwanPct = totalScore > 0 ? dist.gwanseong / totalScore : 0;

  if (supportPct >= 0.85) {
    jonggyeok = { type: '종강격', desc: '비겁·인성이 압도적으로 강하여 그 기운을 따르는 격' };
    strength = '종강격';
    strengthScore = Math.round(supportPct * 100);
  } else if (siksangPct >= 0.85) {
    jonggyeok = { type: '종아격', desc: '식상이 압도적으로 강하여 그 기운을 따르는 격' };
    strength = '종아격';
    strengthScore = Math.round(siksangPct * 100);
  } else if (jaePct >= 0.85) {
    jonggyeok = { type: '종재격', desc: '재성이 압도적으로 강하여 그 기운을 따르는 격' };
    strength = '종재격';
    strengthScore = Math.round(jaePct * 100);
  } else if (gwanPct >= 0.85) {
    jonggyeok = { type: '종살격', desc: '관성이 압도적으로 강하여 그 기운을 따르는 격' };
    strength = '종살격';
    strengthScore = Math.round(gwanPct * 100);
  } else {
    // Normal strength
    const strongCount = (deukryeong ? 1.5 : 0) + (deukji ? 1.0 : 0) + (deukse ? 1.0 : 0);

    // 중화 check
    const balanceRatio = totalScore > 0 ? Math.abs(supportScore - weakenScore) / totalScore : 1;

    if (balanceRatio < 0.15 && strongCount >= 1.5 && strongCount <= 2.5) {
      strength = '중화';
      strengthScore = 50;
    } else if (strongCount >= 2.0) {
      strength = '신강';
      strengthScore = Math.min(95, Math.round(60 + ((strongCount - 2.0) / 1.5) * 35));
    } else {
      strength = '신약';
      strengthScore = Math.max(10, Math.round(10 + (strongCount / 2.0) * 40));
    }
  }

  // 5. 용신 determination
  let yongshin: string[] = [];
  let heesin: string[] = [];
  let gishin: string[] = [];
  let guishin: string[] = [];
  let hansin: string[] = [];

  if (jonggyeok) {
    if (strength === '종강격') {
      yongshin = [OH_KR[bikyeobEl]];
      heesin = [OH_KR[inseongEl]];
      gishin = [OH_KR[gwanseongEl], OH_KR[jaeseongEl]];
    } else if (strength === '종아격') {
      yongshin = [OH_KR[siksangEl]];
      heesin = [OH_KR[jaeseongEl]];
      gishin = [OH_KR[inseongEl]];
    } else if (strength === '종재격') {
      yongshin = [OH_KR[jaeseongEl]];
      heesin = [OH_KR[siksangEl]];
      gishin = [OH_KR[bikyeobEl], OH_KR[inseongEl]];
    } else if (strength === '종살격') {
      yongshin = [OH_KR[gwanseongEl]];
      heesin = [OH_KR[jaeseongEl]];
      gishin = [OH_KR[bikyeobEl], OH_KR[inseongEl]];
    }
  } else if (strength === '중화') {
    // 중화: yongshin = element that is LEAST present
    const ohDist: Record<Element, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    const pillars: Pillar[] = [chart.year, chart.month, chart.day];
    if (chart.hour) pillars.push(chart.hour);

    for (const p of pillars) {
      ohDist[p.stem.element] += 1.0;
      const hidden = HIDDEN_STEM_WEIGHTS[p.branch.index] || [];
      for (const [stemIdx, weight] of hidden) {
        ohDist[STEMS[stemIdx].element] += weight;
      }
    }

    const leastEl = ELEMENT_ORDER.reduce((min, el) => ohDist[el] < ohDist[min] ? el : min, ELEMENT_ORDER[0]);
    const leastIdx = ELEMENT_ORDER.indexOf(leastEl);
    yongshin = [OH_KR[leastEl]];
    heesin = [OH_KR[ELEMENT_ORDER[(leastIdx + 4) % 5]]]; // produces least
    gishin = [OH_KR[ELEMENT_ORDER[(leastIdx + 2) % 5]]]; // controls least
  } else if (strength === '신강') {
    // 신강: suppress excess — priority: 관성 > 재성 > 식상
    if (dist.gwanseong > 0) {
      yongshin = [OH_KR[gwanseongEl]];
      heesin = [OH_KR[jaeseongEl]];
      gishin = [OH_KR[bikyeobEl], OH_KR[inseongEl]];
      guishin = [OH_KR[siksangEl]];
    } else if (dist.jaeseong >= dist.siksang) {
      yongshin = [OH_KR[jaeseongEl]];
      heesin = [OH_KR[gwanseongEl]];
      gishin = [OH_KR[bikyeobEl], OH_KR[inseongEl]];
      hansin = [OH_KR[siksangEl]];
    } else {
      yongshin = [OH_KR[siksangEl]];
      heesin = [OH_KR[jaeseongEl]];
      gishin = [OH_KR[bikyeobEl], OH_KR[inseongEl]];
    }
  } else {
    // 신약: support weakness — priority: 인성 > 비겁
    if (dist.inseong > dist.bikyeob) {
      yongshin = [OH_KR[inseongEl]];
      heesin = [OH_KR[bikyeobEl]];
      gishin = [OH_KR[jaeseongEl], OH_KR[gwanseongEl]];
      guishin = [OH_KR[siksangEl]];
    } else {
      yongshin = [OH_KR[bikyeobEl]];
      heesin = [OH_KR[inseongEl]];
      gishin = [OH_KR[gwanseongEl], OH_KR[jaeseongEl]];
      guishin = [OH_KR[siksangEl]];
    }
  }

  // Map yongshin Korean to element for recommendations
  const yongElement = krToElement(yongshin[0] || OH_KR[dmElement]);

  // Build prompt summary
  const promptSummary = buildPromptSummary(chart, {
    strength, strengthScore, deukryeong, deukji, deukse, wolStat,
    dayUnsong, dist, yongshin, heesin, gishin, guishin, jonggyeok,
  });

  return {
    strength,
    strengthScore,
    deukryeong,
    deukji,
    deukse,
    wolStat,
    dayBranchUnsong: dayUnsong,
    sipsinDist: dist,
    yongshin,
    heesin,
    gishin,
    guishin,
    hansin,
    jonggyeok,
    dmChar: DM_CHARS[dm.index],
    dmElement: OH_KR[dmElement],
    primaryYong: yongshin[0] || OH_KR[dmElement],
    careers: YONG_CAREERS[yongElement] || [],
    colors: YONG_COLORS[yongElement] || [],
    direction: YONG_DIRECTIONS[yongElement] || '',
    foods: YONG_FOODS[yongElement] || [],
    promptSummary,
  };
}
