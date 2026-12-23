import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { YtShortsState } from './types';
import { demoYtShorts } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { HeartIcon, CommentIcon, ShareIcon, BookmarkIcon, DotsIcon, PlayIcon, MusicIcon, UserIcon } from '../../components/TT';

export function YtShortsGenerator() {
  const [s, setS] = useState<YtShortsState>(() => demoYtShorts());
  const patch = (p: Partial<YtShortsState>) => setS((c) => ({ ...c, ...p }));

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      {/* short visual */}
      <div className="absolute inset-0">
        {s.image ? (
          <img src={s.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grain relative h-full w-full overflow-hidden bg-gradient-to-br from-[#ff0000]/60 via-[#8b0000] to-black">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      </div>

      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* shorts header */}
      <div className="relative z-30 flex items-center justify-between px-3">
        <span className="text-[16px] font-bold">Shorts</span>
        <span className="text-[15px]"><AppGlyph glyph="🔍" /></span>
      </div>

      <div className="relative z-30 mt-auto flex items-end justify-between px-3 pb-4">
        <div className="flex max-w-[250px] flex-col gap-2 pl-0.5">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 overflow-hidden rounded-full bg-neutral-700">
              {s.channelAvatar ? (
                <img src={s.channelAvatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white"><UserIcon size={15} /></div>
              )}
            </div>
            <span className="text-[12px] font-semibold">
              <Inline identity value={s.channelName} onCommit={(v) => patch({ channelName: v })} placeholder="channel" />
            </span>
            <button
              onClick={() => patch({ subscribed: !s.subscribed })}
              className={`rounded-full px-2.5 py-[3px] text-[10.5px] font-semibold ${
                s.subscribed ? 'bg-white/20 text-white' : 'bg-white text-black'
              }`}
            >
              {s.subscribed ? 'Disubscribe' : 'Subscribe'}
            </button>
          </div>
          <div className="text-[12px] leading-snug text-white/95">
            <Inline value={s.title} onCommit={(v) => patch({ title: v })} placeholder="Judul shorts…" multiline />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-white/90">
            <MusicIcon size={11} />
            <Inline value={s.sound} onCommit={(v) => patch({ sound: v })} placeholder="original sound" />
          </div>
        </div>

        {/* right rail */}
        <div className="flex w-[46px] flex-col items-center gap-[14px] pb-1">
          <button className="flex flex-col items-center gap-1">
            <HeartIcon size={26} />
            <span className="text-[10px] font-semibold">
              <Inline value={s.likes} onCommit={(v) => patch({ likes: v })} placeholder="12K" />
            </span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <CommentIcon size={25} />
            <span className="text-[10px] font-semibold">
              <Inline value={s.comments} onCommit={(v) => patch({ comments: v })} placeholder="842" />
            </span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <ShareIcon size={24} />
            <span className="text-[10px] font-semibold">
              <Inline value={s.shares} onCommit={(v) => patch({ shares: v })} placeholder="312" />
            </span>
          </button>
          <BookmarkIcon size={22} />
          <DotsIcon size={19} />
          <div className="mt-1 flex h-[38px] w-[38px] items-center justify-center rounded-lg bg-gradient-to-br from-[#ff0000] to-[#cc0000] ring-2 ring-white/30">
            <PlayIcon size={15} className="ml-0.5 text-white" />
          </div>
        </div>
      </div>

      {/* bottom nav */}
      <div className="relative z-30 flex items-center justify-around border-t border-white/10 bg-black/85 px-3 pb-6 pt-2 text-[10px] text-white/80">
        <span className="flex flex-col items-center gap-0.5 text-white"><PlayIcon size={18} /> Beranda</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="▶️" /> Shorts</span>
        <span className="flex flex-col items-center gap-0.5 text-[19px]">＋</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="📥" /> Subscription</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="👤" /> Anda</span>
      </div>
    </div>
  );
}
