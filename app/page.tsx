import BirthForm from "@/components/BirthForm";

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A0A', padding: '64px 16px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div className="inline-flex items-center gap-3 mb-4">
          <span style={{ fontSize: 36, fontFamily: "var(--font-noto-serif-kr)", color: '#F0F0F0' }}>
            四柱
          </span>
          <div style={{ height: 32, width: 1, backgroundColor: '#333' }} />
          <span style={{ fontSize: 36, fontFamily: "var(--font-noto-serif-kr)", color: '#F0F0F0' }}>
            大運
          </span>
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#F0F0F0', letterSpacing: '-0.01em' }}>
          사주 로드맵
        </h1>
        <p style={{ marginTop: 8, fontSize: 14, color: '#888' }}>
          사주팔자 · 대운 · 세운 · 오행 분석
        </p>
      </div>

      {/* Form Card */}
      <div style={{ width: '100%', maxWidth: 448, backgroundColor: '#111111', border: '1px solid #222222', borderRadius: 2, padding: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#DDD', marginBottom: 24 }}>
          생년월일시를 입력하세요
        </h2>
        <BirthForm />
      </div>

      {/* Footer note */}
      <p style={{ marginTop: 32, fontSize: 12, color: '#555', textAlign: 'center', maxWidth: 384 }}>
        절기(節氣) 기준 사주 계산 · 대운 방향은 성별에 따라 결정됩니다
      </p>
    </main>
  );
}
