import { useState } from 'react';
import type { TtCommentState, TtCmt } from './types';
import { demoTtComment, newTtCmt } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { CloseIcon, HeartIcon, UserIcon } from '../../components/TT';

function Avatar({ src, size = 32 }: { src: string | null; size?: number }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-blush-300 to-blush-500" style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : (
        <div className="flex h-full w-full items-center justify-center text-white"><UserIcon size={size * 0.55} /></div>
      )}
    </div>
  );
}

function Row({
  c,
  onPatch,
  onRemove,
  onAddReply,
  isReply = false,
}: {
  c: TtCmt;
  onPatch: (id: string, p: Partial<TtCmt>) => void;
  onRemove: (id: string) => void;
  onAddReply: (parentId: string) => void;
  isReply?: boolean;
}) {
  return (
    <div className={`group/cmt flex gap-2.5 py-2 ${isReply ? 'ml-9' : ''}`}>
      <Avatar src={c.avatar} size={isReply ? 24 : 32} />
      <div className="min-w-0 flex-1">
        <div className="text-[11.5px] font-semibold text-white/70">
          <Inline value={c.username} onCommit={(v) => onPatch(c.id, { username: v })} placeholder="username" />
        </div>
        <div className="text-[13px] leading-snug text-white">
          <Inline value={c.text} onCommit={(v) => onPatch(c.id, { text: v })} placeholder="tulis komentar…" multiline />
        </div>
        <div className="mt-0.5 flex items-center gap-3 text-[10.5px] text-white/60">
          <span><Inline value={c.time} onCommit={(v) => onPatch(c.id, { time: v })} placeholder="2j" /></span>
          <span>Balas</span>
          {!isReply && (
            <button onClick={() => onAddReply(c.id)} className="opacity-0 transition-opacity group-hover/cmt:opacity-100">
              + balasan
            </button>
          )}
        </div>
        {c.hasMore && c.replies.length > 0 && (
          <button className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-white/60">
            <span className="h-[1px] w-5 bg-white/30" />
            Lihat balasan ({c.replies.length})
          </button>
        )}
        {c.replies.length > 0 && !c.hasMore && (
          <div className="mt-1">
            {c.replies.map((r) => (
              <Row key={r.id} c={r} onPatch={onPatch} onRemove={onRemove} onAddReply={onAddReply} isReply />
            ))}
          </div>
        )}
      </div>
      <button className="flex flex-col items-center gap-0.5 pt-1 text-white/70" onClick={() => onPatch(c.id, { liked: !c.liked })}>
        <HeartIcon size={15} filled={c.liked} className={c.liked ? 'text-[#fe2c55]' : ''} />
        <span className="text-[9.5px]">{c.likes}</span>
      </button>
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

export function TtCommentGenerator() {
  const [s, setS] = useState<TtCommentState>(() => demoTtComment());
  const patch = (p: Partial<TtCommentState>) => setS((c) => ({ ...c, ...p }));

  const patchCmt = (id: string, p: Partial<TtCmt>) =>
    setS((c) => ({
      ...c,
      comments: c.comments.map((m) => (m.id === id ? { ...m, ...p } : { ...m, replies: m.replies.map((r) => (r.id === id ? { ...r, ...p } : r)) })),
    }));

  const removeCmt = (id: string) =>
    setS((c) => ({ ...c, comments: c.comments.filter((m) => m.id !== id).map((m) => ({ ...m, replies: m.replies.filter((r) => r.id !== id) })) }));

  const addReply = (parentId: string) =>
    setS((c) => ({
      ...c,
      comments: c.comments.map((m) => (m.id === parentId ? { ...m, replies: [...m.replies, newTtCmt()], hasMore: true } : m)),
    }));

  const addComment = () => setS((c) => ({ ...c, comments: [newTtCmt(), ...c.comments] }));

  return (
    <div className="absolute inset-0 flex flex-col bg-[#1a1a1a] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* TT comment header */}
      <div className="relative flex items-center justify-center border-b border-white/10 px-3 py-3">
        <span className="text-[13px] font-semibold">{s.comments.length} komentar</span>
        <CloseIcon size={18} className="absolute right-3 top-1/2 -translate-y-1/2" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-3 pb-3">
        {/* video context */}
        <div className="border-b border-white/10 py-2.5 text-[11.5px] leading-snug text-white/80">
          <span className="font-semibold text-white">
            <Inline identity value={s.videoAuthor} onCommit={(v) => patch({ videoAuthor: v })} placeholder="@pemilik video" />
          </span>{' '}
          <Inline value={s.videoCaption} onCommit={(v) => patch({ videoCaption: v })} placeholder="caption video…" multiline />
        </div>

        {s.comments.map((c) => (
          <Row key={c.id} c={c} onPatch={patchCmt} onRemove={removeCmt} onAddReply={addReply} />
        ))}
        {s.comments.length === 0 && (
          <div className="py-16 text-center text-[12px] text-white/50">Belum ada komentar. Jadi yang pertama!</div>
        )}
      </div>

      {/* bottom input */}
      <div className="flex items-center gap-2 border-t border-white/10 px-3 pb-6 pt-2">
        <Avatar src={null} size={28} />
        <div className="flex-1 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] text-white/50">
          Tambahkan komentar…
        </div>
        <button onClick={addComment} className="text-[11.5px] font-semibold text-[#fe2c55]">Post</button>
      </div>
    </div>
  );
}
