import { SajuChart, ElementCount } from '@/types/saju';
import { YongshinResult } from './yongshin';
import { findBranchInteractions, findStemInteractions } from './interactions';
import { findAdditionalSpirits, findVoid } from './spirits';
import { getMainHiddenStem } from './hidden-stems';
import { getTenGodLabel } from './ten-gods';

// ── Types ──────────────────────────────────────────────────────

export interface ReportSection {
  id: string;
  prompt: string;
}

export interface SectionMeta {
  id: string;
  icon: string;
  color: string;
  bg: string;
  title: string;
  sub: string;
}

// ── Section Metadata ───────────────────────────────────────────

export const SECTIONS_META: SectionMeta[] = [
  { id: 'headline',  icon: '\u2728', color: '#1a1a2e', bg: 'rgba(26,26,46,0.06)',   title: '핵심 요약',   sub: '이 사주를 한 문장으로' },
  { id: 'ohaeng',    icon: '\uD83D\uDD25', color: '#8B3A3A', bg: 'rgba(139,58,58,0.06)',  title: '오행 에너지', sub: '내 안의 에너지 지도' },
  { id: 'ilju',      icon: '\u26F0\uFE0F', color: '#5a4a8a', bg: 'rgba(90,74,138,0.06)',  title: '일주 분석',   sub: '내 삶의 근본 DNA' },
  { id: 'character', icon: '\uD83D\uDCAD', color: '#5a6a8a', bg: 'rgba(90,106,138,0.06)', title: '성격 분석',   sub: '겉모습과 속마음의 차이' },
  { id: 'career',    icon: '\uD83D\uDCBC', color: '#8a6030', bg: 'rgba(138,96,48,0.06)',  title: '직업과 진로', sub: '내 적성과 맞는 방향' },
  { id: 'money',     icon: '\uD83D\uDCB0', color: '#a07830', bg: 'rgba(160,120,48,0.06)', title: '재물운',      sub: '돈과 나의 관계' },
  { id: 'love',      icon: '\u2764\uFE0F', color: '#c83050', bg: 'rgba(200,48,80,0.06)',  title: '연애·결혼',  sub: '사랑하는 나만의 방식' },
  { id: 'family',    icon: '\uD83C\uDFE0', color: '#6a8a5a', bg: 'rgba(106,138,90,0.06)', title: '가족 관계',   sub: '부모·형제·자녀와의 인연' },
  { id: 'relation',  icon: '\uD83E\uDD1D', color: '#7a5c8a', bg: 'rgba(122,92,138,0.06)', title: '인간관계',    sub: '귀인과 적, 진짜 내 편' },
  { id: 'location',  icon: '\uD83D\uDDFA\uFE0F', color: '#3a6a5a', bg: 'rgba(58,106,90,0.06)',  title: '거주·풍수',  sub: '운을 바꾸는 공간의 힘' },
  { id: 'closing',   icon: '\uD83D\uDC8C', color: '#3a5a8a', bg: 'rgba(58,90,138,0.06)',  title: '마무리 총평', sub: '당신에게 전하는 말' },
];

// ── Helpers ────────────────────────────────────────────────────

const OH_KR: Record<string, string> = {
  Wood: '목', Fire: '화', Earth: '토', Metal: '금', Water: '수',
};

// ── Internal: compute shared variables ─────────────────────────

function computeContext(chart: SajuChart, ys: YongshinResult, totalCount: ElementCount) {
  const yr = chart.year;
  const mo = chart.month;
  const dy = chart.day;
  const hr = chart.hour;
  const pillarStr = `연:${yr.stem.korean}${yr.branch.korean} 월:${mo.stem.korean}${mo.branch.korean} 일:${dy.stem.korean}${dy.branch.korean} 시:${hr ? hr.stem.korean + hr.branch.korean : '미상'}`;

  const ohaengEntries: [string, number][] = Object.entries(totalCount).map(([el, count]) => [OH_KR[el] || el, count as number]);
  const ohaengStr = ohaengEntries.map(([k, v]) => `${k}: ${v.toFixed(1)}개`).join(' | ');
  const dom = [...ohaengEntries].sort((a, b) => b[1] - a[1])[0][0];

  const dayElement = OH_KR[chart.day.stem.element] || '';
  const dayJiSS = getTenGodLabel(chart.day.stem.index, getMainHiddenStem(chart.day.branch.index));
  const monthJiSS = getTenGodLabel(chart.day.stem.index, getMainHiddenStem(chart.month.branch.index));

  const stemInts = findStemInteractions(chart);
  const branchInts = findBranchInteractions(chart);
  const additionalSpirits = findAdditionalSpirits(chart);
  const yearVoid = findVoid(chart, 'year');
  const dayVoid = findVoid(chart, 'day');

  const chungList: string[] = [];
  const hapList: string[] = [];
  const hyungList: string[] = [];

  for (const si of stemInts) {
    const label = `${si.stem1.hanja}${si.stem2.hanja}${si.type}(${si.stem1.position}-${si.stem2.position})`;
    if (si.type === '충') chungList.push(label);
    else hapList.push(label);
  }
  for (const bi of branchInts) {
    const branchStr = bi.branches.map(b => b.korean).join('');
    const posStr = bi.branches.map(b => b.position).join('-');
    const typeShort = bi.type.split('(')[0];
    const label = `${branchStr}${typeShort}(${posStr})`;
    if (bi.type.includes('충')) chungList.push(label);
    else if (bi.type.includes('합')) hapList.push(label);
    else hyungList.push(label);
  }

  const sinsalList = additionalSpirits.filter(s => s.found).map(s => s.name);
  const gongmangList: string[] = [];
  if (yearVoid.found.length > 0) gongmangList.push(`년주공망(${yearVoid.voidBranches.map(b => b.korean).join('')})`);
  if (dayVoid.found.length > 0) gongmangList.push(`일주공망(${dayVoid.voidBranches.map(b => b.korean).join('')})`);

  const analysisStr = [
    chungList.length ? '충: ' + chungList.join(', ') : '',
    hapList.length ? '합: ' + hapList.join(', ') : '',
    hyungList.length ? '형·원진·파·해: ' + hyungList.join(', ') : '',
    sinsalList.length ? '신살: ' + sinsalList.join(', ') : '',
    gongmangList.length ? '공망: ' + gongmangList.join(', ') : '',
  ].filter(Boolean).join(' | ');

  const sd = ys.sipsinDist;
  const hasYeokma = sinsalList.some(s => s.includes('역마'));

  return { pillarStr, ohaengStr, dom, dayElement, dayJiSS, monthJiSS, analysisStr, sinsalList, sd, hasYeokma };
}

// ── Shared System Prompt (CACHED — sent once, reused for all 11 sections) ──

export function generateSharedSystemPrompt(
  chart: SajuChart,
  ys: YongshinResult,
  totalCount: ElementCount,
): string {
  const { pillarStr, ohaengStr, dom, dayElement, dayJiSS, monthJiSS, analysisStr, sd } = computeContext(chart, ys, totalCount);
  const dy = chart.day;
  const mo = chart.month;

  return `[출력 규칙 — 반드시 준수]
• 마크다운 금지: **, *, ##, ###, \`, - 목록기호, 1. 번호목록 절대 사용하지 마세요.
• 강조는 반드시 【 】 대괄호만 사용하세요 (예: 【정화일간】).
• 줄바꿈은 일반 개행(\\n)만 사용하세요.
• 자연스러운 구어체 문장으로 서술하세요.

당신은 한국 최고의 명리학 전문가입니다.
의뢰인에게 직접 말하듯 분석해주세요. 아래 사주 데이터는 JS 룰베이스 엔진이
정확히 계산한 값입니다. 수치 재계산 금지. 이 데이터를 기반으로 해석만 하세요.

════════════════════════════════════
사주 원국 데이터 (계산 완료 — 재계산 금지)
════════════════════════════════════

【사주팔자】
${pillarStr}

【일간 분석】
일간: ${dy.stem.korean} | 오행: ${dayElement} | 강약: ${ys.strength}
월령: ${ys.wolStat}(${ys.deukryeong ? '득령' : '실령'})
일지 12운성: ${ys.dayBranchUnsong}
득지: ${ys.deukji ? 'O' : 'X'} | 득세: ${ys.deukse ? 'O' : 'X'}

【십신 분포 (지장간 가중치 포함)】
비겁: ${sd.bikyeob.toFixed(2)} | 인성: ${sd.inseong.toFixed(2)} | 식상: ${sd.siksang.toFixed(2)} | 재성: ${sd.jaeseong.toFixed(2)} | 관성: ${sd.gwanseong.toFixed(2)}
도움점수: ${(sd.bikyeob + sd.inseong).toFixed(2)} | 설기점수: ${(sd.siksang + sd.jaeseong + sd.gwanseong).toFixed(2)}

【용신 체계】
용신(用神): ${ys.yongshin.join('·') || '없음'}
희신(喜神): ${ys.heesin.join('·') || '없음'}
기신(忌神): ${ys.gishin.join('·') || '없음'}
구신(仇神): ${ys.guishin.join('·') || '없음'}
${ys.jonggyeok ? '【특수격】 ' + ys.jonggyeok.type + ': ' + ys.jonggyeok.desc : ''}

【오행 분포】
${ohaengStr}
최강 오행: ${dom}

【형·충·합·신살 전체】
${analysisStr || '(해당 없음)'}

【일주·월주 십신】
일지(${dy.branch.korean}) 십신: ${dayJiSS}
월지(${mo.branch.korean}) 십신: ${monthJiSS}

【추천 직업】 ${ys.careers.slice(0, 5).join(', ')}
【용신 색상】 ${ys.colors.join(', ')}
【용신 방향】 ${ys.direction}
【용신 음식】 ${ys.foods.join(', ')}
════════════════════════════════════`;
}

// ── Section Prompts (DYNAMIC — only the instruction, no saju data) ──

export function generateReportSections(
  chart: SajuChart,
  ys: YongshinResult,
  totalCount: ElementCount,
): ReportSection[] {
  const { dom, dayJiSS, sd, hasYeokma } = computeContext(chart, ys, totalCount);
  const dy = chart.day;

  return [
    {
      id: 'headline',
      prompt: `▶ 이 사주를 꿰뚫는 시적 제목과 핵심 요약을 작성하세요.

출력 형식 (반드시 준수):
제목: [자연물/상황으로 비유한 시적 한 문장. 예: "차가운 호수 위에 솟은, 용암을 품은 거대 산맥"]
요약: [4~5문장. ①일간 본질 이미지 ②강한 충/합/살이 만드는 핵심 특징 ③겉모습과 속마음 차이 ④이 에너지가 무기가 되는 방식. 명리 용어는 괄호 병기. "맞아, 나야!"를 외칠 수 있도록]

plain text. 제목과 요약 두 단락만.`,
    },
    {
      id: 'ohaeng',
      prompt: `▶ "오행 에너지 구조"를 분석하세요.

반드시 포함:
① 가장 강한 오행(${dom})이 주는 에너지 — 장점과 넘칠 때 문제 (자연물 비유)
② 부족한 오행(용신)이 약할 때 나타나는 공백과 불안
③ 기신 오행이 강한 시기에 생기는 문제 패턴
④ 이 오행 구조만의 독특한 에너지 조합
⑤ 균형을 위해 의도적으로 보완해야 할 것들

600자 내외. plain text. 핵심은 【 】로. 구어체.`,
    },
    {
      id: 'ilju',
      prompt: `▶ 일주(${dy.stem.korean}${dy.branch.korean}) 심층 분석을 해주세요.

반드시 포함:
① 이 일주가 상징하는 이미지 (자연물 비유로 본질 포착)
② 일간과 일지 십신(${dayJiSS}) 관계가 만드는 내면 역학
③ 일지 12운성(${ys.dayBranchUnsong})이 건강/재물/배우자궁에 미치는 영향
④ 일지 충/합이 있다면 배우자 관계와 재물의 반복 패턴
⑤ 이 일주 고유의 삶의 패턴 — 강점과 그늘
⑥ 이 일주가 가장 빛나는 순간

600자 내외. plain text. 핵심은 【 】로. 구어체.`,
    },
    {
      id: 'character',
      prompt: `▶ "겉성격과 속성격, 행동 패턴"을 분석하세요. 팩폭과 공감을 번갈아가며.

반드시 포함:
① 타인이 처음 보는 겉모습(월간·월지) vs 친해지면 드러나는 속(일간·일지)
② 겉과 속의 차이가 만드는 이중성 — 매력인가 피곤함인가
③ 강약(${ys.strength})에 따른 의사결정 방식과 고집 패턴
④ 가장 강한 십신이 만드는 구체적 행동 예시
⑤ 충/형에서 오는 반복 내면 갈등과 감정 기복
⑥ 기신 오행 운이 올 때 나타나는 최악의 자신
⑦ "아, 나 이래서 이랬구나" 공감 포인트 — 직접적으로

600자 내외. plain text. 핵심은 【 】로. MBTI 언급 가능.`,
    },
    {
      id: 'career',
      prompt: `▶ "직업과 진로 적성"을 분석하세요. 실용적이고 구체적으로.

반드시 포함:
① 용신 오행 기반 핵심 직업 방향과 이유 ("왜 이 직종인가"까지)
② 강약(${ys.strength})에 따른 최적 근무 방식
③ 역마살/화개살/문창귀인/현침살/양인살이 있다면 직업에 미치는 영향
④ 피해야 할 직종과 이유 (기신 오행 분야)
⑤ 구체적 추천 직업 3가지 (각각 "왜 잘 맞는지" 한 줄)
⑥ "이 사람은 ___ 할 때 가장 빛난다" 한 줄 결론

600자 내외. plain text. 핵심은 【 】로. 실용적 톤.`,
    },
    {
      id: 'money',
      prompt: `▶ "재물운과 돈 관리 패턴"을 분석하세요.

반드시 포함:
① 재성(${sd.jaeseong.toFixed(1)}) 점수로 보는 타고난 재물 인연 — 솔직하게
② 재물 모이는 구조 (합·반합 있으면 설명)
③ 충이 재성 자리에 미치는 영향 — 돈이 들어왔다 나가는 패턴
④ 식신생재 흐름 있다면 재능으로 돈 버는 구조 설명
⑤ 신강/신약(${ys.strength})에 따른 투자 성향과 리스크
⑥ 구체적 재테크 전략 3가지
⑦ "이것만은 절대 하지 마세요" — 재물 손실 패턴 1가지

600자 내외. plain text. 핵심은 【 】로. 현실적 톤.`,
    },
    {
      id: 'love',
      prompt: `▶ "연애·결혼 성향"을 분석하세요.

반드시 포함:
① 일지(${dy.branch.korean}) 십신(${dayJiSS})으로 보는 이상형과 배우자 상
② 일지 충이 배우자궁에 미치는 감정 기복과 관계 패턴
③ 강약(${ys.strength})과 연애 스타일
④ 홍염살/도화살 있다면 이성 매력과 연애 패턴
⑤ "내가 좋아하는 사람은 나를 힘들게 하는" 패턴 있다면 왜인지
⑥ 더 행복한 연애를 위한 이 사주만의 맞춤 조언
⑦ 궁합 좋은 일간/오행

600자 내외. plain text. 핵심은 【 】로. 따뜻한 톤.`,
    },
    {
      id: 'family',
      prompt: `▶ "가족 관계"를 분석하세요.

반드시 포함:
① 인성(${sd.inseong.toFixed(1)})으로 보는 모친 인연 — 강하면 영향력 큼
② 연주·월주 충 → 어린 시절 환경 불안정성
③ 재성 자리 충 → 부친 관계 특징
④ 시주(자녀 자리) 상태 → 자녀 인연
⑤ 가족 관계에서 이 사람이 맡는 역할과 최적 거리

500자 내외. plain text. 핵심은 【 】로. 공감적 톤.`,
    },
    {
      id: 'relation',
      prompt: `▶ "인간관계와 대인 패턴"을 분석하세요.

반드시 포함:
① 충이 인간관계에 만드는 잦은 변동 패턴
② 비겁(${sd.bikyeob.toFixed(1)}) 점수로 보는 경쟁심/독립성/친화력
③ 타인이 처음 볼 때 vs 친해진 후의 괴리
④ 현침살/귀문관살 있다면 관계에서의 패턴
⑤ 용신 오행 강한 사람 = 귀인 / 기신 강한 사람 = 에너지 소모
⑥ 관계에서 상처받지 않는 핵심 조언

500자 내외. plain text. 핵심은 【 】로. 구어체.`,
    },
    {
      id: 'location',
      prompt: `▶ "거주지·방향·풍수"를 분석하세요. 구체적으로.

반드시 포함:
① 이 사주에 맞는 거주 환경 (용신 오행 기준)
② 용신 방향(${ys.direction}) 기준 서울 구체적 지역명 추천
③ 기신 방향/환경 — 피해야 할 이유
${hasYeokma ? '④ 역마살 있음 → 해외/이사가 운을 여는 이유와 추천 방향' : '④ 안정적 거주가 유리한 이유'}
⑤ 이 사주에 맞는 집 조건 (햇빛, 방향, 공간)
⑥ 피해야 할 거주 환경

500자 내외. plain text. 핵심은 【 】로. 실용적 톤.`,
    },
    {
      id: 'closing',
      prompt: `▶ 이 사주 전체를 아우르는 "마무리 총평"을 써주세요.

다음 흐름으로:
① 이 사람이 살아오면서 가장 힘들었을 것
② 그 시련이 오히려 단단하게 만든 방식
③ 이 사주만의 가장 빛나는 강점 2가지
④ 용신을 살리면 펼쳐지는 구체적 비전
⑤ "당신의 변덕은 창의성이고, 고집은 뚝심입니다" 스타일 재프레이밍
⑥ 마지막: 이 사람에게 직접 건네는 따뜻한 한 마디

600자 내외. plain text. 핵심은 【 】로. 감동적이고 희망찬 톤.`,
    },
  ];
}
