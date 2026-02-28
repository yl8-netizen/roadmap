import { redirect } from "next/navigation";
import Link from "next/link";
import { calculateFourPillars } from "@/lib/saju/pillars";
import { calculateDaewoon, getDaewoonStartInfo } from "@/lib/saju/daewoon";
import { analyzeElements } from "@/lib/saju/elements";
import { findStemInteractions, getInteractionsByPillarKorean } from "@/lib/saju/interactions";
import { findNobles, findVoid, get12SpiritsByPillar, getAdditionalSpiritsByPillar } from "@/lib/saju/spirits";
import { countStemElements, countBranchElements, countHiddenStemElements, sumElements } from "@/lib/saju/elements-count";
import { getMonthlyFortune } from "@/lib/saju/monthly";
import { ELEMENT_LABELS } from "@/lib/saju/constants";
import { analyzeYongshin } from "@/lib/saju/yongshin";
import { generateReportSections, generateSharedSystemPrompt, SECTIONS_META } from "@/lib/saju/report-sections";
import { Gender } from "@/types/saju";

import UnifiedPillarTable from "@/components/UnifiedPillarTable";
import ElementsChart from "@/components/ElementsChart";
import DaewoonTimeline from "@/components/DaewoonTimeline";
import CollapsibleCard from "@/components/CollapsibleCard";
import StemsInteractionView from "@/components/features/StemsInteraction";
import ElementsCountView from "@/components/features/ElementsCountView";
import MonthlyFortuneView from "@/components/features/MonthlyFortuneView";
import YongshinView from "@/components/features/YongshinView";
import ReportSections from "@/components/features/ReportSections";

interface PageProps {
  searchParams: Promise<{ date?: string; time?: string; gender?: string }>;
}

export default async function ResultPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { date, time, gender: genderParam } = params;

  if (!date) redirect("/");

  const gender: Gender = genderParam === "female" ? "female" : "male";
  const timeStr = time || null;

  const birthYear = parseInt(date.split("-")[0], 10);
  const currentYear = new Date().getFullYear();

  // Core calculations
  const chart = calculateFourPillars(date, timeStr);
  const daewoons = calculateDaewoon(chart, gender, date, birthYear);
  const elements = analyzeElements(chart);
  const startInfo = getDaewoonStartInfo(chart, gender, date);

  // Feature calculations
  const stemInteractions = findStemInteractions(chart);
  const nobles = findNobles(chart);
  const yearVoid = findVoid(chart, 'year');
  const dayVoid = findVoid(chart, 'day');
  const spiritsByPillar = get12SpiritsByPillar(chart);
  const additionalByPillar = getAdditionalSpiritsByPillar(chart);
  const interactionsByPillar = getInteractionsByPillarKorean(chart);
  const stemCount = countStemElements(chart);
  const branchCount = countBranchElements(chart);
  const hiddenCount = countHiddenStemElements(chart);
  const totalCount = sumElements(stemCount, branchCount, hiddenCount);
  const monthlyFortune = getMonthlyFortune(chart, currentYear);
  const yongshinResult = analyzeYongshin(chart);
  const reportSections = generateReportSections(chart, yongshinResult, totalCount);
  const sharedSystemPrompt = generateSharedSystemPrompt(chart, yongshinResult, totalCount);

  // Display
  const [y, m, d] = date.split("-");
  const birthDisplay = `${y}년 ${parseInt(m)}월 ${parseInt(d)}일`;
  const timeDisplay = timeStr ? ` ${timeStr}` : " (시간 미상)";
  const genderDisplay = gender === "male" ? "남성" : "여성";

  // 공망 compact display
  const yearVoidStr = yearVoid.voidBranches.map(b => b.hanja).join('');
  const dayVoidStr = dayVoid.voidBranches.map(b => b.hanja).join('');
  // 천을귀인 compact display
  const nobleStr = nobles.nobleBranches.map(b => b.hanja).join('');
  // 월령 (month branch)
  const monthBranchHanja = chart.month.branch.hanja;

  // 오행 개수 compact
  const ELEMENTS_ORDER = ["Wood", "Fire", "Earth", "Metal", "Water"] as const;

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0A', color: '#F0F0F0', padding: '32px 16px' }}>
      <div style={{ maxWidth: 768, margin: '0 auto' }} className="space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link href="/" style={{ fontSize: 12, color: '#666' }} className="hover:text-zinc-300 transition-colors mb-2 inline-block">
              ← 다시 입력
            </Link>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#F0F0F0' }}>사주 로드맵</h1>
            <p style={{ fontSize: 13, color: '#888' }}>{birthDisplay}{timeDisplay} · {genderDisplay}</p>
          </div>
          <div style={{ fontSize: 30, color: '#444', fontFamily: "var(--font-noto-serif-kr)" }}>命</div>
        </div>

        {/* Unified Pillar Table */}
        <div style={{ backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, padding: 16 }} className="space-y-3">
          <div className="flex items-baseline gap-2">
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#F0F0F0' }}>사주팔자</h2>
            <span style={{ fontSize: 14, color: '#666', fontFamily: "var(--font-noto-serif-kr)" }}>四柱八字</span>
          </div>
          <UnifiedPillarTable
            chart={chart}
            spiritsByPillar={spiritsByPillar}
            additionalByPillar={additionalByPillar}
            interactionsByPillar={interactionsByPillar}
          />

          {/* Full-width rows below pillars */}
          <div className="space-y-2" style={{ paddingTop: 8, borderTop: '1px solid #222222' }}>

            {/* 오행 개수 */}
            <div className="flex items-center gap-2" style={{ fontSize: 12 }}>
              <span style={{ color: '#666', flexShrink: 0 }}>오행</span>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                {ELEMENTS_ORDER.map(el => (
                  <span key={el}>
                    <span style={{ color: '#888' }}>{ELEMENT_LABELS[el].hanja}</span>
                    <span style={{ color: '#DDD', fontWeight: 500, marginLeft: 2 }}>{totalCount[el].toFixed(1)}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* 공망 & 천을귀인 & 월령 */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1" style={{ fontSize: 12 }}>
              <span>
                <span style={{ color: '#666' }}>공망</span>
                <span style={{ color: '#A080C0', marginLeft: 4, fontFamily: "var(--font-noto-serif-kr)" }}>
                  [年]{yearVoidStr}
                </span>
                <span style={{ color: '#A080C0', marginLeft: 4, fontFamily: "var(--font-noto-serif-kr)" }}>
                  [日]{dayVoidStr}
                </span>
              </span>
              <span>
                <span style={{ color: '#666' }}>귀인</span>
                <span style={{ color: '#BFA868', marginLeft: 4, fontFamily: "var(--font-noto-serif-kr)" }}>{nobleStr}</span>
                {nobles.found.length > 0 && (
                  <span style={{ color: '#BFA868', fontSize: 10, marginLeft: 4 }}>
                    ({nobles.found.map(f => `${f.position}`).join(',')})
                  </span>
                )}
              </span>
              <span>
                <span style={{ color: '#666' }}>월령</span>
                <span style={{ color: '#DDD', marginLeft: 4, fontFamily: "var(--font-noto-serif-kr)" }}>{monthBranchHanja}</span>
              </span>
            </div>

            {/* [日]공망 해당 */}
            {dayVoid.found.length > 0 && (
              <div style={{ fontSize: 12 }}>
                <span style={{ color: '#666' }}>[日]공망 해당</span>
                {dayVoid.found.map((f, i) => (
                  <span key={i} style={{ color: '#A080C0', marginLeft: 6, fontWeight: 500 }}>
                    {f.position}주({f.branch})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stem Interactions */}
        {stemInteractions.length > 0 && (
          <div style={{ backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>천간 합충 天干合沖</div>
            <StemsInteractionView interactions={stemInteractions} />
          </div>
        )}

        {/* 용신 분석 */}
        <CollapsibleCard title="용신 분석" hanja="用神" subtitle="Day Master Strength + Yongshin" defaultOpen>
          <YongshinView ys={yongshinResult} />
        </CollapsibleCard>

        {/* 오행 분석 */}
        <CollapsibleCard title="오행 분석" hanja="五行" subtitle="Elements count + radar">
          <ElementsCountView stemCount={stemCount} branchCount={branchCount} hiddenCount={hiddenCount} total={totalCount} />
          <div style={{ margin: '12px 0', borderTop: '1px solid #222222' }} />
          <ElementsChart counts={elements} />
        </CollapsibleCard>

        {/* 대운 */}
        <div style={{ backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, padding: 20 }}>
          <div className="flex items-baseline gap-2 mb-4">
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#F0F0F0' }}>대운 흐름</h2>
            <span style={{ fontSize: 14, color: '#666', fontFamily: "var(--font-noto-serif-kr)" }}>大運</span>
            <span style={{ fontSize: 12, color: '#555', marginLeft: 4 }}>10-Year Cycles</span>
          </div>
          <DaewoonTimeline daewoons={daewoons} birthYear={birthYear} startInfo={startInfo} currentYear={currentYear} />
        </div>

        {/* 월운 */}
        <CollapsibleCard title="월운" hanja="月運" subtitle="Monthly Fortune (current year)" defaultOpen>
          <MonthlyFortuneView months={monthlyFortune} year={currentYear} />
        </CollapsibleCard>

        {/* AI 해석 섹션 */}
        <ReportSections sections={reportSections} meta={SECTIONS_META} systemPrompt={sharedSystemPrompt} />

        {/* Footer */}
        <div className="text-center" style={{ paddingTop: 16, paddingBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#444' }}>절기(節氣) 기준 · 만세력 방식 계산 · v3.0</p>
        </div>

      </div>
    </main>
  );
}
