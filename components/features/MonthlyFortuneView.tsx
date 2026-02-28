"use client";

import { MonthFortune } from "@/lib/saju/monthly";
import { ELEMENT_COLORS } from "@/lib/saju/constants";
import { Element } from "@/types/saju";

const MONTH_NAMES = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

export default function MonthlyFortuneView({ months, year }: { months: MonthFortune[]; year: number }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>{year}년 월운 — 각 월의 천간지지와 원국 관계</div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {months.map((m) => {
          const colors = ELEMENT_COLORS[m.element as Element];
          const hasClash = m.clashes.length > 0;
          const hasHarmony = m.harmonies.length > 0;

          return (
            <div
              key={m.month}
              style={{
                padding: 10,
                borderRadius: 2,
                border: hasClash
                  ? '1px solid #8B3A3A'
                  : hasHarmony
                  ? '1px solid #5A8F5E'
                  : '1px solid #222222',
                backgroundColor: hasClash
                  ? 'rgba(139,58,58,0.1)'
                  : hasHarmony
                  ? 'rgba(90,143,94,0.1)'
                  : '#1A1A1A',
              }}
            >
              <div style={{ fontSize: 10, color: '#666', marginBottom: 4 }}>{MONTH_NAMES[m.month - 1]}</div>
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: colors.text,
                  fontFamily: "var(--font-noto-serif-kr)",
                }}>
                  {m.stemHanja}{m.branchHanja}
                </span>
                <div style={{ fontSize: 9, color: '#666' }}>{m.stemKorean}{m.branchKorean}</div>
              </div>

              {(hasClash || hasHarmony) && (
                <div style={{ marginTop: 6 }} className="space-y-0.5">
                  {m.clashes.map((c, i) => (
                    <div key={i} style={{ fontSize: 9, color: '#C06060' }}>⚡ {c}</div>
                  ))}
                  {m.harmonies.map((h, i) => (
                    <div key={i} style={{ fontSize: 9, color: '#8FBF93' }}>✦ {h}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
