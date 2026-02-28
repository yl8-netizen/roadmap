"use client";

import { useState, useEffect } from "react";
import { ElementCount } from "@/types/saju";
import { ELEMENT_COLORS, ELEMENT_LABELS } from "@/lib/saju/constants";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface Props {
  counts: ElementCount;
}

const ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"] as const;

export default function ElementsChart({ counts }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const total = Object.values(counts).reduce((s, v) => s + v, 0);

  const radarData = ELEMENTS.map((el) => ({
    element: ELEMENT_LABELS[el].kr,
    value: counts[el],
    fill: ELEMENT_COLORS[el].fill,
  }));

  return (
    <div className="space-y-4">
      {/* Radar Chart */}
      <div className="h-56">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="#2A2A2A" />
              <PolarAngleAxis
                dataKey="element"
                tick={{ fill: "#888", fontSize: 11, fontFamily: "var(--font-noto-serif-kr)" }}
              />
              <Radar
                name="오행"
                dataKey="value"
                stroke="#6090B0"
                fill="#6090B0"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  background: "#111111",
                  border: "1px solid #222222",
                  borderRadius: 2,
                  fontSize: 12,
                }}
                formatter={(value: number | undefined) => value != null ? [`${value.toFixed(1)}pt`, "점수"] : ["-", "점수"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: '100%', backgroundColor: '#1A1A1A', borderRadius: 2 }} className="animate-pulse" />
        )}
      </div>

      {/* Bar breakdown */}
      <div className="space-y-2">
        {ELEMENTS.map((el) => {
          const pct = total > 0 ? (counts[el] / total) * 100 : 0;
          const colors = ELEMENT_COLORS[el];
          const label = ELEMENT_LABELS[el];
          return (
            <div key={el} className="flex items-center gap-3">
              <div style={{ color: colors.text, fontSize: 12, fontWeight: 500, width: 56, textAlign: 'right', fontFamily: "var(--font-noto-serif-kr)" }}>
                {label.kr}
              </div>
              <div style={{ flex: 1, height: 20, backgroundColor: '#1A1A1A', borderRadius: 2, overflow: 'hidden' }}>
                <div
                  style={{ height: '100%', width: `${pct}%`, backgroundColor: colors.fill, borderRadius: 2, transition: 'all 0.5s' }}
                />
              </div>
              <div style={{ fontSize: 12, color: '#888', width: 64, textAlign: 'right' }}>
                {counts[el].toFixed(1)}pt · {pct.toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>

      {/* Element chips */}
      <div className="flex flex-wrap gap-2 pt-1">
        {ELEMENTS.map((el) => {
          const colors = ELEMENT_COLORS[el];
          return (
            <span
              key={el}
              style={{
                padding: '4px 10px',
                borderRadius: 2,
                fontSize: 12,
                fontWeight: 500,
                backgroundColor: colors.bg,
                color: colors.text,
                border: `1px solid ${colors.border}`,
              }}
            >
              {ELEMENT_LABELS[el].kr} {counts[el].toFixed(1)}
            </span>
          );
        })}
      </div>
    </div>
  );
}
