"use client";

import { Daewoon } from "@/types/saju";
import { STEMS, BRANCHES, ELEMENT_COLORS } from "@/lib/saju/constants";
import { getAnnualPillar } from "@/lib/saju/elements";

interface Props {
  daewoon: Daewoon;
  currentYear: number;
}

export default function AnnualGrid({ daewoon, currentYear }: Props) {
  const years = Array.from({ length: 10 }, (_, i) => daewoon.startYear + i);

  return (
    <div className="mt-4">
      <div style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>
        세운(歲運) — {daewoon.startYear}~{daewoon.startYear + 9}년
      </div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {years.map((year) => {
          const { stemIdx, branchIdx } = getAnnualPillar(year);
          const stem = STEMS[stemIdx];
          const branch = BRANCHES[branchIdx];
          const stemColors = ELEMENT_COLORS[stem.element];
          const branchColors = ELEMENT_COLORS[branch.element];
          const isNow = year === currentYear;

          return (
            <div
              key={year}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: 8,
                borderRadius: 2,
                border: isNow ? '1px solid #6090B0' : '1px solid #222222',
                backgroundColor: isNow ? '#1A2A3A' : '#111111',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: 10, color: '#666' }}>{year}</div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: stemColors.text,
                  fontFamily: "var(--font-noto-serif-kr)",
                }}
                title={`${stem.korean} (${stem.yinYang} ${stem.element})`}
              >
                {stem.hanja}
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: branchColors.text,
                  fontFamily: "var(--font-noto-serif-kr)",
                }}
                title={`${branch.korean} (${branch.animal})`}
              >
                {branch.hanja}
              </div>
              <div style={{ fontSize: 9, color: '#555' }}>
                {daewoon.startAge + (year - daewoon.startYear)}세
              </div>
              {isNow && (
                <div style={{ fontSize: 9, color: '#6090B0', fontWeight: 500 }}>금년</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
