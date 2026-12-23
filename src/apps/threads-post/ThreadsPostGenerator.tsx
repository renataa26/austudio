import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { ThreadsPostState } from './types';
import { demoThreadsPost } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { HeartIcon, CommentIcon, ShareIcon, DotsIcon, UserIcon } from '../../components/TT';

export function ThreadsPostGenerator() {
  const [s, setS] = useState<ThreadsPostState>(() => demoThreadsPost());
  const patch = (p: Partial<ThreadsPostState>) => setS((c) => ({ ...c, ...p }));

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* Threads logo header */}
      <div className="flex items-center justify-center border-b border-white/10 px-3 py-2.5">
        <span className="text-[19px] font-black">@</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-3.5 pb-4">
        {/* post */}
        <div className="flex gap-2.5 pt-3">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-neutral-600 to-neutral-800">
            <div className="flex h-full w-full items-center justify-center text-white">
              <UserIcon size={18} />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold">
                <Inline identity value={s.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
              </span>
              {s.verified && (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#0095f6">
                  <path d="M12 1.5 15 4l3.9.3.3 3.9L22 12l-2.8 3.8-.3 3.9-3.9.3L12 22.5l-3-2.5-3.9-.3-.3-3.9L2 12l2.8-3.8.3-3.9L9 4l3-2.5Z" />
                  <path d="m10.7 14.6-2.3-2.3-1.1 1.1 3.4 3.4 6-6-1.1-1.1-4.9 4.9Z" fill="#fff" />
                </svg>
              )}
              <span className="ml-auto flex items-center gap-2 text-[12px] text-neutral-400">
                <span>
                  <Inline value={s.time} onCommit={(v) => patch({ time: v })} placeholder="2j" />
                </span>
                <DotsIcon size={15} />
              </span>
            </div>
            <div className="mt-1.5 text-[14px] leading-relaxed text-white">
              <Inline value={s.text} onCommit={(v) => patch({ text: v })} placeholder="Tulis thread…" multiline />
            </div>
            {s.image && <img src={s.image} alt="" className="mt-2 max-h-[260px] w-full rounded-xl object-cover" />}
            <div className="mt-3 flex items-center gap-5">
              <HeartIcon size={20} />
              <CommentIcon size={19} />
              <ShareIcon size={18} />
            </div>
            <div className="mt-2 flex items-center gap-4 text-[12px] text-neutral-400">
              <span className="font-semibold text-white">
                <Inline value={s.likes} onCommit={(v) => patch({ likes: v })} placeholder="0" />
              </span>
              <span>
                <Inline value={s.replies} onCommit={(v) => patch({ replies: v })} placeholder="0" /> balasan
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 pt-3 text-[11px] text-neutral-500">
          1 balasan lainnya
        </div>
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-white/10 bg-black px-3 pb-6 pt-2 text-[19px] text-white">
        <span><AppGlyph glyph="🏠" /></span>
        <span><AppGlyph glyph="🔍" /></span>
        <span><AppGlyph glyph="✏️" /></span>
        <span><AppGlyph glyph="❤️" /></span>
        <span className="h-5 w-5 rounded-full bg-gradient-to-br from-neutral-600 to-neutral-800" />
      </div>
    </div>
  );
}
