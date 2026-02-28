"use client";

import { NoblesResult, VoidResult } from "@/lib/saju/spirits";

export function NoblesView({ data }: { data: NoblesResult }) {
  return (
    <div className="space-y-3">
      <div className="text-xs text-zinc-500">
        일간 <span className="text-zinc-200 font-bold" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>{data.dayStem}</span> 기준 천을귀인 지지:
        {data.nobleBranches.map((b, i) => (
          <span key={i} className="ml-1 text-amber-400 font-bold" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
            {b.hanja}({b.korean})
          </span>
        ))}
      </div>

      {data.found.length > 0 ? (
        <div className="space-y-1">
          {data.found.map((f, i) => (
            <div key={i} className="px-3 py-1.5 bg-amber-950/30 border border-amber-800 rounded-lg text-sm">
              <span className="text-amber-400 font-bold">{f.position}주</span>
              <span className="text-zinc-300 ml-2">{f.branch} — 천을귀인 해당</span>
            </div>
          ))}
          <p className="text-[10px] text-zinc-600">귀인이 있으면 어려운 상황에서 도움을 받을 수 있습니다.</p>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">사주에 천을귀인이 없습니다. (None found)</p>
      )}
    </div>
  );
}

export function VoidView({ yearVoid, dayVoid }: { yearVoid: VoidResult; dayVoid: VoidResult }) {
  return (
    <div className="space-y-4">
      <VoidSection data={dayVoid} />
      <VoidSection data={yearVoid} />

      {/* Comparison */}
      {yearVoid.voidBranches.length > 0 && dayVoid.voidBranches.length > 0 && (
        <div className="text-[10px] text-zinc-600 border-t border-zinc-800 pt-2">
          {yearVoid.voidBranches.some(yb =>
            dayVoid.voidBranches.some(db => db.hanja === yb.hanja)
          )
            ? "년주와 일주 기준 공망에 겹치는 지지가 있습니다."
            : "년주와 일주 기준 공망이 서로 다릅니다."}
        </div>
      )}
    </div>
  );
}

function VoidSection({ data }: { data: VoidResult }) {
  return (
    <div>
      <div className="text-xs text-zinc-500 mb-1.5">
        <span className="text-zinc-300 font-bold">{data.basis}</span>
        <span className="mx-1" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>{data.pillarHanja}</span>
        기준 공망:
        {data.voidBranches.map((b, i) => (
          <span key={i} className="ml-1 text-violet-400 font-bold" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
            {b.hanja}({b.korean})
          </span>
        ))}
      </div>

      {data.found.length > 0 ? (
        <div className="space-y-1">
          {data.found.map((f, i) => (
            <div key={i} className="px-3 py-1.5 bg-violet-950/30 border border-violet-800 rounded-lg text-sm">
              <span className="text-violet-400 font-bold">{f.position}주</span>
              <span className="text-zinc-300 ml-2">{f.branch} — 공망 해당</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-600">해당하는 공망 지지가 사주에 없습니다.</p>
      )}
    </div>
  );
}
