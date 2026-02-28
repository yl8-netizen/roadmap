"use client";

import { SajuChart, Pillar, Element } from "@/types/saju";
import { STEMS, ELEMENT_COLORS } from "@/lib/saju/constants";
import { getTenGodLabel } from "@/lib/saju/ten-gods";
import { getHiddenStems, getMainHiddenStem } from "@/lib/saju/hidden-stems";
import { getGrowthStage, STAGE_NAMES } from "@/lib/saju/growth-stages";

interface Props {
  chart: SajuChart;
  spiritsByPillar: Record<string, string[]>;
  additionalByPillar: Record<string, string[]>;
  interactionsByPillar: Record<string, string[]>;
}

function PillarColumn({ pillar, label, posLabel, isDay, dayStemIdx, spiritStars, additionalStars, interactions }: {
  pillar: Pillar | null;
  label: string;
  posLabel: string;
  isDay: boolean;
  dayStemIdx: number;
  spiritStars: string[];
  additionalStars: string[];
  interactions: string[];
}) {
  if (!pillar) {
    return (
      <div className="flex flex-col items-center" style={{ minWidth: 0 }}>
        <div style={{ fontSize: 11, color: '#666', padding: '8px 0' }}>{label}</div>
        <div style={{ fontSize: 14, color: '#444', padding: '16px 0' }}>—</div>
      </div>
    );
  }

  const stemColors = ELEMENT_COLORS[pillar.stem.element];
  const branchColors = ELEMENT_COLORS[pillar.branch.element];

  // 십신 for stem
  const stemTenGod = isDay ? '일간' : getTenGodLabel(dayStemIdx, pillar.stem.index);

  // 십신 for branch (based on 정기 hidden stem)
  const mainHiddenStemIdx = getMainHiddenStem(pillar.branch.index);
  const branchTenGod = isDay
    ? getTenGodLabel(dayStemIdx, mainHiddenStemIdx)
    : getTenGodLabel(dayStemIdx, mainHiddenStemIdx);

  // 지장간
  const hidden = getHiddenStems(pillar.branch.index);

  // 12운성
  const stageIdx = getGrowthStage(dayStemIdx, pillar.branch.index);
  const stage = STAGE_NAMES[stageIdx];

  const dayBorderStyle = isDay ? { borderLeft: '2px solid #FFFFFF' } : {};

  return (
    <div className="flex flex-col items-stretch" style={{ ...dayBorderStyle, minWidth: 0 }}>
      {/* Header */}
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        color: isDay ? '#FFFFFF' : '#888',
        padding: '6px 0',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
      }}>
        {label}
      </div>

      {/* Stem box — hanja + korean + 십신 */}
      <div style={{
        backgroundColor: stemColors.bg,
        padding: '10px 4px 8px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
      }}>
        <div style={{
          fontSize: 28,
          fontWeight: 700,
          color: stemColors.text,
          fontFamily: "var(--font-noto-serif-kr)",
          lineHeight: 1.1,
        }}>
          {pillar.stem.hanja}
        </div>
        <div style={{ fontSize: 10, color: '#AAA', marginTop: 2 }}>{pillar.stem.korean}</div>
        <div style={{
          fontSize: 10,
          color: isDay ? '#FFF' : '#CCC',
          marginTop: 4,
          fontWeight: 500,
        }}>
          {stemTenGod}
        </div>
      </div>

      {/* Branch box — hanja + korean + 십신 of 정기 */}
      <div style={{
        backgroundColor: branchColors.bg,
        padding: '10px 4px 8px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
      }}>
        <div style={{
          fontSize: 28,
          fontWeight: 700,
          color: branchColors.text,
          fontFamily: "var(--font-noto-serif-kr)",
          lineHeight: 1.1,
        }}>
          {pillar.branch.hanja}
        </div>
        <div style={{ fontSize: 10, color: '#AAA', marginTop: 2 }}>{pillar.branch.korean}</div>
        <div style={{
          fontSize: 10,
          color: '#CCC',
          marginTop: 4,
          fontWeight: 500,
        }}>
          {branchTenGod}
        </div>
      </div>

      {/* 지장간 row — just stem hanja chars */}
      <div style={{
        padding: '6px 2px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
        minHeight: 28,
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
          {hidden.map((h, i) => {
            const hColors = ELEMENT_COLORS[h.element as Element];
            return (
              <span key={i} style={{
                fontSize: 13,
                fontWeight: 700,
                color: hColors.text,
                fontFamily: "var(--font-noto-serif-kr)",
              }}>
                {h.hanja}
              </span>
            );
          })}
        </div>
      </div>

      {/* 12운성 row */}
      <div style={{
        padding: '5px 2px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
        fontSize: 11,
        color: '#CCC',
      }}>
        {stage.kr}
      </div>

      {/* 12신살 row — most significant one */}
      <div style={{
        padding: '5px 2px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
        fontSize: 10,
        color: '#BFA868',
        minHeight: 24,
      }}>
        {spiritStars.length > 0 ? spiritStars[0] : '—'}
      </div>

      {/* 기타신살 row — all that apply, stacked */}
      <div style={{
        padding: '4px 2px',
        textAlign: 'center',
        borderBottom: '1px solid #2A2A2A',
        minHeight: 24,
      }}>
        {additionalStars.length > 0 ? (
          additionalStars.map((name, i) => (
            <div key={i} style={{ fontSize: 9, color: '#BFA868', lineHeight: 1.4 }}>{name}</div>
          ))
        ) : (
          <div style={{ fontSize: 9, color: '#333' }}>—</div>
        )}
      </div>

      {/* 형충회합 row — full Korean text, stacked */}
      <div style={{
        padding: '4px 2px',
        textAlign: 'center',
        minHeight: 24,
      }}>
        {interactions.length > 0 ? (
          interactions.map((label, i) => (
            <div key={i} style={{ fontSize: 9, color: '#C06060', lineHeight: 1.4 }}>{label}</div>
          ))
        ) : (
          <div style={{ fontSize: 9, color: '#333' }}>—</div>
        )}
      </div>
    </div>
  );
}

export default function UnifiedPillarTable({ chart, spiritsByPillar, additionalByPillar, interactionsByPillar }: Props) {
  const dayStemIdx = chart.day.stem.index;

  const columns = [
    { pillar: chart.hour, label: '시주(時)', posLabel: '시', isDay: false },
    { pillar: chart.day, label: '일주(日)', posLabel: '일', isDay: true },
    { pillar: chart.month, label: '월주(月)', posLabel: '월', isDay: false },
    { pillar: chart.year, label: '년주(年)', posLabel: '년', isDay: false },
  ];

  // Row labels
  const rowLabels = ['', '천간', '지지', '지장간', '12운성', '12신살', '기타신살', '형충회합'];

  return (
    <div className="overflow-x-auto">
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr 1fr 1fr 1fr',
        gap: 0,
        backgroundColor: '#111111',
        border: '1px solid #222222',
        minWidth: 360,
      }}>
        {/* Row label column */}
        <div className="flex flex-col items-end" style={{ minWidth: 52 }}>
          {rowLabels.map((label, i) => {
            // Match heights with pillar rows
            const heights: Record<number, string> = {
              0: '33px',   // header
              1: '86px',   // stem box
              2: '86px',   // branch box
              3: '28px',   // 지장간
              4: '25px',   // 12운성
              5: '24px',   // 12신살
              6: '24px',   // 기타신살
              7: '24px',   // 형충회합
            };
            return (
              <div key={i} style={{
                height: heights[i],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: 6,
                fontSize: 9,
                color: '#666',
                borderBottom: i < rowLabels.length - 1 ? '1px solid #2A2A2A' : 'none',
              }}>
                {label}
              </div>
            );
          })}
        </div>

        {/* 4 pillar columns */}
        {columns.map((col) => (
          <PillarColumn
            key={col.posLabel}
            pillar={col.pillar}
            label={col.label}
            posLabel={col.posLabel}
            isDay={col.isDay}
            dayStemIdx={dayStemIdx}
            spiritStars={spiritsByPillar[col.posLabel] || []}
            additionalStars={additionalByPillar[col.posLabel] || []}
            interactions={interactionsByPillar[col.posLabel] || []}
          />
        ))}
      </div>
    </div>
  );
}
