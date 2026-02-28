"use client";

import { useState } from "react";
import { YongshinResult } from "@/lib/saju/yongshin";

const SIPSIN_LABELS: Record<string, { kr: string; hanja: string; color: string }> = {
  bikyeob:  { kr: '비겁', hanja: '比劫', color: '#6090B0' },
  inseong:  { kr: '인성', hanja: '印星', color: '#8FBF93' },
  siksang:  { kr: '식상', hanja: '食傷', color: '#BFA868' },
  jaeseong: { kr: '재성', hanja: '財星', color: '#C06060' },
  gwanseong:{ kr: '관성', hanja: '官星', color: '#A080C0' },
};

const SIPSIN_ORDER = ['bikyeob', 'inseong', 'siksang', 'jaeseong', 'gwanseong'] as const;

function StrengthBadge({ strength, score }: { strength: string; score: number }) {
  const isStrong = strength === '신강' || strength.includes('종');
  const isWeak = strength === '신약';
  const bgColor = isStrong ? '#8B3A3A' : isWeak ? '#2A4A6A' : '#8A7040';
  const textColor = isStrong ? '#C06060' : isWeak ? '#6090B0' : '#BFA868';

  return (
    <div className="flex items-center gap-3">
      <span style={{
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: 2,
        backgroundColor: bgColor,
        color: textColor,
        fontSize: 14,
        fontWeight: 700,
      }}>
        {strength}
      </span>
      <div className="flex items-center gap-2" style={{ flex: 1 }}>
        <div style={{ flex: 1, height: 6, backgroundColor: '#1A1A1A', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${score}%`,
            backgroundColor: textColor,
            borderRadius: 2,
            transition: 'width 0.5s',
          }} />
        </div>
        <span style={{ fontSize: 12, color: '#888', minWidth: 36, textAlign: 'right' }}>{score}/100</span>
      </div>
    </div>
  );
}

function DeukIndicator({ label, value, detail }: { label: string; value: boolean; detail: string }) {
  return (
    <div className="flex items-center gap-2" style={{ fontSize: 12 }}>
      <span style={{
        display: 'inline-block',
        width: 18,
        height: 18,
        borderRadius: 2,
        backgroundColor: value ? '#5A8F5E' : '#3A2020',
        color: value ? '#8FBF93' : '#804040',
        textAlign: 'center',
        lineHeight: '18px',
        fontSize: 10,
        fontWeight: 700,
      }}>
        {value ? 'O' : 'X'}
      </span>
      <span style={{ color: '#CCC', fontWeight: 500 }}>{label}</span>
      <span style={{ color: '#666' }}>{detail}</span>
    </div>
  );
}

function GodTag({ label, items, color }: { label: string; items: string[]; color: string }) {
  if (items.length === 0) return null;
  return (
    <div className="flex items-center gap-2" style={{ fontSize: 12 }}>
      <span style={{ color: '#888', minWidth: 28 }}>{label}</span>
      <div className="flex gap-1">
        {items.map((item, i) => (
          <span key={i} style={{
            padding: '2px 8px',
            borderRadius: 2,
            backgroundColor: color,
            color: '#F0F0F0',
            fontSize: 11,
            fontWeight: 600,
          }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function YongshinView({ ys }: { ys: YongshinResult }) {
  const [showPrompt, setShowPrompt] = useState(false);
  const dist = ys.sipsinDist;
  const maxDist = Math.max(dist.bikyeob, dist.inseong, dist.siksang, dist.jaeseong, dist.gwanseong, 1);

  // Find dominant sipsin
  const dominant = SIPSIN_ORDER.reduce((max, key) =>
    dist[key] > dist[max] ? key : max, SIPSIN_ORDER[0]);

  return (
    <div className="space-y-5">

      {/* 일간 분석 */}
      <div>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>일간 분석</div>
        <div style={{ fontSize: 13, color: '#CCC', marginBottom: 8 }}>
          <span style={{ fontFamily: "var(--font-noto-serif-kr)", fontSize: 18, fontWeight: 700, color: '#F0F0F0' }}>
            {ys.dmElement}
          </span>
          <span style={{ color: '#888', marginLeft: 8 }}>{ys.dmChar}</span>
        </div>

        <StrengthBadge strength={ys.strength} score={ys.strengthScore} />

        <div className="space-y-1.5" style={{ marginTop: 8 }}>
          <DeukIndicator label="득령" value={ys.deukryeong} detail={`월령 ${ys.wolStat} (×1.5)`} />
          <DeukIndicator label="득지" value={ys.deukji} detail={`일지 ${ys.dayBranchUnsong}`} />
          <DeukIndicator label="득세" value={ys.deukse} detail={`비겁+인성 ${(dist.bikyeob + dist.inseong).toFixed(1)} vs 식상+재관 ${(dist.siksang + dist.jaeseong + dist.gwanseong).toFixed(1)}`} />
        </div>

        {ys.jonggyeok && (
          <div style={{ marginTop: 8, padding: '6px 10px', borderRadius: 2, backgroundColor: 'rgba(160,128,192,0.15)', border: '1px solid #604080' }}>
            <span style={{ fontSize: 12, color: '#A080C0', fontWeight: 600 }}>특수격 {ys.jonggyeok.type}</span>
            <span style={{ fontSize: 11, color: '#888', marginLeft: 8 }}>{ys.jonggyeok.desc}</span>
          </div>
        )}
      </div>

      {/* 십신 분포 */}
      <div>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>십신 분포 (가중치 포함)</div>
        <div className="space-y-1.5">
          {SIPSIN_ORDER.map(key => {
            const info = SIPSIN_LABELS[key];
            const val = dist[key];
            const pct = (val / maxDist) * 100;
            const isDominant = key === dominant;
            return (
              <div key={key} className="flex items-center gap-2">
                <span style={{ fontSize: 11, color: info.color, width: 32, textAlign: 'right', fontWeight: isDominant ? 700 : 400 }}>
                  {info.kr}
                </span>
                <div style={{ flex: 1, height: 14, backgroundColor: '#1A1A1A', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    backgroundColor: info.color,
                    borderRadius: 2,
                    opacity: isDominant ? 1 : 0.6,
                    transition: 'width 0.5s',
                  }} />
                </div>
                <span style={{ fontSize: 11, color: '#888', width: 28, textAlign: 'right' }}>{val.toFixed(1)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 용신 체계 */}
      <div>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>용신 체계 (用神體系)</div>
        <div className="space-y-1.5">
          <GodTag label="용신" items={ys.yongshin} color="#2A4A6A" />
          <GodTag label="희신" items={ys.heesin} color="#3A5A3A" />
          <GodTag label="기신" items={ys.gishin} color="#5A2A2A" />
          <GodTag label="구신" items={ys.guishin} color="#4A3A2A" />
          {ys.hansin.length > 0 && <GodTag label="한신" items={ys.hansin} color="#3A3A3A" />}
        </div>
      </div>

      {/* 개운법 */}
      <div>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>용신 기반 개운법</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div style={{ padding: 10, borderRadius: 2, backgroundColor: '#1A1A1A', border: '1px solid #222222' }}>
            <div style={{ fontSize: 10, color: '#666', marginBottom: 4 }}>행운 색상</div>
            <div style={{ fontSize: 12, color: '#CCC' }}>{ys.colors.join(', ')}</div>
          </div>
          <div style={{ padding: 10, borderRadius: 2, backgroundColor: '#1A1A1A', border: '1px solid #222222' }}>
            <div style={{ fontSize: 10, color: '#666', marginBottom: 4 }}>행운 방향</div>
            <div style={{ fontSize: 12, color: '#CCC' }}>{ys.direction}</div>
          </div>
          <div style={{ padding: 10, borderRadius: 2, backgroundColor: '#1A1A1A', border: '1px solid #222222' }}>
            <div style={{ fontSize: 10, color: '#666', marginBottom: 4 }}>추천 음식</div>
            <div style={{ fontSize: 12, color: '#CCC' }}>{ys.foods.join(', ')}</div>
          </div>
          <div style={{ padding: 10, borderRadius: 2, backgroundColor: '#1A1A1A', border: '1px solid #222222' }}>
            <div style={{ fontSize: 10, color: '#666', marginBottom: 4 }}>추천 직업</div>
            <div style={{ fontSize: 12, color: '#CCC' }}>{ys.careers.slice(0, 3).join(', ')}</div>
          </div>
        </div>
      </div>

      {/* Prompt summary (collapsible) */}
      <div>
        <button
          onClick={() => setShowPrompt(!showPrompt)}
          style={{ fontSize: 11, color: '#555', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          {showPrompt ? '▾' : '▸'} AI 프롬프트 요약
        </button>
        {showPrompt && (
          <pre style={{
            marginTop: 8,
            padding: 12,
            borderRadius: 2,
            backgroundColor: '#0A0A0A',
            border: '1px solid #222222',
            fontSize: 10,
            color: '#888',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
            maxHeight: 300,
            overflow: 'auto',
          }}>
            {ys.promptSummary}
          </pre>
        )}
      </div>
    </div>
  );
}
