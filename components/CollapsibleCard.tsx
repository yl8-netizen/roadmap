"use client";

import { useState } from "react";

interface Props {
  title: string;
  hanja?: string;
  subtitle: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function CollapsibleCard({ title, hanja, subtitle, children, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left transition-colors"
        style={{ padding: '16px 20px' }}
      >
        <div className="flex items-baseline gap-2">
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#F0F0F0' }}>{title}</h2>
          {hanja && (
            <span style={{ fontSize: 14, color: '#666', fontFamily: "var(--font-noto-serif-kr)" }}>
              {hanja}
            </span>
          )}
          <span style={{ fontSize: 12, color: '#555' }}>{subtitle}</span>
        </div>
        <span style={{ color: '#666', transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>
          ▾
        </span>
      </button>
      {open && (
        <div style={{ padding: '16px 20px 20px', borderTop: '1px solid #222222' }}>
          {children}
        </div>
      )}
    </div>
  );
}
