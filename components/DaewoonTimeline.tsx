"use client";

import { useState } from "react";
import { Daewoon } from "@/types/saju";
import { ELEMENT_COLORS } from "@/lib/saju/constants";
import AnnualGrid from "./AnnualGrid";

interface Props {
  daewoons: Daewoon[];
  birthYear: number;
  startInfo: { years: number; months: number; forward: boolean };
  currentYear: number;
}

export default function DaewoonTimeline({ daewoons, birthYear, startInfo, currentYear }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const currentAge = currentYear - birthYear;
  const selectedDaewoon = selectedIndex !== null ? daewoons[selectedIndex] : null;

  const activeDaewoonIdx = daewoons.findIndex((dw, i) => {
    const next = daewoons[i + 1];
    return currentAge >= dw.startAge && (next ? currentAge < next.startAge : true);
  });

  return (
    <div className="space-y-4">
      {/* Start age info */}
      <div className="flex items-center gap-3" style={{ fontSize: 12, color: '#666' }}>
        <span>
          대운 시작: {startInfo.years}세 {startInfo.months > 0 ? `${startInfo.months}개월` : ""}
        </span>
        <span style={{ color: '#444' }}>·</span>
        <span style={{ color: startInfo.forward ? '#C06060' : '#6090B0' }}>
          {startInfo.forward ? "순행(順行) ↦" : "역행(逆行) ↤"}
        </span>
      </div>

      {/* Timeline scroll */}
      <div className="overflow-x-auto pb-2">
        <div className="flex gap-2 min-w-max">
          {daewoons.map((dw, idx) => {
            const stemColors = ELEMENT_COLORS[dw.pillar.stem.element];
            const branchColors = ELEMENT_COLORS[dw.pillar.branch.element];
            const isActive = idx === activeDaewoonIdx;
            const isSelected = selectedIndex === idx;
            const endAge = dw.startAge + 10;

            return (
              <button
                key={dw.index}
                onClick={() => setSelectedIndex(isSelected ? null : idx)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  padding: '12px 12px',
                  borderRadius: 2,
                  border: isSelected
                    ? '1px solid #6090B0'
                    : isActive
                    ? `1px solid ${stemColors.border}`
                    : '1px solid #222222',
                  backgroundColor: isSelected
                    ? '#1A2A3A'
                    : isActive
                    ? stemColors.bg + '40'
                    : 'transparent',
                  minWidth: 72,
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <span style={{
                    fontSize: 20,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: stemColors.text,
                    fontFamily: "var(--font-noto-serif-kr)",
                  }}>
                    {dw.pillar.stem.hanja}
                  </span>
                  <span style={{
                    fontSize: 20,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: branchColors.text,
                    fontFamily: "var(--font-noto-serif-kr)",
                  }}>
                    {dw.pillar.branch.hanja}
                  </span>
                </div>

                <div style={{ fontSize: 10, color: '#666' }}>
                  {dw.startAge}–{endAge}세
                </div>
                <div style={{ fontSize: 10, color: '#555' }}>
                  {dw.startYear}~
                </div>

                {isActive && (
                  <div style={{ fontSize: 9, color: '#6090B0', fontWeight: 600 }}>▶ 현재</div>
                )}

                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  marginTop: 2,
                  backgroundColor: stemColors.fill,
                }} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Element legend */}
      <div className="flex flex-wrap gap-3" style={{ fontSize: 10, color: '#666' }}>
        {(["Wood", "Fire", "Earth", "Metal", "Water"] as const).map((el) => (
          <span key={el} className="flex items-center gap-1">
            <span style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block', backgroundColor: ELEMENT_COLORS[el].fill }} />
            {el}
          </span>
        ))}
      </div>

      {/* Annual grid for selected daewoon */}
      {selectedDaewoon && (
        <div style={{ backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, padding: 16 }}>
          <div className="flex items-center gap-2 mb-1">
            <span style={{
              fontSize: 18,
              fontWeight: 700,
              color: ELEMENT_COLORS[selectedDaewoon.pillar.stem.element].text,
              fontFamily: "var(--font-noto-serif-kr)",
            }}>
              {selectedDaewoon.pillar.stem.hanja}{selectedDaewoon.pillar.branch.hanja}
            </span>
            <span style={{ fontSize: 14, color: '#888' }}>대운</span>
            <span style={{ fontSize: 12, color: '#555' }}>
              ({selectedDaewoon.startAge}~{selectedDaewoon.startAge + 9}세)
            </span>
          </div>
          <AnnualGrid daewoon={selectedDaewoon} currentYear={currentYear} />
        </div>
      )}
    </div>
  );
}
