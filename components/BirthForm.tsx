"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function BirthForm() {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [unknownTime, setUnknownTime] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    const params = new URLSearchParams({ date, gender });
    if (!unknownTime && time) params.set("time", time);
    router.push(`/result?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Date */}
      <div className="space-y-2">
        <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#CCC' }}>
          생년월일 <span style={{ color: '#666', fontWeight: 400 }}>(Date of Birth)</span>
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          min="1900-01-01"
          max="2100-12-31"
          style={{
            width: '100%',
            backgroundColor: '#0A0A0A',
            border: '1px solid #333',
            borderRadius: 2,
            padding: '12px 16px',
            color: '#F0F0F0',
            fontSize: 14,
            colorScheme: 'dark',
          }}
        />
      </div>

      {/* Time */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#CCC' }}>
            출생 시간 <span style={{ color: '#666', fontWeight: 400 }}>(Time of Birth)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: 14, color: '#888' }}>
            <input
              type="checkbox"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              style={{ accentColor: '#6090B0' }}
            />
            시간 모름
          </label>
        </div>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          disabled={unknownTime}
          style={{
            width: '100%',
            backgroundColor: '#0A0A0A',
            border: '1px solid #333',
            borderRadius: 2,
            padding: '12px 16px',
            color: '#F0F0F0',
            fontSize: 14,
            colorScheme: 'dark',
            opacity: unknownTime ? 0.4 : 1,
            cursor: unknownTime ? 'not-allowed' : 'text',
          }}
        />
        {unknownTime && (
          <p style={{ fontSize: 12, color: '#666' }}>시주(時柱)는 계산에서 제외됩니다.</p>
        )}
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#CCC' }}>
          성별 <span style={{ color: '#666', fontWeight: 400 }}>(Gender)</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "male", label: "남성 (Male)", icon: "♂" },
            { value: "female", label: "여성 (Female)", icon: "♀" },
          ].map(({ value, label, icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setGender(value as "male" | "female")}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 0',
                borderRadius: 2,
                border: gender === value ? '1px solid #6090B0' : '1px solid #333',
                fontSize: 14,
                fontWeight: 500,
                backgroundColor: gender === value ? '#1A2A3A' : '#0A0A0A',
                color: gender === value ? '#F0F0F0' : '#888',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <span style={{ fontSize: 18 }}>{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={!date}
        className="w-full"
        style={{
          backgroundColor: '#2A4A6A',
          color: '#F0F0F0',
          fontWeight: 500,
          padding: '12px 0',
          borderRadius: 2,
          border: '1px solid #3A5A7A',
          opacity: !date ? 0.4 : 1,
          cursor: !date ? 'not-allowed' : 'pointer',
        }}
      >
        사주 분석하기 →
      </Button>
    </form>
  );
}
