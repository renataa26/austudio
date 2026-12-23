import { IgNavIcon } from '../../components/IgNavIcon';
import { useState } from 'react';
import type { IgComment, IgPostState } from './types';
import { demoIgPost, newIgComment } from './types';
import { Inline } from '../../components/Inline';
import { StatusBar } from '../../components/StatusBar';
import { HeartIcon, CommentIcon, ShareIcon, BookmarkIcon, DotsIcon, VerifiedBadge, HomeIcon } from '../../components/TT';

function IgAvatar({ src, size = 32, ring = false }: { src: string | null; size?: number; ring?: boolean }) {
  return (
    <div
      className="shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#962fbf]"
      style={{ width: size, height: size, padding: ring ? 2 : 0 }}
    >
      <div className="h-full w-full overflow-hidden rounded-full bg-white">
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-200 text-[11px] font-bold text-neutral-500">
            ?
          </div>
        )}
      </div>
    </div>
  );
}

function CommentRow({
  c,
  onPatch,
  onRemove,
}: {
  c: IgComment;
  onPatch: (id: string, patch: Partial<IgComment>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="group/cmt flex items-start gap-2.5 py-2">
      <IgAvatar src={c.avatar} size={30} />
      <div className="min-w-0 flex-1">
        <div className="text-[12px] font-semibold text-[#111]">
          <Inline value={c.username} onCommit={(v) => onPatch(c.id, { username: v })} placeholder="username" />
        </div>
        <div className="text-[12.5px] leading-snug text-[#111]">
          <Inline value={c.text} onCommit={(v) => onPatch(c.id, { text: v })} placeholder="tulis komentar…" multiline />
        </div>
        <div className="mt-0.5 flex items-center gap-3 text-[10.5px] text-neutral-500">
          <span>
            <Inline value={c.time} onCommit={(v) => onPatch(c.id, { time: v })} placeholder="2j" />
          </span>
          <span>{c.likes} suka</span>
          <span>Balas</span>
        </div>
      </div>
      <button
        className="flex flex-col items-center pt-1 text-neutral-500"
        onClick={() => onPatch(c.id, { liked: !c.liked })}
      >
        <HeartIcon size={14} filled={c.liked} className={c.liked ? 'text-[#ff3040]' : ''} />
        <span className="text-[9px]">{c.likes}</span>
      </button>
      <button
        onClick={() => onRemove(c.id)}
        className="hidden h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#e11d48] text-white group-hover/cmt:flex"
        aria-label="hapus komentar"
        title="Hapus komentar"
      >
        <span className="text-[9px] leading-none">×</span>
      </button>
    </div>
  );
}

export function IgPostGenerator() {
  const [post, setPost] = useState<IgPostState>(() => demoIgPost());

  const patchPost = (p: Partial<IgPostState>) => setPost((c) => ({ ...c, ...p }));
  const patchComment = (id: string, p: Partial<IgComment>) =>
    setPost((c) => ({ ...c, comments: c.comments.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeComment = (id: string) =>
    setPost((c) => ({ ...c, comments: c.comments.filter((m) => m.id !== id) }));
  const addComment = () => setPost((c) => ({ ...c, comments: [...c.comments, newIgComment()] }));

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '10:30', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* IG header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
        <span className="text-[19px] font-semibold" style={{ fontFamily: 'var(--color-ios-font)' }}>
          Instagram
        </span>
        <HeartIcon size={22} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* post header */}
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <IgAvatar src={post.avatar} size={36} ring />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1 text-[12.5px] font-semibold">
              <Inline identity value={post.username} onCommit={(v) => patchPost({ username: v })} placeholder="username" />
              {post.verified && <VerifiedBadge size={12} />}
            </div>
            <div className="text-[10.5px] text-neutral-500">
              <Inline value={post.location} onCommit={(v) => patchPost({ location: v })} placeholder="Lokasi" />
            </div>
          </div>
          <DotsIcon size={17} className="text-neutral-700" />
        </div>

        {/* post image */}
        {post.image ? (
          <img src={post.image} alt="" className="max-h-[420px] w-full object-cover" />
        ) : (
          <div className="flex h-[300px] w-full items-center justify-center bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#962fbf]">
            <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
              Upload gambar di panel editor
            </span>
          </div>
        )}

        {/* action row */}
        <div className="flex items-center gap-4 px-3 pt-2.5">
          <HeartIcon size={23} />
          <CommentIcon size={22} />
          <ShareIcon size={22} />
          <BookmarkIcon size={22} className="ml-auto" />
        </div>

        {/* likes & caption */}
        <div className="px-3 pt-2 text-[12.5px]">
          <div className="font-semibold">
            <Inline value={post.likes} onCommit={(v) => patchPost({ likes: v })} placeholder="12.4K" /> suka
          </div>
          <div className="mt-1 leading-snug">
            <span className="font-semibold">
              <Inline identity value={post.username} onCommit={(v) => patchPost({ username: v })} placeholder="username" />
            </span>{' '}
            <Inline value={post.caption} onCommit={(v) => patchPost({ caption: v })} placeholder="Tulis caption…" multiline />
          </div>
          <div className="mt-1 text-[11px] text-neutral-500">
            Lihat semua {post.comments.length} komentar
          </div>
          <div className="mt-0.5 text-[10px] uppercase tracking-wide text-neutral-400">
            <Inline value={post.timePosted} onCommit={(v) => patchPost({ timePosted: v })} placeholder="2 JAM" /> yang lalu
          </div>
        </div>

        {/* comments */}
        <div className="mt-2 border-t border-neutral-100 px-3 pt-1">
          {post.comments.map((c) => (
            <CommentRow key={c.id} c={c} onPatch={patchComment} onRemove={removeComment} />
          ))}
          <button
            onClick={addComment}
            className="mt-1 rounded-lg bg-neutral-100 px-3 py-1.5 text-[11.5px] font-semibold text-neutral-600 hover:bg-neutral-200"
          >
            + Tambah komentar
          </button>
        </div>
      </div>

      {/* bottom nav */}
      <div className="flex items-center justify-around border-t border-neutral-200 bg-white px-3 pb-6 pt-2 text-[#111]">
        <IgNavIcon name="home" />
        <IgNavIcon name="search" />
        <IgNavIcon name="reels" />
        <IgNavIcon name="create" />
        <IgAvatar src={post.avatar} size={24} />
      </div>
    </div>
  );
}
