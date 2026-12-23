import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { SpotifyNowState } from './types';
import { demoSpotifyNow } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ChevronIcon, DotsIcon, HeartIcon, PlayIcon } from '../../components/TT';

export function SpotifyNowGenerator() {
  const [s, setS] = useState<SpotifyNowState>(() => demoSpotifyNow());
  const patch = (p: Partial<SpotifyNowState>) => setS((c) => ({ ...c, ...p }));

  const pct = (() => {
    const [cm, cs] = s.progress.split(':').map(Number);
    const [dm, ds] = s.duration.split(':').map(Number);
    const cur = (cm || 0) * 60 + (cs || 0);
    const dur = (dm || 1) * 60 + (ds || 0);
    return Math.min(100, Math.round((cur / Math.max(dur, 1)) * 100));
  })();

  return (
    <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-[#1db954]/50 via-[#121212] to-[#121212] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* header */}
      <div className="flex items-center justify-between px-4 pt-1">
        <ChevronIcon size={20} dir="down" />
        <div className="text-center leading-tight">
          <div className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-white/70">Sedang Memutar</div>
          <div className="text-[11px] font-bold">
            <Inline value={s.playlistName} onCommit={(v) => patch({ playlistName: v })} placeholder="Playlist" />
          </div>
        </div>
        <DotsIcon size={18} />
      </div>

      {/* album art */}
      <div className="mt-5 flex justify-center px-9">
        <div className="aspect-square w-full overflow-hidden rounded-md bg-gradient-to-br from-[#1db954] to-[#14833b] shadow-[0_20px_50px_-12px_rgba(0,0,0,.7)]">
          {s.albumArt ? (
            <img src={s.albumArt} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grain flex h-full w-full items-center justify-center text-[56px]"><AppGlyph glyph="🎧" /></div>
          )}
        </div>
      </div>

      {/* title row */}
      <div className="mt-5 flex items-start justify-between px-5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[21px] font-extrabold tracking-tight">
            <Inline value={s.trackName} onCommit={(v) => patch({ trackName: v })} placeholder="Judul lagu" />
          </div>
          <div className="mt-0.5 truncate text-[12.5px] text-white/65">
            <Inline value={s.artist} onCommit={(v) => patch({ artist: v })} placeholder="Artis" />
          </div>
        </div>
        <button onClick={() => patch({ liked: !s.liked })} className="mt-1.5 flex-none pl-3">
          <HeartIcon size={23} filled={s.liked} className={s.liked ? 'text-[#1db954]' : 'text-white/60'} />
        </button>
      </div>

      {/* progress bar */}
      <div className="mt-4 px-5">
        <div className="h-[3px] w-full rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[9px] font-medium tabular-nums text-white/55">
          <Inline value={s.progress} onCommit={(v) => patch({ progress: v })} placeholder="1:24" />
          <Inline value={s.duration} onCommit={(v) => patch({ duration: v })} placeholder="3:47" />
        </div>
      </div>

      {/* controls */}
      <div className="mt-2 flex items-center justify-between px-7">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" opacity=".85">
          <path d="M7 7h2v10H7V7Zm3.5 0 9 5-9 5V7Z" transform="scale(-1,1) translate(-24,0)" />
        </svg>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff">
          <path d="M6 5h2.5v14H6V5Zm12 0h-2.5v14H18V5Z" />
        </svg>
        <button className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-xl">
          <PlayIcon size={24} className="ml-0.5" />
        </button>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff">
          <path d="M6 5h2.5v14H6V5Zm12 0h-2.5v14H18V5Z" />
        </svg>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" opacity=".85">
          <path d="M7 7h2v10H7V7Zm3.5 0 9 5-9 5V7Z" />
        </svg>
      </div>

      {/* device row */}
      <div className="mt-auto flex items-center justify-between px-5 pb-7">
        <span className="flex items-center gap-1.5 text-[10px] text-white/60">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#1db954">
            <path d="M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 2v10h8V7H8Z" />
          </svg>
          <Inline value={s.deviceName} onCommit={(v) => patch({ deviceName: v })} placeholder="Perangkat" />
        </span>
        <span className="text-[14px]">⇄</span>
      </div>
    </div>
  );
}
