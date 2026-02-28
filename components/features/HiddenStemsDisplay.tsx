"use client";

import { PillarHiddenStems } from "@/lib/saju/hidden-stems";
import { ELEMENT_COLORS } from "@/lib/saju/constants";
import { Element } from "@/types/saju";

export default function HiddenStemsDisplay({ data }: { data: PillarHiddenStems[] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {data.map((pillar) => (
        <div key={pillar.position} className="bg-zinc-800/50 rounded-lg p-3">
          <div className="text-center mb-2">
            <span className="text-xs text-zinc-500">{pillar.position}지</span>
            <div className="text-lg font-bold text-zinc-200" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
              {pillar.branchHanja}
            </div>
            <div className="text-[10px] text-zinc-500">{pillar.branchKorean}</div>
          </div>
          <div className="space-y-1.5">
            {pillar.hiddenStems.map((hs, i) => {
              const colors = ELEMENT_COLORS[hs.element as Element];
              return (
                <div key={i} className={`flex items-center justify-between px-2 py-1 rounded ${colors.bg} border ${colors.border}`}>
                  <span className={`text-sm font-bold ${colors.text}`} style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
                    {hs.hanja}
                  </span>
                  <div className="text-right">
                    <div className="text-[9px] text-zinc-400">{hs.korean}</div>
                    <div className={`text-[9px] font-medium ${
                      hs.qiType === '정기' ? 'text-amber-400' :
                      hs.qiType === '중기' ? 'text-blue-400' : 'text-zinc-500'
                    }`}>
                      {hs.qiType}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
