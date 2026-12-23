import { useState } from 'react';
import type { ImChatState, ImMessage } from './types';
import { demoImChat, newImMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, ChevronIcon, VideoIcon } from '../../components/TT';

function Bubble({
  m,
  onPatch,
  onRemove,
}: {
  m: ImMessage;
  onPatch: (id: string, patch: Partial<ImMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[75%] rounded-[18px] px-3.5 py-2 text-[13.5px] leading-snug ${
          mine ? 'rounded-br-[4px] bg-[#0a84ff] text-white' : 'rounded-bl-[4px] bg-[#e9e9eb] text-black'
        }`}
      >
        {m.image && <img src={m.image} alt="" className="mb-1 max-h-[160px] rounded-xl object-cover" />}
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
          inputClassName={mine ? '!bg-black/80 !text-white' : '!bg-white !text-black'}
        />
        <span className={`mt-0.5 block text-right text-[9px] ${mine ? 'text-white/70' : 'text-neutral-500'}`}>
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

export function ImessageGenerator() {
  const [chat, setChat] = useState<ImChatState>(() => demoImChat());
  const [draft, setDraft] = useState('');

  const patchChat = (p: Partial<ImChatState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<ImMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') => setChat((c) => ({ ...c, messages: [...c.messages, newImMessage(from)] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-black">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* iOS header */}
      <div className="flex items-center gap-2 border-b border-neutral-200 bg-white/90 px-3 pb-2 pt-1 backdrop-blur">
        <ArrowLeftIcon size={21} />
        <ChevronIcon size={13} dir="down" className="text-[#0a84ff]" />
        <div className="flex min-w-0 flex-1 flex-col items-center">
          <div className="h-9 w-9 overflow-hidden rounded-full bg-neutral-200">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[13px] font-semibold text-neutral-500">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-0.5 text-[11px] font-semibold">
            <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="Nama" />
            <ChevronIcon size={9} dir="right" className="text-neutral-400" />
          </div>
        </div>
        <VideoIcon size={21} />
      </div>

      {/* messages */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
        <div className="text-center text-[10px] font-medium text-neutral-400">
          <span className="rounded-full bg-neutral-100 px-2 py-0.5">Hari ini</span>
        </div>
        {chat.messages.map((m) => (
          <Bubble key={m.id} m={m} onPatch={patchMsg} onRemove={removeMsg} />
        ))}
        {chat.messages.length === 0 && (
          <div className="my-auto pt-20 text-center text-[12px] text-neutral-400">Belum ada pesan.</div>
        )}
      </div>

      {/* input bar */}
      <div className="flex items-end gap-2 border-t border-neutral-200 bg-white px-2.5 pb-7 pt-2">
        <span className="pb-1 text-[19px] text-neutral-400">＋</span>
        <div className="flex min-h-[32px] flex-1 items-center rounded-full border border-neutral-300 px-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            placeholder="iMessage"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-neutral-400"
          />
        </div>
        <button
          onClick={send}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] transition-colors ${
            draft.trim() ? 'bg-[#0a84ff] text-white' : 'bg-neutral-200 text-neutral-400'
          }`}
          aria-label="kirim"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
