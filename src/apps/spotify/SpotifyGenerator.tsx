import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { SpotifyState } from './types';
import { demoSpotify } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { HeartIcon, DotsIcon, ChevronIcon, PlayIcon, UserIcon } from '../../components/TT';

export function SpotifyGenerator() {
  const [s, setS] = useState<SpotifyState>(() => demoSpotify());
  const patch = (p: Partial<SpotifyState>) => setS((c) => ({ ...c, ...p }));

  const pct = (() => {
    const [cm, cs] = s.progress.split(':').map(Number);
    const [dm, ds] = s.duration.split(':').map(Number);
    const cur = (cm || 0) * 60 + (cs || 0);
    const dur = (dm || 1) * 60 + (ds || 0);
    return Math.min(100, Math.round((cur / Math.max(dur, 1)) * 100));
  })();

  return (
    <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-[#1db954]/40 via-[#121212] to-[#121212] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-1">
        <ChevronIcon size={20} dir="down" />
        <div className="text-center leading-tight">
          <div className="text-[9px] uppercase tracking-widest text-white/70">Now Playing</div>
          <div className="text-[11px] font-semibold">
            <Inline value={s.album} onCommit={(v) => patch({ album: v })} placeholder="Album" />
          </div>
        </div>
        <DotsIcon size={18} />
      </div>

      {/* album art */}
      <div className="relative z-10 mt-6 flex justify-center px-10">
        <div className="aspect-square w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#1db954] to-[#14833b] shadow-2xl">
          {s.albumArt ? (
            <img src={s.albumArt} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grain flex h-full w-full items-center justify-center">
              <span className="text-[52px]"><AppGlyph glyph="🎧" /></span>
            </div>
          )}
        </div>
      </div>

      {/* track info */}
      <div className="relative z-10 mt-6 flex items-start justify-between px-6">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[21px] font-bold">
            <Inline value={s.trackName} onCommit={(v) => patch({ trackName: v })} placeholder="Judul lagu" />
          </div>
          <div className="mt-0.5 truncate text-[13px] text-white/70">
            <Inline value={s.artist} onCommit={(v) => patch({ artist: v })} placeholder="Artis" />
          </div>
        </div>
        <button onClick={() => patch({ liked: !s.liked })} className="mt-1 shrink-0 pl-3">
          <HeartIcon size={24} filled={s.liked} className={s.liked ? 'text-[#1db954]' : 'text-white/60'} />
        </button>
      </div>

      {/* progress */}
      <div className="relative z-10 mt-4 px-6">
        <div className="h-[3.5px] w-full rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[9.5px] tabular-nums text-white/60">
          <Inline value={s.progress} onCommit={(v) => patch({ progress: v })} placeholder="1:24" />
          <Inline value={s.duration} onCommit={(v) => patch({ duration: v })} placeholder="3:47" />
        </div>
      </div>

      {/* controls */}
      <div className="relative z-10 mt-3 flex items-center justify-between px-8">
        <span className="text-[15px]"><AppGlyph glyph="🔀" /></span>
        <span className="text-[24px]"><AppGlyph glyph="⏮" /></span>
        <button className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black">
          <PlayIcon size={22} className="ml-0.5" />
        </button>
        <span className="text-[24px]"><AppGlyph glyph="⏭" /></span>
        <span className="text-[15px]"><AppGlyph glyph="🔁" /></span>
      </div>

      {/* bottom */}
      <div className="relative z-10 mt-auto flex items-center justify-between px-5 pb-6">
        <span className="text-[11px] text-white/60">Berikutnya: <Inline value={s.queueNext} onCommit={(v) => patch({ queueNext: v })} placeholder="judul" /></span>
        <span className="text-[13px]">☰</span>
      </div>
    </div>
  );
}
