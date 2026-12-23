import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { NetflixHomeState } from './types';
import { demoNetflixHome } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';

function Card({ item, onPatchTitle }: { item: { id: string; title: string; badge: string; image: string | null }; onPatchTitle: (id: string, t: string) => void }) {
  return (
    <div className="group/card w-[110px] shrink-0">
      <div className="relative aspect-video overflow-hidden rounded-md bg-gradient-to-br from-neutral-700 to-neutral-900">
        {item.image ? (
          <img src={item.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grain absolute inset-0" />
        )}
        {item.badge && (
          <span className="absolute left-1 top-1 rounded bg-[#e50914] px-1 py-[1px] text-[7.5px] font-bold text-white">
            {item.badge}
          </span>
        )}
        <div className="absolute inset-x-1 bottom-1 hidden rounded bg-black/70 px-1 group-hover/card:block">
          <input
            value={item.title}
            onChange={(e) => onPatchTitle(item.id, e.target.value)}
            className="w-full bg-transparent text-[8px] text-white outline-none"
            placeholder="judul"
          />
        </div>
      </div>
      <div className="mt-1 truncate text-[9.5px] text-neutral-300">{item.title}</div>
    </div>
  );
}

export function NetflixHomeGenerator() {
  const [s, setS] = useState<NetflixHomeState>(() => demoNetflixHome());
  const patch = (p: Partial<NetflixHomeState>) => setS((c) => ({ ...c, ...p }));
  const patchTitle = (id: string, title: string) =>
    setS((c) => ({
      ...c,
      rows: c.rows.map((r) => ({ ...r, items: r.items.map((it) => (it.id === id ? { ...it, title } : it)) })),
    }));

  return (
    <div className="absolute inset-0 flex flex-col bg-[#141414] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* NF top bar */}
      <div className="flex items-center justify-between px-3 pb-2 pt-1">
        <span className="text-[17px] font-black tracking-tight text-[#e50914]">NETFLIX</span>
        <div className="flex items-center gap-3">
          <span className="text-[13px]"><AppGlyph glyph="🔍" /></span>
          <div className="flex items-center gap-1.5">
            <div className="h-6 w-6 rounded bg-gradient-to-br from-[#e50914] to-[#b00610]" />
            <span className="text-[10px] text-neutral-300">▼</span>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* featured */}
        <div className="relative h-[300px] w-full overflow-hidden bg-gradient-to-t from-[#141414] via-[#3d0a0e] to-[#8b0d14]">
          {s.featuredImage && <img src={s.featuredImage} alt="" className="h-full w-full object-cover" />}
          <div className="grain absolute inset-0" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#141414] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <div className="mb-1 flex items-center gap-2 text-[9px] font-bold text-neutral-300">
              <span className="text-[#46d369]">{s.featuredMatch}</span>
              <span className="rounded border border-neutral-500 px-1">SERI</span>
            </div>
            <h1 className="text-[22px] font-extrabold leading-tight">
              <Inline value={s.featuredTitle} onCommit={(v) => patch({ featuredTitle: v })} placeholder="Judul featured…" />
            </h1>
            <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-neutral-300">
              <Inline value={s.featuredDesc} onCommit={(v) => patch({ featuredDesc: v })} placeholder="Deskripsi…" multiline />
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <button className="flex items-center gap-1 rounded bg-white px-4 py-1.5 text-[11px] font-bold text-black">
                <AppGlyph glyph="▶" /> Putar
              </button>
              <button className="rounded bg-neutral-600/70 px-3 py-1.5 text-[11px] font-semibold text-white">Info</button>
            </div>
          </div>
        </div>

        {/* rows */}
        {s.rows.map((row) => (
          <div key={row.id} className="mt-4">
            <h2 className="mb-2 px-3 text-[13px] font-bold">
              <Inline
                value={row.title}
                onCommit={(v) => setS((c) => ({ ...c, rows: c.rows.map((r) => (r.id === row.id ? { ...r, title: v } : r)) }))}
                placeholder="Judul baris"
              />
            </h2>
            <div className="flex gap-2 overflow-x-auto px-3 no-scrollbar">
              {row.items.map((it) => (
                <Card key={it.id} item={it} onPatchTitle={patchTitle} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-neutral-800 bg-[#141414] px-3 pb-6 pt-2 text-[9px] text-neutral-400">
        <span className="flex flex-col items-center gap-0.5 text-white"><AppGlyph glyph="🏠" /> Beranda</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="🎮" /> Baru & Populer</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="😄" /> Aku</span>
      </div>
    </div>
  );
}
