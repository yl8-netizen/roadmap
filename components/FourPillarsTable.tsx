"use client";

import { SajuChart, Pillar } from "@/types/saju";
import { ELEMENT_COLORS } from "@/lib/saju/constants";

interface Props {
  chart: SajuChart;
}

function PillarCell({ pillar, isDay }: { pillar: Pillar | null; isDay?: boolean }) {
  if (!pillar) {
    return (
      <div className="flex flex-col items-center gap-3 px-2 py-4 opacity-30">
        <div className="text-sm text-zinc-500">—</div>
        <div className="text-xs text-zinc-600">시간 모름</div>
      </div>
    );
  }

  const stemColors = ELEMENT_COLORS[pillar.stem.element];
  const branchColors = ELEMENT_COLORS[pillar.branch.element];

  return (
    <div className={`flex flex-col items-center gap-1 px-2 py-4 rounded-lg transition-all
      ${isDay ? "ring-2 ring-indigo-500 bg-indigo-950/30" : ""}`}>
      {/* Stem */}
      <div className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-md ${stemColors.bg} border ${stemColors.border}`}>
        <span
          className={`text-3xl font-bold leading-none ${stemColors.text}`}
          style={{ fontFamily: "var(--font-noto-serif-kr)" }}
        >
          {pillar.stem.hanja}
        </span>
        <span className="text-xs text-zinc-400">{pillar.stem.korean}</span>
        <span className="text-[10px] text-zinc-500">{pillar.stem.yinYang} {pillar.stem.element}</span>
      </div>

      {/* Branch */}
      <div className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-md ${branchColors.bg} border ${branchColors.border}`}>
        <span
          className={`text-3xl font-bold leading-none ${branchColors.text}`}
          style={{ fontFamily: "var(--font-noto-serif-kr)" }}
        >
          {pillar.branch.hanja}
        </span>
        <span className="text-xs text-zinc-400">{pillar.branch.korean}</span>
        <span className="text-[10px] text-zinc-500">{pillar.branch.animal}</span>
      </div>
    </div>
  );
}

export default function FourPillarsTable({ chart }: Props) {
  const columns = [
    { pillar: chart.hour, label: "시(時)", isDay: false },
    { pillar: chart.day, label: "일(日)", isDay: true },
    { pillar: chart.month, label: "월(月)", isDay: false },
    { pillar: chart.year, label: "년(年)", isDay: false },
  ];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[320px]">
        {/* Column headers */}
        <div className="grid grid-cols-4 gap-2 mb-2">
          {columns.map(({ label, isDay }) => (
            <div
              key={label}
              className={`text-center text-xs font-medium py-1.5 rounded
                ${isDay ? "text-indigo-400 bg-indigo-950/40" : "text-zinc-400 bg-zinc-900"}`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-4 gap-2 bg-zinc-900 rounded-xl p-2">
          {columns.map(({ pillar, label, isDay }) => (
            <PillarCell key={label} pillar={pillar} isDay={isDay} />
          ))}
        </div>

        {/* Legend */}
        <div className="mt-3 text-center">
          <span className="text-[10px] text-zinc-600">
            일간(日干) <span className="text-indigo-400">■</span> = 본인 (Self)
          </span>
        </div>
      </div>
    </div>
  );
}
