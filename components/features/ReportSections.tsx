"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import type { SectionMeta } from "@/lib/saju/report-sections";

interface ReportSection {
  id: string;
  prompt: string;
}

interface Props {
  sections: ReportSection[];
  meta: SectionMeta[];
  systemPrompt: string;
}

type SectionState = {
  content: string;
  loading: boolean;
  error: string | null;
};

function stripMarkdown(raw: string): string {
  let s = raw;
  // Remove heading markers
  s = s.replace(/^#{1,4}\s*/gm, '');
  // Bold **text** or __text__
  s = s.replace(/\*\*(.+?)\*\*/g, '【$1】');
  s = s.replace(/__(.+?)__/g, '【$1】');
  // Italic *text* or _text_
  s = s.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '$1');
  s = s.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, '$1');
  // Inline code
  s = s.replace(/`([^`]+)`/g, '$1');
  // Bullet markers
  s = s.replace(/^[-•]\s+/gm, '');
  // Numbered list markers (1. 2. etc)
  s = s.replace(/^\d+\.\s+/gm, '');
  // Horizontal rules
  s = s.replace(/^[-*_]{3,}\s*$/gm, '');
  return s.trim();
}

function formatText(text: string): ReactNode[] {
  const cleaned = stripMarkdown(text);
  const parts = cleaned.split(/(【[^】]+】)/g);
  const nodes: ReactNode[] = [];

  parts.forEach((part, i) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      nodes.push(
        <strong key={i} style={{ color: '#F0D060', fontWeight: 700 }}>
          {part.slice(1, -1)}
        </strong>
      );
    } else {
      part.split('\n').forEach((line, j) => {
        if (j > 0) nodes.push(<br key={`${i}-br-${j}`} />);
        if (line) nodes.push(<span key={`${i}-${j}`}>{line}</span>);
      });
    }
  });

  return nodes;
}

export default function ReportSections({ sections, meta, systemPrompt }: Props) {
  const [states, setStates] = useState<Record<string, SectionState>>({});
  const [headline, setHeadline] = useState<{ title: string; summary: string } | null>(null);
  const [started, setStarted] = useState(false);

  const loadSection = useCallback(async (section: ReportSection) => {
    setStates(prev => ({
      ...prev,
      [section.id]: { content: '', loading: true, error: null },
    }));

    const MAX_RETRIES = 2;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const res = await fetch('/api/interpret', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ systemPrompt, prompt: section.prompt }),
        });

        if (res.status === 429) {
          if (attempt < MAX_RETRIES) {
            await new Promise(r => setTimeout(r, (attempt + 1) * 8000));
            continue;
          }
          throw new Error('Rate limit exceeded. Please try again later.');
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errData.error || `HTTP ${res.status}`);
        }

        const { text } = await res.json();

        if (section.id === 'headline') {
          const cleaned = stripMarkdown(text);
          const lines = cleaned.split('\n').filter((l: string) => l.trim());
          let titleLine = '';
          const summaryParts: string[] = [];
          lines.forEach((l: string) => {
            if (l.startsWith('제목:')) titleLine = l.replace('제목:', '').trim();
            else if (l.startsWith('요약:')) summaryParts.push(l.replace('요약:', '').trim());
            else if (summaryParts.length > 0) summaryParts.push(l.trim());
          });
          setHeadline({
            title: titleLine || lines[0] || '',
            summary: summaryParts.join(' ') || lines.slice(1).join(' ') || cleaned,
          });
        }

        setStates(prev => ({
          ...prev,
          [section.id]: { content: text, loading: false, error: null },
        }));
        return; // success — exit retry loop
      } catch (err: unknown) {
        if (attempt === MAX_RETRIES) {
          const message = err instanceof Error ? err.message : 'Unknown error';
          setStates(prev => ({
            ...prev,
            [section.id]: { content: '', loading: false, error: message },
          }));
        }
      }
    }
  }, [systemPrompt]);

  useEffect(() => {
    if (started) return;
    setStarted(true);

    const loadAll = async () => {
      for (let i = 0; i < sections.length; i++) {
        await loadSection(sections[i]);
        // Delay between calls to avoid rate limiting (10k tokens/min)
        if (i < sections.length - 1) {
          await new Promise(r => setTimeout(r, 3000));
        }
      }
    };
    loadAll();
  }, [started, sections, loadSection]);

  const otherMeta = meta.filter(m => m.id !== 'headline');
  const otherSections = sections.filter(s => s.id !== 'headline');

  return (
    <div className="space-y-4">
      {/* Hero Title Card */}
      <div style={{
        padding: '24px 20px 20px',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        borderRadius: 2,
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -20, right: -20,
          width: 150, height: 150,
          background: 'radial-gradient(circle, rgba(255,180,50,0.15), transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          fontSize: 11, color: 'rgba(255,210,80,0.9)',
          letterSpacing: '0.15em', marginBottom: 10, fontWeight: 700,
        }}>
          ✦ 사주 핵심 요약
        </div>
        <div style={{
          fontSize: 18, fontWeight: 800, lineHeight: 1.5,
          color: '#fff', marginBottom: 12,
          letterSpacing: '-0.01em',
          opacity: headline ? 1 : 0.25,
          transition: 'opacity 0.7s ease',
          fontFamily: "var(--font-noto-serif-kr)",
        }}>
          {headline?.title || '분석 중...'}
        </div>
        <div style={{
          fontSize: 13, lineHeight: 1.75,
          color: 'rgba(255,255,255,0.8)',
          opacity: headline ? 1 : 0.25,
          transition: 'opacity 0.9s ease',
        }}>
          {headline ? formatText(headline.summary) : '\u00A0'}
        </div>
      </div>

      {/* Section Cards */}
      {otherMeta.map((m, idx) => {
        const section = otherSections[idx];
        if (!section) return null;
        const state = states[section.id];

        return (
          <SectionCard
            key={m.id}
            meta={m}
            state={state}
            onRetry={() => loadSection(section)}
          />
        );
      })}
    </div>
  );
}

function SectionCard({
  meta,
  state,
  onRetry,
}: {
  meta: SectionMeta;
  state?: SectionState;
  onRetry: () => void;
}) {
  const [open, setOpen] = useState(true);
  const isLoading = state?.loading;
  const hasContent = !!state?.content;
  const hasError = !!state?.error;

  return (
    <div style={{
      backgroundColor: '#111111',
      border: '1px solid #222222',
      borderRadius: 2,
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 16px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 18 }}>{meta.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#F0F0F0' }}>
            {meta.title}
          </div>
          <div style={{ fontSize: 11, color: '#666' }}>{meta.sub}</div>
        </div>
        {isLoading && (
          <span
            className="animate-spin"
            style={{
              display: 'inline-block',
              width: 16, height: 16,
              border: '2px solid #333',
              borderTopColor: meta.color,
              borderRadius: '50%',
            }}
          />
        )}
        <span style={{
          fontSize: 12, color: '#555',
          transition: 'transform 0.2s',
          transform: open ? 'rotate(0)' : 'rotate(-90deg)',
        }}>
          ▾
        </span>
      </button>

      {open && (
        <div style={{
          padding: '0 16px 16px',
          fontSize: 13,
          lineHeight: 1.8,
          color: '#CCC',
        }}>
          {isLoading && !hasContent && (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse"
                  style={{
                    height: 14,
                    backgroundColor: '#1A1A1A',
                    borderRadius: 2,
                    width: `${85 - i * 15}%`,
                  }}
                />
              ))}
            </div>
          )}
          {hasContent && state && (
            <div>{formatText(state.content)}</div>
          )}
          {hasError && state && (
            <div>
              <p style={{ color: '#C06060', fontSize: 12 }}>
                내용을 불러오지 못했습니다: {state.error}
              </p>
              <button
                onClick={onRetry}
                style={{
                  marginTop: 8,
                  padding: '4px 12px',
                  fontSize: 11,
                  color: '#888',
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #333',
                  borderRadius: 2,
                  cursor: 'pointer',
                }}
              >
                다시 시도
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
