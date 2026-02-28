"use client";

import { SpiritStarResult, AdditionalSpiritResult } from "@/lib/saju/spirits";

export function SpiritStars12View({ stars }: { stars: SpiritStarResult[] }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {stars.map((star) => (
        <div
          key={star.starKr}
          className={`p-2.5 rounded-lg border text-center ${
            star.foundAt.length > 0
              ? 'border-amber-700 bg-amber-950/30'
              : 'border-zinc-800 bg-zinc-800/30'
          }`}
        >
          <div className="text-[10px] text-zinc-500 mb-0.5">{star.starKr}</div>
          <div
            className="text-sm font-bold text-zinc-300"
            style={{ fontFamily: "var(--font-noto-serif-kr)" }}
          >
            {star.branchHanja}
          </div>
          <div className="text-[9px] text-zinc-600">{star.branchKorean}</div>
          {star.foundAt.length > 0 && (
            <div className="text-[10px] text-amber-400 font-medium mt-1">
              {star.foundAt.join(', ')}주
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function AdditionalSpiritsView({ spirits }: { spirits: AdditionalSpiritResult[] }) {
  const found = spirits.filter(s => s.found);
  const notFound = spirits.filter(s => !s.found);

  return (
    <div className="space-y-3">
      {found.length > 0 ? (
        <div className="space-y-1.5">
          {found.map((s) => (
            <div key={s.name} className="flex items-center justify-between px-3 py-2 bg-amber-950/30 border border-amber-800 rounded-lg">
              <span className="text-sm text-zinc-200">{s.name}</span>
              <span className="text-xs text-amber-400 font-medium">{s.positions.join(', ')}주</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">발견된 신살이 없습니다.</p>
      )}

      {notFound.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {notFound.map(s => (
            <span key={s.name} className="text-[10px] text-zinc-600 bg-zinc-800/50 px-2 py-0.5 rounded">
              {s.name} ✕
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
