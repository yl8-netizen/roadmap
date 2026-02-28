"use client";

import { BranchInteraction } from "@/lib/saju/interactions";

const TYPE_STYLES: Record<string, { bg: string; text: string }> = {
  '삼합': { bg: 'bg-emerald-800', text: 'text-emerald-200' },
  '방합': { bg: 'bg-teal-800', text: 'text-teal-200' },
  '육합': { bg: 'bg-blue-800', text: 'text-blue-200' },
  '충': { bg: 'bg-red-800', text: 'text-red-200' },
  '형': { bg: 'bg-orange-800', text: 'text-orange-200' },
  '자형': { bg: 'bg-orange-800', text: 'text-orange-200' },
  '파': { bg: 'bg-amber-800', text: 'text-amber-200' },
  '해': { bg: 'bg-rose-800', text: 'text-rose-200' },
  '원진': { bg: 'bg-purple-800', text: 'text-purple-200' },
};

function getStyle(type: string): { bg: string; text: string } {
  for (const [key, style] of Object.entries(TYPE_STYLES)) {
    if (type.includes(key)) return style;
  }
  return { bg: 'bg-zinc-700', text: 'text-zinc-200' };
}

export default function BranchInteractionsView({ interactions }: { interactions: BranchInteraction[] }) {
  if (interactions.length === 0) {
    return <p className="text-sm text-zinc-500">발견된 지지 합/충/형이 없습니다. (None found)</p>;
  }

  // Group by type for cleaner display
  const grouped = new Map<string, BranchInteraction[]>();
  for (const item of interactions) {
    const key = item.type;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }

  return (
    <div className="space-y-3">
      {Array.from(grouped.entries()).map(([type, items]) => {
        const style = getStyle(type);
        return (
          <div key={type}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${style.bg} ${style.text}`}>
                {type}
              </span>
            </div>
            <div className="space-y-1">
              {items.map((item, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800/40 rounded-lg">
                  <span className="text-sm" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
                    {item.branches.map((b, bi) => (
                      <span key={bi}>
                        {bi > 0 && <span className="text-zinc-600 mx-1">·</span>}
                        <span className="text-zinc-400 text-xs">{b.position}</span>
                        <span className="text-zinc-100 font-bold ml-0.5">{b.hanja}</span>
                      </span>
                    ))}
                  </span>
                  {item.result && (
                    <span className="text-xs text-zinc-400 ml-auto">→ {item.result}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
