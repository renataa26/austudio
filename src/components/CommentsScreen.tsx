import { useState } from 'react';
import type { CommentItem, StoryState } from '../types';
import { StatusBar } from './StatusBar';
import { ArrowLeftIcon, ChevronIcon, CloseIcon, HeartIcon, SendIcon, TrashIcon } from './TT';
import { Inline } from './Inline';

function Avatar({ src, size = 34, name = '' }: { src: string | null; size?: number; name?: string }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-blush-300 to-blush-500" style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-bold text-white" style={{ fontSize: size * 0.36 }}>
          {(name || 'AU').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'AU'}
        </div>
      )}
    </div>
  );
}

function CommentRow({
  c,
  onLike,
  onPatch,
  onRemove,
  isReply = false,
  expanded,
  onToggleReplies,
}: {
  c: CommentItem;
  onLike: (id: string) => void;
  onPatch: (id: string, patch: Partial<CommentItem>) => void;
  onRemove: (id: string) => void;
  isReply?: boolean;
  expanded?: boolean;
  onToggleReplies?: () => void;
}) {
  return (
    <div className="group/row flex gap-2.5">
      <Avatar src={c.author.avatar} size={isReply ? 26 : 34} name={c.author.name} />
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-semibold text-[#5c4452]">
          <Inline
            value={c.author.name}
            onCommit={(v) => onPatch(c.id, { author: { ...c.author, name: v, handle: `@${v.replace(/^@+/, '')}` } })}
            placeholder="nama"
          />
        </div>
        <div className="text-[13px] leading-snug text-[#2b1a24]">
          <Inline
            value={c.text}
            onCommit={(v) => onPatch(c.id, { text: v })}
            placeholder="tulis komentar…"
            multiline
          />
        </div>
        <div className="mt-1 flex items-center gap-3 text-[11px] text-[#8f7a87]">
          <span className="tabular-nums">
            <Inline value={c.time} onCommit={(v) => onPatch(c.id, { time: v })} placeholder="2j" />
          </span>
          <span>Balas</span>
        </div>
        {(c.replies.length > 0 || c.hasMoreReplies) && !isReply && (
          <button className="mt-2 flex items-center gap-2 text-[11.5px] font-semibold text-[#8f7a87]" onClick={onToggleReplies}>
            <span className="h-[1px] w-6 bg-[#e4d3dc]" />
            Lihat {expanded ? 'lebih sedikit' : `balasan (${c.replies.length})`}
            <ChevronIcon size={11} dir={expanded ? 'up' : 'down'} />
          </button>
        )}
        {expanded && (
          <div className="mt-3 flex flex-col gap-3">
            {c.replies.map((r) => (
              <CommentRow key={r.id} c={r} onLike={onLike} onPatch={onPatch} onRemove={onRemove} isReply />
            ))}
            {c.hasMoreReplies && <div className="text-[11.5px] font-semibold text-[#8f7a87]">Lihat lebih banyak balasan…</div>}
          </div>
        )}
      </div>
      <div className="flex flex-col items-center gap-1 pt-1">
        <button className="flex flex-col items-center gap-1 text-[#8f7a87]" onClick={() => onLike(c.id)}>
          <HeartIcon size={15} filled={c.liked} className={c.liked ? 'text-[#fe2c55]' : ''} />
          <span className="text-[10px] tabular-nums">
            <Inline value={c.likes} onCommit={(v) => onPatch(c.id, { likes: v })} placeholder="0" />
          </span>
        </button>
        {!isReply && (
          <button
            className="mt-1 text-[#c9aab7] opacity-0 transition-opacity hover:text-[#e11d48] group-hover/row:opacity-100"
            onClick={() => onRemove(c.id)}
            aria-label="hapus komentar"
            title="Hapus komentar"
          >
            <TrashIcon size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

export function CommentsScreen({
  story,
  onLike,
  onPatch,
  onAdd,
  onRemove,
  onClose,
}: {
  story: StoryState;
  onLike: (id: string) => void;
  onPatch: (id: string, patch: Partial<CommentItem>) => void;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const total = story.comments.length + story.comments.reduce((a, c) => a + c.replies.length, 0);

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#fff7fa] text-[#2b1a24]">
      {/* dim video behind header strip */}
      <div className="relative h-[118px] shrink-0 bg-black">
        <div className="absolute inset-0 bg-gradient-to-br from-blush-400/60 via-[#2a1720]/70 to-black/80" />
        <StatusBar story={story} light />
        <div className="relative z-10 flex items-center justify-between px-4 pt-1 text-white">
          <ArrowLeftIcon size={22} className="opacity-90" onClick={onClose} />
          <span className="text-[13px] font-semibold opacity-90">Komentar</span>
          <CloseIcon size={18} className="opacity-90" onClick={onClose} />
        </div>
      </div>

      {/* sheet */}
      <div className="-mt-6 flex min-h-0 flex-1 flex-col rounded-t-[22px] bg-[#fff7fa]">
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-[#ead6e0]" />
        <div className="flex items-center justify-between px-4 py-2 text-[12px] text-[#8f7a87]">
          <span className="font-semibold">{total} komentar</span>
          <span>Terbaru</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-3">
          {story.comments.map((c) => (
            <CommentRow
              key={c.id}
              c={c}
              onLike={onLike}
              onPatch={onPatch}
              onRemove={onRemove}
              expanded={!!expanded[c.id]}
              onToggleReplies={() => setExpanded((e) => ({ ...e, [c.id]: !e[c.id] }))}
            />
          ))}
          {story.comments.length === 0 && (
            <div className="py-10 text-center text-[13px] text-[#8f7a87]">Belum ada komentar. Jadi yang pertama!</div>
          )}
        </div>
        <form
          className="flex items-center gap-2 border-t border-[#ffe1ec] bg-white px-3 pb-7 pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onAdd(draft.trim());
            setDraft('');
          }}
        >
          <Avatar src={story.profile.avatar} size={30} />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tambah komentar…"
            className="flex-1 rounded-full border border-[#ffe1ec] bg-[#fffafc] px-3 py-2 text-[12.5px] outline-none placeholder:text-[#c9aab7]"
          />
          <button type="submit" className={`pb-0.5 ${draft.trim() ? 'text-[#fe2c55]' : 'text-[#d9bfca]'}`} aria-label="kirim">
            <SendIcon size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
