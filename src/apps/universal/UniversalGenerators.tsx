import { useState } from 'react';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { HeartIcon, CommentIcon, ShareIcon, BookmarkIcon, UserIcon, VerifiedBadge, DotsIcon } from '../../components/TT';

/**
 * Generator universal untuk aplikasi yang belum punya layar khusus.
 * Menampilkan layar chat sederhana atau post sederhana yang bisa diedit,
 * supaya semua generator di home punya isi, bukan placeholder "sedang dibangun".
 */

interface UniversalChatState {
  contactName: string;
  contactStatus: string;
  messages: { id: string; from: 'me' | 'them'; text: string; time: string }[];
}

const uid = () => Math.random().toString(36).slice(2, 10);

function demoChat(): UniversalChatState {
  return {
    contactName: 'Aaron',
    contactStatus: 'online',
    messages: [
      { id: uid(), from: 'them', text: 'kamu udah pulang?', time: '21:02' },
      { id: uid(), from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04' },
      { id: uid(), from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05' },
      { id: uid(), from: 'me', text: 'hmm kamu kenapa sih hari ini?', time: '21:07' },
    ],
  };
}

export function UniversalChatGenerator({
  appName,
  accentColor = '#007aff',
  headerBg = '#ffffff',
  headerText = '#111111',
  bubbleOut = '#d9fdd3',
  bubbleIn = '#ffffff',
  chatBg = '#efe7dd',
  dark = false,
}: {
  appName: string;
  accentColor?: string;
  headerBg?: string;
  headerText?: string;
  bubbleOut?: string;
  bubbleIn?: string;
  chatBg?: string;
  dark?: boolean;
}) {
  const [chat, setChat] = useState<UniversalChatState>(() => demoChat());
  const [draft, setDraft] = useState('');

  const patchMsg = (id: string, text: string) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, text } : m)) }));
  const removeMsg = (id: string) =>
    setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = () =>
    setChat((c) => ({
      ...c,
      messages: [...c.messages, { id: uid(), from: 'me', text: draft, time: '21:14' }],
    }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg();
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: chatBg, color: dark ? '#e9edef' : '#111' }}>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: dark, showWatermark: false }} light={dark} />

      {/* header */}
      <div className="flex items-center gap-2.5 px-3 pb-2 pt-1" style={{ background: headerBg, color: headerText }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2">
          <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-neutral-300">
          <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-neutral-500">
            {(chat.contactName || '?').slice(0, 1).toUpperCase()}
          </div>
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13.5px] font-semibold">
            <Inline identity value={chat.contactName} onCommit={(v) => setChat((c) => ({ ...c, contactName: v }))} placeholder="Nama kontak" />
          </div>
          <div className="truncate text-[10.5px] opacity-60">
            <Inline value={chat.contactStatus} onCommit={(v) => setChat((c) => ({ ...c, contactStatus: v }))} placeholder="online" />
          </div>
        </div>
        <DotsIcon size={17} />
      </div>

      {/* messages */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto no-scrollbar px-3 py-3">
        {chat.messages.map((m) => {
          const mine = m.from === 'me';
          return (
            <div key={m.id} className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className="relative max-w-[78%] rounded-[14px] px-3 py-1.5 text-[13px] leading-snug shadow-sm"
                style={{
                  background: mine ? bubbleOut : bubbleIn,
                  color: dark ? '#e9edef' : '#111',
                  borderTopRightRadius: mine ? 4 : undefined,
                  borderTopLeftRadius: mine ? undefined : 4,
                }}
              >
                <Inline value={m.text} onCommit={(v) => patchMsg(m.id, v)} placeholder="tulis pesan…" multiline className="whitespace-pre-wrap" />
                <span className="ml-2 inline-flex translate-y-[2px] text-[9.5px] opacity-50">
                  <Inline value={m.time} onCommit={() => {}} placeholder="21:14" />
                </span>
                <button
                  onClick={() => removeMsg(m.id)}
                  className="absolute -top-2 -right-2 hidden h-4 w-4 items-center justify-center rounded-full bg-[#e11d48] text-white shadow group-hover/msg:flex"
                  aria-label="hapus pesan"
                >
                  <span className="text-[9px] leading-none">×</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* composer */}
      <div className="flex items-center gap-2 px-2 py-1.5" style={{ background: dark ? '#1c1c1e' : '#f2f2f2' }}>
        <div
          className="flex min-h-[38px] flex-1 items-center rounded-full border px-3.5"
          style={{ background: dark ? '#2a2f34' : '#fff', borderColor: dark ? '#33383e' : '#d9d9de' }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ketik pesan"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#8e8e93]"
            style={{ fontFamily: 'var(--color-ios-font)', color: dark ? '#e9edef' : '#111' }}
          />
        </div>
        <button
          onClick={send}
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full shadow-sm"
          style={{ background: draft.trim() ? accentColor : '#d1d1d6', color: '#fff' }}
          aria-label="kirim"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z" />
          </svg>
        </button>
      </div>
      <div className="h-6" style={{ background: dark ? '#1c1c1e' : '#f2f2f2' }} />
    </div>
  );
}

/** Post universal: 1 foto + caption + like + komentar sederhana. */
export function UniversalPostGenerator({
  appName,
  accentColor = '#111',
  bg = '#fff',
  fg = '#111',
}: {
  appName: string;
  accentColor?: string;
  bg?: string;
  fg?: string;
}) {
  const [post, setPost] = useState({
    username: 'kirana.au',
    caption: `contoh ${appName.toLowerCase()} untuk cerita AU. #au`,
    likes: '12.4K',
    comments: '842',
    time: '2j',
  });
  const patch = (p: Partial<typeof post>) => setPost((c) => ({ ...c, ...p }));

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: bg, color: fg }}>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: bg !== '#fff', showWatermark: false }} light={bg !== '#fff'} />

      {/* header */}
      <div className="flex items-center justify-between border-b border-current/10 px-3 py-2.5">
        <span className="text-[16px] font-extrabold tracking-tight">{appName}</span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* post header */}
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-neutral-300">
            <div className="flex h-full w-full items-center justify-center text-neutral-500">
              <UserIcon size={18} />
            </div>
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1 text-[12.5px] font-bold">
              <Inline identity value={post.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
              <VerifiedBadge size={11} />
            </div>
            <div className="text-[10px] opacity-60">
              <Inline value={post.time} onCommit={(v) => patch({ time: v })} placeholder="2j" />
            </div>
          </div>
        </div>

        {/* media placeholder */}
        <div className="relative flex h-[300px] w-full items-center justify-center bg-gradient-to-br" style={{ background: `linear-gradient(145deg, ${accentColor}22, ${accentColor}55)` }}>
          <span className="rounded-full bg-white/25 px-3 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur">
            Upload foto di panel
          </span>
        </div>

        {/* actions */}
        <div className="flex items-center gap-4 px-3 pt-2.5">
          <HeartIcon size={22} />
          <CommentIcon size={21} />
          <ShareIcon size={20} />
          <BookmarkIcon size={20} className="ml-auto" />
        </div>

        {/* likes & caption */}
        <div className="px-3 pt-2 text-[12px]">
          <div className="font-bold">
            <Inline value={post.likes} onCommit={(v) => patch({ likes: v })} placeholder="12.4K" /> suka
          </div>
          <div className="mt-1 leading-snug">
            <span className="font-bold">
              <Inline identity value={post.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
            </span>{' '}
            <Inline value={post.caption} onCommit={(v) => patch({ caption: v })} placeholder="Tulis caption…" multiline />
          </div>
          <div className="mt-1 text-[10.5px] opacity-60">
            Lihat semua <Inline value={post.comments} onCommit={(v) => patch({ comments: v })} placeholder="842" /> komentar
          </div>
        </div>
      </div>
    </div>
  );
}
