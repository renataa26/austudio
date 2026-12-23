import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { YtComment, YtVideoState } from './types';
import { demoYtVideo } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import {
  ArrowLeftIcon,
  DotsIcon,
  PlayIcon,
  UserIcon,
  VerifiedBadge,
  ShareIcon,
  BookmarkIcon,
} from '../../components/TT';

function YtAvatar({ src, size = 36 }: { src: string | null; size?: number }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-full bg-neutral-300" style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-neutral-400">
          <UserIcon size={size * 0.55} />
        </div>
      )}
    </div>
  );
}

export function YtVideoGenerator() {
  const [v, setV] = useState<YtVideoState>(() => demoYtVideo());
  const patch = (p: Partial<YtVideoState>) => setV((c) => ({ ...c, ...p }));
  const patchComment = (id: string, cp: Partial<YtComment>) =>
    setV((c) => ({ ...c, comments: c.comments.map((m) => (m.id === id ? { ...m, ...cp } : m)) }));

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#0f0f0f]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* YT top bar */}
      <div className="flex items-center justify-between px-3 py-2">
        <span className="flex items-center gap-1">
          <span className="flex h-[18px] w-[26px] items-center justify-center rounded bg-[#ff0000]">
            <span className="ml-[1px] block h-0 w-0 border-y-[4px] border-l-[7px] border-y-transparent border-l-white" />
          </span>
          <span className="text-[14px] font-semibold tracking-tight">YouTube</span>
        </span>
        <span className="text-[13px]"><AppGlyph glyph="🔍" /></span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* video player */}
        <div className="relative aspect-video w-full bg-gradient-to-br from-neutral-800 to-black">
          {v.image ? (
            <img src={v.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grain absolute inset-0" />
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/50 backdrop-blur">
              <PlayIcon size={22} className="ml-0.5 text-white" />
            </div>
          </div>
          <div className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1 py-0.5 text-[10px] font-semibold text-white">
            <Inline value={v.duration} onCommit={(val) => patch({ duration: val })} placeholder="12:34" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/30">
            <div className="h-full w-1/3 bg-[#ff0000]" />
          </div>
        </div>

        {/* video info */}
        <div className="px-3 pt-2.5">
          <h1 className="text-[15px] font-semibold leading-snug">
            <Inline value={v.title} onCommit={(val) => patch({ title: val })} placeholder="Judul video…" multiline />
          </h1>
          <div className="mt-0.5 text-[11.5px] text-neutral-600">
            <Inline value={v.views} onCommit={(val) => patch({ views: val })} placeholder="89.2K" /> tayangan ·{' '}
            <Inline value={v.timeAgo} onCommit={(val) => patch({ timeAgo: val })} placeholder="2 hari lalu" />
          </div>

          {/* channel row */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <YtAvatar src={v.channelAvatar} size={34} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1 text-[12.5px] font-semibold">
                <span className="truncate">
                  <Inline value={v.channelName} onCommit={(val) => patch({ channelName: val })} placeholder="Nama channel" />
                </span>
                {v.verified && <VerifiedBadge size={11} />}
              </div>
              <div className="text-[10.5px] text-neutral-600">
                <Inline value={v.subscribers} onCommit={(val) => patch({ subscribers: val })} placeholder="45.1K" /> subscriber
              </div>
            </div>
            <button className="rounded-full bg-black px-4 py-1.5 text-[12px] font-semibold text-white">Subscribe</button>
          </div>

          {/* description */}
          <div className="mt-2.5 rounded-xl bg-neutral-100 px-3 py-2 text-[11.5px] leading-snug">
            <Inline value={v.description} onCommit={(val) => patch({ description: val })} placeholder="Deskripsi…" multiline />
          </div>

          {/* action row */}
          <div className="mt-2.5 flex items-center gap-4 text-[11.5px] font-semibold">
            <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1.5">
              <AppGlyph glyph="👍" /> <Inline value={v.likes} onCommit={(val) => patch({ likes: val })} placeholder="12K" />
              <span className="mx-1 text-neutral-300">|</span> <AppGlyph glyph="👎" /> <Inline value={v.dislikes} onCommit={(val) => patch({ dislikes: val })} placeholder="89" />
            </span>
            <span className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1.5">
              <ShareIcon size={13} /> Bagikan
            </span>
            <span className="flex items-center rounded-full bg-neutral-100 px-2.5 py-1.5">
              <BookmarkIcon size={13} />
            </span>
          </div>

          {/* comments */}
          <div className="mt-3 border-t border-neutral-200 pt-2">
            <div className="mb-1.5 flex items-center gap-3 text-[12px] font-semibold">
              Komentar <span className="text-neutral-500">{v.comments.length}</span>
            </div>
            {v.comments.map((c) => (
              <div key={c.id} className="flex gap-2.5 py-1.5">
                <YtAvatar src={c.avatar} size={28} />
                <div className="min-w-0 flex-1">
                  <div className="text-[10.5px] text-neutral-600">
                    <Inline value={c.username} onCommit={(val) => patchComment(c.id, { username: val })} placeholder="@username" /> ·{' '}
                    <Inline value={c.time} onCommit={(val) => patchComment(c.id, { time: val })} placeholder="2 hari" />
                  </div>
                  <div className="text-[12px] leading-snug">
                    <Inline value={c.text} onCommit={(val) => patchComment(c.id, { text: val })} placeholder="tulis komentar…" multiline />
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-neutral-500">
                    <AppGlyph glyph="👍" /> <Inline value={c.likes} onCommit={(val) => patchComment(c.id, { likes: val })} placeholder="0" /> <AppGlyph glyph="👎" /> Balas
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-neutral-200 bg-white px-3 pb-6 pt-2 text-[10px] text-neutral-600">
        <span className="flex flex-col items-center gap-0.5 text-black"><PlayIcon size={19} /> Beranda</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="▶️" /> Shorts</span>
        <span className="flex flex-col items-center gap-0.5 text-[19px]">＋</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="📥" /> Subscription</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="👤" /> Anda</span>
      </div>
    </div>
  );
}
