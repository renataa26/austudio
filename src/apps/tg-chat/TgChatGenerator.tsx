import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { TgChatState, TgMessage } from './types';
import { demoTgChat, newTgMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, DotsIcon, PhoneIcon, VideoIcon } from '../../components/TT';

function Bubble({
  m,
  onPatch,
  onRemove,
}: {
  m: TgMessage;
  onPatch: (id: string, patch: Partial<TgMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[78%] rounded-[14px] px-3 py-1.5 text-[13px] leading-snug shadow-sm ${
          mine ? 'rounded-br-[4px] bg-[#effdde] text-black' : 'rounded-bl-[4px] bg-white text-black'
        }`}
      >
        {m.image && <img src={m.image} alt="" className="mb-1 max-h-[170px] rounded-xl object-cover" />}
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
        />
        <span className="ml-2 inline-flex translate-y-[2px] items-center gap-1 text-[9.5px] text-neutral-500">
          <Inline value={m.time} onCommit={(v) => onPatch(m.id, { time: v })} placeholder="21:14" />
          {mine && <span className="text-[#4fae4e]">✓✓</span>}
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

export function TgChatGenerator() {
  const [chat, setChat] = useState<TgChatState>(() => demoTgChat());
  const [draft, setDraft] = useState('');

  const patchChat = (p: Partial<TgChatState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<TgMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') => setChat((c) => ({ ...c, messages: [...c.messages, newTgMessage(from)] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#a8d5e5] text-black">
      {/* patterned bg */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.4) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.3) 0%, transparent 40%), linear-gradient(160deg, #a8d5e5 0%, #c2e4f0 50%, #a8d5e5 100%)',
        }}
      />

      <div className="relative z-40 border-b border-[#e5e5ea] bg-white text-[#111]">
        <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />
        <div className="flex items-center gap-2.5 px-3 pb-2">
          <ArrowLeftIcon size={19} className="text-[#007aff]" />
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#e5e5ea]">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-[#8e8e93]">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13.5px] font-semibold text-[#111]">
              <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="Nama kontak" />
            </div>
            <div className="truncate text-[10.5px] text-[#8e8e93]">
              <Inline value={chat.contactStatus} onCommit={(v) => patchChat({ contactStatus: v })} placeholder="online" />
            </div>
          </div>
          <VideoIcon size={19} className="text-[#007aff]" />
          <PhoneIcon size={16} className="text-[#007aff]" />
          <DotsIcon size={17} className="text-[#007aff]" />
        </div>
      </div>

      {/* messages */}
      <div className="relative z-10 min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
        {chat.messages.map((m) => (
          <Bubble key={m.id} m={m} onPatch={patchMsg} onRemove={removeMsg} />
        ))}
        {chat.messages.length === 0 && (
          <div className="pt-20 text-center text-[12px] text-neutral-600">Belum ada pesan.</div>
        )}
      </div>

      {/* input bar */}
      <div className="relative z-20 flex items-end gap-1.5 bg-[#f0f2f5] px-2 pb-6 pt-1.5">
        <div className="flex min-h-[36px] flex-1 items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <span className="text-[15px] text-neutral-400"><AppGlyph glyph="😊" /></span>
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
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-neutral-400"
          />
          <span className="text-[13px] text-neutral-400"><AppGlyph glyph="📎" /></span>
        </div>
        <button
          onClick={send}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition-colors ${
            draft.trim() ? 'bg-[#37aee2] text-white' : 'bg-[#517da2] text-white'
          }`}
          aria-label="kirim"
        >
          {draft.trim() ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z" />
            </svg>
          ) : (
            <span className="text-[15px] leading-none"><AppGlyph glyph="🎤" /></span>
          )}
        </button>
      </div>
    </div>
  );
}
