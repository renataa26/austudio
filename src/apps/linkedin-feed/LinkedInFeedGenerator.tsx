import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { LinkedInFeedState, LiPost } from './types';
import { demoLinkedInFeed } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { UserIcon, DotsIcon, HeartIcon, CommentIcon } from '../../components/TT';

function PostCard({
  p,
  onPatch,
}: {
  p: LiPost;
  onPatch: (id: string, patch: Partial<LiPost>) => void;
}) {
  return (
    <div className="border-b border-neutral-200 bg-white px-3 py-3">
      <div className="flex items-start gap-2.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0a66c2] to-[#004182] text-white">
          <UserIcon size={22} />
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[13px] font-bold text-[#000]">
            <Inline identity value={p.author} onCommit={(v) => onPatch(p.id, { author: v })} placeholder="Nama" />
          </div>
          <div className="text-[11px] text-neutral-600">
            <Inline value={p.role} onCommit={(v) => onPatch(p.id, { role: v })} placeholder="Pekerjaan" />
          </div>
          <div className="text-[10.5px] text-neutral-500">
            <Inline value={p.time} onCommit={(v) => onPatch(p.id, { time: v })} placeholder="2j" /> ·
          </div>
        </div>
        <DotsIcon size={17} className="text-neutral-500" />
      </div>
      <div className="mt-2 text-[12.5px] leading-relaxed text-[#000]">
        <Inline value={p.text} onCommit={(v) => onPatch(p.id, { text: v })} placeholder="Tulis post…" multiline />
      </div>
      <div className="mt-2.5 flex items-center gap-4 border-t border-neutral-200 pt-2 text-[11px] font-semibold text-neutral-600">
        <span className="flex items-center gap-1">
          <HeartIcon size={14} /> <Inline value={p.likes} onCommit={(v) => onPatch(p.id, { likes: v })} placeholder="0" />
        </span>
        <span className="flex items-center gap-1">
          <CommentIcon size={14} /> <Inline value={p.comments} onCommit={(v) => onPatch(p.id, { comments: v })} placeholder="0" />
        </span>
        <span className="flex items-center gap-1"><AppGlyph glyph="🔁" /> <Inline value={p.reposts} onCommit={(v) => onPatch(p.id, { reposts: v })} placeholder="0" /></span>
      </div>
    </div>
  );
}

export function LinkedInFeedGenerator() {
  const [s, setS] = useState<LinkedInFeedState>(() => demoLinkedInFeed());
  const patch = (p: Partial<LinkedInFeedState>) => setS((c) => ({ ...c, ...p }));
  const patchPost = (id: string, pp: Partial<LiPost>) =>
    setS((c) => ({ ...c, posts: c.posts.map((m) => (m.id === id ? { ...m, ...pp } : m)) }));

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f4f2ee] text-[#000]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* header */}
      <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-3 py-2">
        <span className="text-[18px] font-extrabold tracking-tight text-[#0a66c2]">LinkedIn</span>
        <div className="flex items-center gap-3 text-[#111]">
          <span className="text-[14px]"><AppGlyph glyph="💬" /></span>
          <span className="text-[14px]"><AppGlyph glyph="🔔" /></span>
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#0a66c2] to-[#004182]" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* post composer row */}
        <div className="mb-2 flex items-center gap-2.5 border-b border-neutral-200 bg-white px-3 py-3">
          <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#0a66c2] to-[#004182]" />
          <div className="flex-1 rounded-full border border-neutral-300 px-3 py-2 text-[12px] text-neutral-500">
            Mulai tulis post
          </div>
        </div>

        {/* sort row */}
        <div className="mb-2 px-3 text-[10.5px] text-neutral-500">
          Urutkan berdasarkan: <b className="text-[#0a66c2]">Terbaru</b>
        </div>

        {s.posts.map((p) => (
          <PostCard key={p.id} p={p} onPatch={patchPost} />
        ))}
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-neutral-200 bg-white px-3 pb-6 pt-2 text-[9.5px] text-neutral-500">
        <span className="flex flex-col items-center gap-0.5 text-[#0a66c2]"><AppGlyph glyph="🏠" /> Beranda</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="👥" /> Jaringan</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="➕" /> Posting</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="🔔" /> Notifikasi</span>
        <span className="flex flex-col items-center gap-0.5"><AppGlyph glyph="💼" /> Pekerjaan</span>
      </div>
    </div>
  );
}
