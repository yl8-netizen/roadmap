"use client";

import { ElementCount } from "@/types/saju";
import { ELEMENT_COLORS, ELEMENT_LABELS } from "@/lib/saju/constants";

interface Props {
  stemCount: ElementCount;
  branchCount: ElementCount;
  hiddenCount: ElementCount;
  total: ElementCount;
}

const ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"] as const;

export default function ElementsCountView({ stemCount, branchCount, hiddenCount, total }: Props) {
  const maxVal = Math.max(...Object.values(total), 1);
  const avg = Object.values(total).reduce((a, b) => a + b, 0) / 5;

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" style={{ fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #222222' }}>
              <th style={{ textAlign: 'left', padding: '8px 0', color: '#666', fontWeight: 500 }}>오행</th>
              {ELEMENTS.map(el => (
                <th key={el} style={{ textAlign: 'center', padding: '8px 0', fontWeight: 500, color: ELEMENT_COLORS[el].text }}>
                  {ELEMENT_LABELS[el].kr}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #1A1A1A' }}>
              <td style={{ padding: '6px 0', color: '#666' }}>천간(4)</td>
              {ELEMENTS.map(el => <td key={el} style={{ textAlign: 'center', color: '#CCC' }}>{stemCount[el]}</td>)}
            </tr>
            <tr style={{ borderBottom: '1px solid #1A1A1A' }}>
              <td style={{ padding: '6px 0', color: '#666' }}>지지(4)</td>
              {ELEMENTS.map(el => <td key={el} style={{ textAlign: 'center', color: '#CCC' }}>{branchCount[el]}</td>)}
            </tr>
            <tr style={{ borderBottom: '1px solid #1A1A1A' }}>
              <td style={{ padding: '6px 0', color: '#666' }}>지장간</td>
              {ELEMENTS.map(el => <td key={el} style={{ textAlign: 'center', color: '#CCC' }}>{hiddenCount[el].toFixed(1)}</td>)}
            </tr>
            <tr style={{ fontWeight: 700 }}>
              <td style={{ padding: '6px 0', color: '#CCC' }}>합계</td>
              {ELEMENTS.map(el => <td key={el} style={{ textAlign: 'center', color: ELEMENT_COLORS[el].text }}>{total[el].toFixed(1)}</td>)}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Visual bars */}
      <div className="space-y-1.5">
        {ELEMENTS.map(el => {
          const val = total[el];
          const pct = (val / maxVal) * 100;
          const colors = ELEMENT_COLORS[el];
          const isExcess = val > avg * 1.5;
          const isDeficient = val < avg * 0.5;
          return (
            <div key={el} className="flex items-center gap-2">
              <span style={{ fontSize: 12, width: 48, textAlign: 'right', color: colors.text }}>{ELEMENT_LABELS[el].kr}</span>
              <div style={{ flex: 1, height: 16, backgroundColor: '#1A1A1A', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 2, width: `${pct}%`, backgroundColor: colors.fill }} />
              </div>
              <span style={{ fontSize: 12, color: '#888', width: 40, textAlign: 'right' }}>{val.toFixed(1)}</span>
              {isExcess && <span style={{ fontSize: 9, color: '#C06060', fontWeight: 700 }}>과다</span>}
              {isDeficient && <span style={{ fontSize: 9, color: '#6090B0', fontWeight: 700 }}>부족</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
