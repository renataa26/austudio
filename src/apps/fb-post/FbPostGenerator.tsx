import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { FbComment, FbPostState } from './types';
import { demoFbPost } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { CommentIcon, HeartIcon, ShareIcon, DotsIcon, UserIcon } from '../../components/TT';

function FbAvatar({ src, size = 40 }: { src: string | null; size?: number }) {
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

export function FbPostGenerator() {
  const [p, setP] = useState<FbPostState>(() => demoFbPost());
  const patch = (pp: Partial<FbPostState>) => setP((c) => ({ ...c, ...pp }));
  const patchComment = (id: string, cp: Partial<FbComment>) =>
    setP((c) => ({ ...c, comments: c.comments.map((m) => (m.id === id ? { ...m, ...cp } : m)) }));

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f0f2f5] text-[#050505]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* FB header */}
      <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-3 py-2">
        <span className="text-[20px] font-bold text-[#1877f2]">facebook</span>
        <div className="flex gap-2 text-neutral-600">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-[13px]"><AppGlyph glyph="🔔" /></span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-[13px]"><AppGlyph glyph="💬" /></span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* post card */}
        <div className="bg-white">
          {/* post header */}
          <div className="flex items-center gap-2.5 px-3 py-2.5">
            <FbAvatar src={p.avatar} size={38} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13px] font-semibold">
                <Inline identity value={p.displayName} onCommit={(v) => patch({ displayName: v })} placeholder="Nama" />
              </div>
              <div className="flex items-center gap-1 text-[10.5px] text-neutral-500">
                <Inline value={p.time} onCommit={(v) => patch({ time: v })} placeholder="2j" />
                <span>·</span>
                <span><AppGlyph glyph="🌐" /></span>
              </div>
            </div>
            <DotsIcon size={18} />
          </div>

          {/* post text */}
          <div className="px-3 pb-2.5 text-[13.5px] leading-snug">
            <Inline value={p.text} onCommit={(v) => patch({ text: v })} placeholder="Tulis sesuatu…" multiline />
          </div>

          {/* post image */}
          {p.image ? (
            <img src={p.image} alt="" className="max-h-[360px] w-full object-cover" />
          ) : (
            <div className="flex h-[240px] w-full items-center justify-center bg-gradient-to-br from-[#1877f2]/20 to-[#1877f2]/40">
              <span className="rounded-full bg-white/60 px-3 py-1 text-[11px] font-semibold text-[#1877f2]">
                Upload gambar di panel editor
              </span>
            </div>
          )}

          {/* counts */}
          <div className="flex items-center justify-between px-3 py-2 text-[12px] text-neutral-500">
            <span className="flex items-center gap-1">
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#1877f2] text-[10px] text-white"><AppGlyph glyph="👍" /></span>
              <Inline value={p.likes} onCommit={(v) => patch({ likes: v })} placeholder="12.4K" />
            </span>
            <span className="flex gap-3">
              <span><Inline value={p.commentsCount} onCommit={(v) => patch({ commentsCount: v })} placeholder="842" /> komentar</span>
              <span><Inline value={p.shares} onCommit={(v) => patch({ shares: v })} placeholder="312" /> dibagikan</span>
            </span>
          </div>

          {/* action buttons */}
          <div className="mx-3 flex items-center justify-around border-y border-neutral-200 py-1.5 text-[12.5px] font-semibold text-neutral-600">
            <span className="flex items-center gap-1.5"><span className="text-[15px]"><AppGlyph glyph="👍" /></span> Suka</span>
            <span className="flex items-center gap-1.5"><CommentIcon size={16} /> Komentar</span>
            <span className="flex items-center gap-1.5"><span className="text-[15px]"><AppGlyph glyph="↪️" /></span> Bagikan</span>
          </div>

          {/* comments */}
          <div className="space-y-2 px-3 py-2">
            {p.comments.map((c) => (
              <div key={c.id} className="flex gap-2">
                <FbAvatar src={c.avatar} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl bg-[#f0f2f5] px-2.5 py-1.5">
                    <div className="text-[11.5px] font-semibold">
                      <Inline value={c.username} onCommit={(v) => patchComment(c.id, { username: v })} placeholder="Nama" />
                    </div>
                    <div className="text-[12px] leading-snug">
                      <Inline value={c.text} onCommit={(v) => patchComment(c.id, { text: v })} placeholder="tulis komentar…" multiline />
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-3 pl-2 text-[10px] text-neutral-500">
                    <span><Inline value={c.time} onCommit={(v) => patchComment(c.id, { time: v })} placeholder="1j" /></span>
                    <span>Suka</span>
                    <span>Balas</span>
                    <span className="ml-auto flex items-center gap-1">
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1877f2] text-[8px] text-white"><AppGlyph glyph="👍" /></span>
                      <Inline value={c.likes} onCommit={(v) => patchComment(c.id, { likes: v })} placeholder="0" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
