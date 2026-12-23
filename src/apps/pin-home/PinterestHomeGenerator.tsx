import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { PinterestHomeState } from './types';
import { demoPinterestHome, pinGrad } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';

export function PinterestHomeGenerator() {
  const [s, setS] = useState<PinterestHomeState>(() => demoPinterestHome());
  const patchTitle = (id: string, title: string) =>
    setS((c) => ({ ...c, items: c.items.map((it) => (it.id === id ? { ...it, title } : it)) }));

  const cols = [s.items.filter((_, i) => i % 2 === 0), s.items.filter((_, i) => i % 2 === 1)];

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* header */}
      <div className="flex items-center justify-between px-3 pb-2 pt-1">
        <span className="text-[19px] font-extrabold tracking-tight text-[#e60023]">Pinterest</span>
        <div className="flex items-center gap-3 text-[#111]">
          <span className="text-[15px]"><AppGlyph glyph="🔍" /></span>
          <span className="text-[15px]"><AppGlyph glyph="💬" /></span>
        </div>
      </div>

      {/* categories */}
      <div className="flex gap-2 overflow-x-auto px-3 pb-2 no-scrollbar">
        {['Semua', 'AU', 'Design', 'Food', 'Outfit'].map((c, i) => (
          <span
            key={c}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
              i === 0 ? 'bg-[#111] text-white' : 'bg-neutral-100 text-neutral-700'
            }`}
          >
            {c}
          </span>
        ))}
      </div>

      {/* masonry grid */}
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-2 pb-6">
        <h1 className="px-1 pb-2 text-[22px] font-extrabold">
          <Inline value={s.title} onCommit={(v) => setS((c) => ({ ...c, title: v }))} placeholder="Judul feed" />
        </h1>
        <div className="flex gap-2">
          {cols.map((col, ci) => (
            <div key={ci} className="flex flex-1 flex-col gap-2">
              {col.map((it, i) => (
                <div key={it.id} className="group/pin">
                  <div
                    className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${pinGrad(ci * 4 + i)}`}
                    style={{ height: it.height }}
                  >
                    {it.image ? (
                      <img src={it.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grain absolute inset-0" />
                    )}
                    <div className="absolute inset-x-1 bottom-1 hidden rounded-lg bg-white/90 px-1.5 py-1 group-hover/pin:block">
                      <input
                        value={it.title}
                        onChange={(e) => patchTitle(it.id, e.target.value)}
                        className="w-full bg-transparent text-[9px] text-[#111] outline-none"
                        placeholder="judul pin"
                      />
                    </div>
                  </div>
                  <div className="mt-1 line-clamp-2 px-1 text-[10px] font-semibold text-[#211922]">{it.title}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-neutral-200 bg-white px-3 pb-6 pt-2 text-[10px] text-neutral-500">
        <span className="flex flex-col items-center gap-0.5 text-[#e60023]"><AppGlyph glyph="🏠" /> Beranda</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="🔍" /> Cari</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="➕" /> Buat</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="📥" /> Unduhan</span>
      </div>
    </div>
  );
}
