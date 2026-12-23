import { useState } from 'react';
import type { IgCommentState, IgCmt } from './types';
import { demoIgComment, newIgCmt } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, HeartIcon, UserIcon } from '../../components/TT';

function Avatar({ src, size = 30 }: { src: string | null; size?: number }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-full bg-neutral-200" style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : (
        <div className="flex h-full w-full items-center justify-center text-neutral-400"><UserIcon size={size * 0.55} /></div>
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
  c: IgCmt;
  onPatch: (id: string, p: Partial<IgCmt>) => void;
  onRemove: (id: string) => void;
  onAddReply: (parentId: string) => void;
  isReply?: boolean;
}) {
  return (
    <div className={`group/cmt flex gap-2.5 py-2 ${isReply ? 'ml-9' : ''}`}>
      <Avatar src={c.avatar} size={isReply ? 24 : 30} />
      <div className="min-w-0 flex-1">
        <div className="text-[11.5px] font-semibold text-[#111]">
          <Inline value={c.username} onCommit={(v) => onPatch(c.id, { username: v })} placeholder="username" />
        </div>
        <div className="text-[12.5px] leading-snug text-[#111]">
          <Inline value={c.text} onCommit={(v) => onPatch(c.id, { text: v })} placeholder="tulis komentar…" multiline />
        </div>
        <div className="mt-0.5 flex items-center gap-3 text-[10px] text-neutral-500">
          <span><Inline value={c.time} onCommit={(v) => onPatch(c.id, { time: v })} placeholder="2j" /></span>
          <span><Inline value={c.likes} onCommit={(v) => onPatch(c.id, { likes: v })} placeholder="0" /> suka</span>
          <span>Balas</span>
          {!isReply && (
            <button onClick={() => onAddReply(c.id)} className="opacity-0 transition-opacity group-hover/cmt:opacity-100">
              + balasan
            </button>
          )}
        </div>
        {c.replies.length > 0 && (
          <div className="mt-1">
            {c.replies.map((r) => (
              <Row key={r.id} c={r} onPatch={onPatch} onRemove={onRemove} onAddReply={onAddReply} isReply />
            ))}
          </div>
        )}
      </div>
      <button
        className="flex flex-col items-center pt-1 text-neutral-400"
        onClick={() => onPatch(c.id, { liked: !c.liked })}
      >
        <HeartIcon size={13} filled={c.liked} className={c.liked ? 'text-[#ff3040]' : ''} />
        <span className="text-[9px]">{c.likes}</span>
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

export function IgCommentGenerator() {
  const [s, setS] = useState<IgCommentState>(() => demoIgComment());
  const patch = (p: Partial<IgCommentState>) => setS((c) => ({ ...c, ...p }));

  const patchCmt = (id: string, p: Partial<IgCmt>) =>
    setS((c) => ({
      ...c,
      comments: c.comments.map((m) => (m.id === id ? { ...m, ...p } : { ...m, replies: m.replies.map((r) => (r.id === id ? { ...r, ...p } : r)) })),
    }));

  const removeCmt = (id: string) =>
    setS((c) => ({ ...c, comments: c.comments.filter((m) => m.id !== id).map((m) => ({ ...m, replies: m.replies.filter((r) => r.id !== id) })) }));

  const addReply = (parentId: string) =>
    setS((c) => ({
      ...c,
      comments: c.comments.map((m) => (m.id === parentId ? { ...m, replies: [...m.replies, newIgCmt()] } : m)),
    }));

  const addComment = () => setS((c) => ({ ...c, comments: [...c.comments, newIgCmt()] }));

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* IG comment header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2.5">
        <ArrowLeftIcon size={19} />
        <span className="text-[14px] font-semibold">Komentar</span>
        <span className="w-[19px]" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-3 pb-3">
        {/* post preview */}
        <div className="flex items-center gap-2 border-b border-neutral-100 py-2.5">
          <Avatar src={null} size={30} />
          <div className="min-w-0 flex-1 text-[11.5px] leading-snug">
            <span className="font-semibold">
              <Inline value={s.postOwner} onCommit={(v) => patch({ postOwner: v })} placeholder="pemilik post" />
            </span>{' '}
            <Inline value={s.postCaption} onCommit={(v) => patch({ postCaption: v })} placeholder="caption post…" multiline />
          </div>
        </div>

        {s.comments.map((c) => (
          <Row key={c.id} c={c} onPatch={patchCmt} onRemove={removeCmt} onAddReply={addReply} />
        ))}
        {s.comments.length === 0 && (
          <div className="py-16 text-center text-[12px] text-neutral-400">Belum ada komentar.</div>
        )}
      </div>

      {/* bottom */}
      <div className="flex items-center gap-2 border-t border-neutral-200 px-3 pb-6 pt-2">
        <Avatar src={null} size={28} />
        <div className="flex-1 rounded-full border border-neutral-300 px-3 py-1.5 text-[11.5px] text-neutral-400">
          Tambahkan komentar…
        </div>
        <button onClick={addComment} className="text-[11.5px] font-semibold text-[#0095f6]">Post</button>
      </div>
    </div>
  );
}
