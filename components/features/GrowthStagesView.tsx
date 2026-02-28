"use client";

import { GrowthStageResult } from "@/lib/saju/growth-stages";

const STAGE_COLORS: Record<string, string> = {
  '장생': 'text-emerald-400',
  '목욕': 'text-blue-400',
  '관대': 'text-indigo-400',
  '건록': 'text-violet-400',
  '제왕': 'text-amber-400',
  '쇠': 'text-orange-400',
  '병': 'text-red-400',
  '사': 'text-red-500',
  '묘': 'text-zinc-500',
  '포': 'text-zinc-500',
  '태': 'text-cyan-400',
  '양': 'text-teal-400',
};

function getColor(stageKr: string): string {
  for (const [key, color] of Object.entries(STAGE_COLORS)) {
    if (stageKr.startsWith(key)) return color;
  }
  return 'text-zinc-400';
}

export default function GrowthStagesView({ stages }: { stages: GrowthStageResult[] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {stages.map((stage) => (
        <div key={stage.position} className="bg-zinc-800/50 rounded-lg p-3 text-center">
          <div className="text-xs text-zinc-500 mb-1">{stage.position}지</div>
          <div className="text-lg font-bold text-zinc-200 mb-1" style={{ fontFamily: "var(--font-noto-serif-kr)" }}>
            {stage.branchHanja}
          </div>
          <div className={`text-sm font-bold ${getColor(stage.stageKr)}`}>
            {stage.stageKr}
          </div>
          <div className="text-[10px] text-zinc-600">{stage.stageEn}</div>
        </div>
      ))}
    </div>
  );
}
