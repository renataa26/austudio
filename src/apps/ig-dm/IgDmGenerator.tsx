import { useRef, useState } from 'react';
import type { IgDmState, IgDmMessage } from './types';
import { demoIgDm, newIgDmMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';

function Bubble({
  m,
  onPatch,
  onRemove,
  showAvatar,
}: {
  m: IgDmMessage;
  onPatch: (id: string, p: Partial<IgDmMessage>) => void;
  onRemove: (id: string) => void;
  showAvatar: boolean;
}) {
  const mine = m.from === 'me';
  return (
    <div className={`group/msg flex items-end gap-1.5 ${mine ? 'justify-end' : 'justify-start'}`}>
      {!mine && (
        <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full bg-neutral-700">
          {showAvatar && (
            <div className="flex h-full w-full items-center justify-center text-[9px] font-bold text-neutral-300">?</div>
          )}
        </div>
      )}
      <div
        className="relative max-w-[72%] rounded-[20px] px-3.5 py-2 text-[13.5px] leading-snug"
        style={{ background: mine ? '#8b3dff' : '#262626', color: '#fff' }}
      >
        {m.image && <img src={m.image} alt="" className="mb-1 max-h-[170px] rounded-xl object-cover" />}
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
        />
        <span className="ml-2 inline-flex translate-y-[2px] items-center gap-1 text-[9px] text-white/50">
          {m.reaction && <span className="rounded-full bg-white/15 px-1 text-[9px]">{m.reaction}</span>}
          <Inline value={m.time} onCommit={(v) => onPatch(m.id, { time: v })} placeholder="21:14" />
        </span>
        <button
          onClick={() => onRemove(m.id)}
          className="absolute -top-2 -right-2 hidden h-4 w-4 items-center justify-center rounded-full bg-[#e11d48] text-white shadow group-hover/msg:flex"
          aria-label="hapus pesan"
          title="Hapus pesan"
        >
          <span className="text-[9px] leading-none">×</span>
        </button>
      </div>
    </div>
  );
}

export function IgDmGenerator() {
  const [chat, setChat] = useState<IgDmState>(() => demoIgDm());
  const [draft, setDraft] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const lastFrom = chat.messages[chat.messages.length - 1]?.from;

  const patchChat = (p: Partial<IgDmState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<IgDmMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') =>
    setChat((c) => ({ ...c, messages: [...c.messages, newIgDmMessage(from)] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* header IG DM */}
      <div className="relative z-40 flex items-center gap-2.5 border-b border-white/10 px-3 pb-2 pt-1">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
          <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-neutral-700">
          {chat.contactAvatar ? (
            <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[14px] font-bold text-neutral-300">
              {(chat.contactName || '?').slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1 text-[13.5px] font-semibold text-white">
            <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="username" />
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="2.5">
              <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="text-[10.5px] text-[#8e8e93]">
            <Inline value={chat.contactStatus} onCommit={(v) => patchChat({ contactStatus: v })} placeholder="Active now" />
          </div>
        </div>
        {/* 3 tombol bulat: call, video, dan lainnya */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#262626]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7">
              <path d="M6.6 3.2c.5-.5 1.3-.4 1.7.1l2 2.6c.4.5.3 1.2-.1 1.6L8.9 8.8a12.6 12.6 0 0 0 6.3 6.3l1.3-1.3c.4-.4 1.1-.5 1.6-.1l2.6 2c.5.4.6 1.2.1 1.7l-1.5 1.5c-.6.6-1.5.9-2.3.6-2.4-.8-4.8-2.3-6.9-4.4S6.6 10.6 5.8 8.2c-.3-.8 0-1.7.6-2.3l1.5-1.5Z" />
            </svg>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#262626]">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7">
              <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" />
              <path d="m15.5 10.5 5-2.8v8.6l-5-2.8" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* messages */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3">
        {chat.messages.map((m) => {
          const idx = chat.messages.indexOf(m);
          const prev = chat.messages[idx - 1];
          const showAvatar = !m.from || m.from === 'them' && (!prev || prev.from !== 'them');
          return <Bubble key={m.id} m={m} onPatch={patchMsg} onRemove={removeMsg} showAvatar={showAvatar} />;
        })}
        {chat.messages.length === 0 && (
          <div className="pt-20 text-center text-[12px] text-neutral-500">Belum ada pesan.</div>
        )}
      </div>

      {/* composer IG DM */}
      <div className="relative z-20 mx-2 mb-1 flex items-center gap-2 rounded-full bg-[#262626] px-2 py-1.5">
        {/* kamera ungu */}
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#8b3dff]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7">
            <path d="M4 8.5h2.2l1.2-2h9.6l1.2 2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
            <circle cx="12" cy="13.5" r="3.2" />
          </svg>
        </div>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Message..."
          className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-[#8e8e93]"
          style={{ fontFamily: 'var(--color-ios-font)' }}
        />
        {/* mic, galeri, stiker, plus */}
        <svg className="flex-none" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7" strokeLinecap="round" />
        </svg>
        <svg className="flex-none" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6">
          <rect x="3" y="5" width="18" height="15" rx="3.5" />
          <circle cx="9" cy="11" r="1.6" />
          <path d="m5 19 5.5-5.5L14 17l3-3 3 3" strokeLinejoin="round" />
        </svg>
        <svg className="flex-none" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6">
          <path d="M12 3a9 9 0 1 0 9 9c0-.5-4.5-.5-4.5-4.5S12 3 12 3Z" strokeLinejoin="round" />
          <circle cx="9" cy="10" r="1" fill="#fff" stroke="none" />
          <path d="M9.5 14.5c.7.6 1.5.9 2.5.9" strokeLinecap="round" />
        </svg>
        <div className="flex h-7 w-7 flex-none items-center justify-center rounded-full border-[1.5px] border-white">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </div>
        <button
          onClick={send}
          className={`hidden h-7 flex-none items-center rounded-full px-3 text-[12px] font-bold ${draft.trim() ? 'flex bg-[#8b3dff] text-white' : ''}`}
          aria-label="kirim"
        >
          Kirim
        </button>
      </div>
      {/* safe area */}
      <div className="h-5 bg-black" />
    </div>
  );
}
