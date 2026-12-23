import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { ScChatState, ScMessage } from './types';
import { demoScChat, newScMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';

function StatusLabel({ m }: { m: ScMessage }) {
  if (m.from !== 'me') return null;
  if (m.status === 'opened') return <span className="text-[9.5px] text-[#f23c57]">Dibuka</span>;
  if (m.status === 'delivered') return <span className="text-[9.5px] text-neutral-400">Terkirim</span>;
  if (m.status === 'received') return <span className="text-[9.5px] text-[#0fad32]">Diterima</span>;
  return <span className="text-[9.5px] text-neutral-400">Terkirim</span>;
}

function Row({
  m,
  onPatch,
  onRemove,
}: {
  m: ScMessage;
  onPatch: (id: string, p: Partial<ScMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[75%] rounded-[18px] px-3.5 py-2 text-[13px] leading-snug ${
          mine ? 'rounded-br-[4px] bg-[#0fad32] text-white' : 'rounded-bl-[4px] bg-neutral-200 text-black'
        }`}
      >
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="klik untuk tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
          inputClassName={mine ? '!bg-black/80 !text-white' : '!bg-white !text-black'}
        />
        <span className={`mt-0.5 block text-right text-[9px] ${mine ? 'text-white/75' : 'text-neutral-500'}`}>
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

export function ScChatGenerator() {
  const [chat, setChat] = useState<ScChatState>(() => demoScChat());
  const [draft, setDraft] = useState('');

  const patchChat = (p: Partial<ScChatState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<ScMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') => setChat((c) => ({ ...c, messages: [...c.messages, newScMessage(from)] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-black">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* SC header */}
      <div className="flex items-center gap-2 border-b border-neutral-200 px-3 pb-2 pt-1">
        <span className="text-[19px]"><AppGlyph glyph="👻" /></span>
        <div className="flex min-w-0 flex-1 flex-col items-center">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-yellow-100">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[15px] font-bold text-yellow-600">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="mt-0.5 text-[12px] font-semibold">
            <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="Nama" />
          </div>
          <div className="text-[10px] text-neutral-500">
            <Inline value={chat.streak} onCommit={(v) => patchChat({ streak: v })} placeholder="🔥 42" />
          </div>
        </div>
        <span className="text-[17px]">⋮</span>
      </div>

      {/* messages */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3">
        <div className="text-center text-[10px] font-medium text-neutral-400">
          <span className="rounded-full bg-neutral-100 px-2 py-0.5">Hari ini</span>
        </div>
        {chat.messages.map((m) => (
          <div key={m.id}>
            <Row m={m} onPatch={patchMsg} onRemove={removeMsg} />
            <div className={`mt-0.5 flex ${m.from === 'me' ? 'justify-end pr-1' : 'justify-start pl-1'}`}>
              <StatusLabel m={m} />
            </div>
          </div>
        ))}
        {chat.messages.length === 0 && (
          <div className="pt-20 text-center text-[12px] text-neutral-400">Belum ada pesan.</div>
        )}
      </div>

      {/* input bar */}
      <div className="flex items-end gap-2 border-t border-neutral-200 px-2.5 pb-7 pt-2">
        <span className="pb-1 text-[19px]"><AppGlyph glyph="📷" /></span>
        <div className="flex min-h-[32px] flex-1 items-center rounded-full bg-neutral-100 px-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Kirim Pesan"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-neutral-400"
          />
        </div>
        <button
          onClick={send}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] transition-colors ${
            draft.trim() ? 'bg-[#0fad32] text-white' : 'bg-neutral-200 text-neutral-400'
          }`}
          aria-label="kirim"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
