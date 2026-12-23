import { useState } from 'react';
import type { XComment, XTweetState } from './types';
import { demoTweet, newXComment } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import {
  ArrowLeftIcon,
  CommentIcon,
  HeartIcon,
  ShareIcon,
  VerifiedBadge,
  DotsIcon,
  MusicIcon,
} from '../../components/TT';

function XAvatar({ src, size = 40 }: { src: string | null; size?: number }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-full bg-neutral-300" style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-neutral-200 text-[13px] font-bold text-neutral-500">?</div>
      )}
    </div>
  );
}

function XIcon({ d, size = 18, filled = false }: { d: string; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8}>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const RETWEET_PATH = 'M4.5 9.5 8 6l3.5 3.5M8 6v9a2 2 0 0 0 2 2h4M19.5 14.5 16 18l-3.5-3.5M16 18V9a2 2 0 0 0-2-2h-4';
const REPLY_PATH = 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z';
const STAT_PATH = 'M18.9 3H21l-6.8 7.8L22 21h-6.3l-4.9-6.4L4.5 21H3l7.3-8.3L2 3h6.4l4.4 5.9L18.9 3Zm-1.1 16.1h1.7L7.1 4.8H5.3L17.8 19.1Z';
const BOOKMARK_PATH = 'M6 3.5h12c.6 0 1 .4 1 1v16l-7-4.4-7 4.4v-16c0-.6.4-1 1-1Z';

function CommentRow({
  c,
  onPatch,
  onRemove,
}: {
  c: XComment;
  onPatch: (id: string, patch: Partial<XComment>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="group/cmt flex gap-2.5 border-b border-neutral-100 px-3 py-2.5">
      <XAvatar src={c.avatar} size={34} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 text-[12.5px] leading-tight">
          <span className="font-bold text-neutral-900">
            <Inline value={c.username} onCommit={(v) => onPatch(c.id, { username: v })} placeholder="Nama" />
          </span>
          <span className="text-neutral-500">
            @<Inline value={c.handle} onCommit={(v) => onPatch(c.id, { handle: v })} placeholder="username" />
          </span>
          <span className="text-neutral-500">·</span>
          <span className="text-neutral-500">
            <Inline value={c.time} onCommit={(v) => onPatch(c.id, { time: v })} placeholder="1j" />
          </span>
        </div>
        <div className="mt-0.5 text-[13px] leading-snug text-neutral-900">
          <Inline value={c.text} onCommit={(v) => onPatch(c.id, { text: v })} placeholder="tulis balasan…" multiline />
        </div>
        <div className="mt-1.5 flex items-center gap-8 text-neutral-500">
          <span className="flex items-center gap-1 text-[11px]">
            <XIcon d={REPLY_PATH} size={14} />
            <Inline value={c.retweets} onCommit={(v) => onPatch(c.id, { retweets: v })} placeholder="0" />
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <HeartIcon size={14} />
            <Inline value={c.likes} onCommit={(v) => onPatch(c.id, { likes: v })} placeholder="0" />
          </span>
        </div>
      </div>
      <button
        onClick={() => onRemove(c.id)}
        className="hidden h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#e11d48] text-white group-hover/cmt:flex"
        aria-label="hapus"
        title="Hapus"
      >
        <span className="text-[9px] leading-none">×</span>
      </button>
    </div>
  );
}

export function XTweetGenerator() {
  const [tweet, setTweet] = useState<XTweetState>(() => demoTweet());

  const patch = (p: Partial<XTweetState>) => setTweet((c) => ({ ...c, ...p }));
  const patchComment = (id: string, p: Partial<XComment>) =>
    setTweet((c) => ({ ...c, comments: c.comments.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeComment = (id: string) =>
    setTweet((c) => ({ ...c, comments: c.comments.filter((m) => m.id !== id) }));
  const addComment = () => setTweet((c) => ({ ...c, comments: [...c.comments, newXComment()] }));

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-neutral-900">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* X header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2.5">
        <ArrowLeftIcon size={20} />
        <span className="text-[16px] font-bold">Post</span>
        <DotsIcon size={18} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* tweet */}
        <div className="flex gap-2.5 px-3 pt-3">
          <XAvatar src={tweet.avatar} size={42} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[13.5px] leading-tight">
              <span className="font-bold">
                <Inline identity value={tweet.displayName} onCommit={(v) => patch({ displayName: v })} placeholder="Nama" />
              </span>
              {tweet.verified && <VerifiedBadge size={13} />}
              <span className="text-neutral-500">
                @<Inline value={tweet.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
              </span>
              <span className="text-neutral-500">·</span>
              <span className="text-neutral-500">
                <Inline value={tweet.time} onCommit={(v) => patch({ time: v })} placeholder="2j" />
              </span>
            </div>
            <div className="mt-1.5 text-[14px] leading-snug">
              <Inline value={tweet.text} onCommit={(v) => patch({ text: v })} placeholder="Apa yang terjadi?" multiline />
            </div>
            {tweet.image && (
              <img src={tweet.image} alt="" className="mt-2 max-h-[260px] w-full rounded-2xl object-cover" />
            )}
            <div className="mt-1.5 text-[11.5px] text-neutral-500">
              <Inline value={tweet.date} onCommit={(v) => patch({ date: v })} placeholder="22 Des 2026" />
            </div>
            <div className="mt-2 flex items-center gap-1 text-[12.5px] text-neutral-500">
              <span className="font-bold text-neutral-900">
                <Inline value={tweet.views} onCommit={(v) => patch({ views: v })} placeholder="89.2K" />
              </span> tayangan
            </div>
            <div className="mt-2 flex items-center justify-between border-y border-neutral-200 py-2 text-neutral-500">
              <span className="flex items-center gap-1.5 text-[11.5px]">
                <XIcon d={REPLY_PATH} size={17} />
                <Inline value={tweet.comments.length.toString()} onCommit={() => {}} placeholder="0" />
              </span>
              <span className="flex items-center gap-1.5 text-[11.5px]">
                <XIcon d={RETWEET_PATH} size={17} />
                <Inline value={tweet.retweets} onCommit={(v) => patch({ retweets: v })} placeholder="2.1K" />
              </span>
              <span className="flex items-center gap-1.5 text-[11.5px]">
                <HeartIcon size={17} />
                <Inline value={tweet.likes} onCommit={(v) => patch({ likes: v })} placeholder="12.4K" />
              </span>
              <span className="flex items-center gap-1.5 text-[11.5px]">
                <XIcon d={BOOKMARK_PATH} size={16} />
                <Inline value={tweet.bookmarks} onCommit={(v) => patch({ bookmarks: v })} placeholder="3.4K" />
              </span>
              <ShareIcon size={16} />
            </div>
          </div>
        </div>

        {/* comments */}
        <div className="mt-1">
          {tweet.comments.map((c) => (
            <CommentRow key={c.id} c={c} onPatch={patchComment} onRemove={removeComment} />
          ))}
          <div className="px-3 pt-2">
            <button
              onClick={addComment}
              className="rounded-full bg-neutral-100 px-4 py-1.5 text-[11.5px] font-semibold text-neutral-600 hover:bg-neutral-200"
            >
              + Tambah balasan
            </button>
          </div>
        </div>
      </div>

      {/* bottom compose bar */}
      <div className="flex items-center gap-2 border-t border-neutral-200 px-3 pb-6 pt-2">
        <XAvatar src={tweet.avatar} size={30} />
        <div className="flex-1 rounded-full bg-neutral-100 px-3 py-1.5 text-[12px] text-neutral-500">Post balasanmu…</div>
      </div>
    </div>
  );
}
