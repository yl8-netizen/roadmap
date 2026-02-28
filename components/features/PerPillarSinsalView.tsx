"use client";

interface Props {
  title: string;
  hanja?: string;
  data: Record<string, string[]>; // position → sinsal names
}

const POSITIONS = ['시', '일', '월', '년'];

export default function PerPillarSinsalView({ title, hanja, data }: Props) {
  const hasAny = POSITIONS.some(pos => data[pos]?.length > 0);
  if (!hasAny) return null;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[320px] grid grid-cols-4 gap-1">
        {POSITIONS.map(pos => {
          const items = data[pos] || [];
          return (
            <div key={pos} className="flex flex-col items-center gap-0.5 py-1.5">
              {items.length > 0 ? (
                items.map((name, i) => (
                  <div key={i} className="text-[10px] text-amber-400 leading-tight text-center">
                    {name}
                  </div>
                ))
              ) : (
                <div className="text-[10px] text-zinc-700">—</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
