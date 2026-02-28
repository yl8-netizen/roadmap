"use client";

import { StemInteraction } from "@/lib/saju/interactions";

export default function StemsInteractionView({ interactions }: { interactions: StemInteraction[] }) {
  if (interactions.length === 0) {
    return <p style={{ fontSize: 14, color: '#666' }}>발견된 천간 합/충이 없습니다. (None found)</p>;
  }

  return (
    <div className="space-y-2">
      {interactions.map((item, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 12px',
            borderRadius: 2,
            border: item.type === '합' ? '1px solid #5A8F5E' : '1px solid #8B3A3A',
            backgroundColor: item.type === '합' ? 'rgba(90,143,94,0.15)' : 'rgba(139,58,58,0.15)',
          }}
        >
          <span style={{
            fontSize: 12,
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: 2,
            backgroundColor: item.type === '합' ? '#5A8F5E' : '#8B3A3A',
            color: item.type === '합' ? '#D0E8D0' : '#F0C0C0',
          }}>
            {item.type}
          </span>
          <span style={{ fontSize: 14, fontFamily: "var(--font-noto-serif-kr)" }}>
            <span style={{ color: '#AAA' }}>{item.stem1.position}</span>
            <span style={{ color: '#F0F0F0', fontWeight: 700, marginLeft: 4 }}>{item.stem1.hanja}</span>
            <span style={{ color: '#555', margin: '0 8px' }}>—</span>
            <span style={{ color: '#AAA' }}>{item.stem2.position}</span>
            <span style={{ color: '#F0F0F0', fontWeight: 700, marginLeft: 4 }}>{item.stem2.hanja}</span>
          </span>
          {item.result && (
            <span style={{ fontSize: 12, color: '#888', marginLeft: 'auto' }}>→ {item.result}</span>
          )}
        </div>
      ))}
    </div>
  );
}
