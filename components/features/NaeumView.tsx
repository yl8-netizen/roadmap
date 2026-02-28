"use client";

import { PillarNaeum } from "@/lib/saju/naeum";
import { ELEMENT_COLORS } from "@/lib/saju/constants";
import { Element } from "@/types/saju";

export default function NaeumView({ data }: { data: PillarNaeum[] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {data.map((item) => {
        const colors = item.naeum.element ? ELEMENT_COLORS[item.naeum.element as Element] : null;
        return (
          <div key={item.position} className="bg-zinc-800/50 rounded-lg p-3 text-center">
            <div className="text-xs text-zinc-500 mb-1">{item.position}주</div>
            <div className="text-lg font-bold text-zinc-200" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
              {item.stemHanja}{item.branchHanja}
            </div>
            {colors && (
              <>
                <div className={`text-xs font-medium mt-2 ${colors.text}`}>
                  {item.naeum.kr}
                </div>
                <div className="text-[10px] text-zinc-600">{item.naeum.en}</div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
