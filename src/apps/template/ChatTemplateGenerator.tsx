import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { TemplateTheme } from '../../templates';
import { THEMES } from '../../templates';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, DotsIcon, PhoneIcon, VideoIcon } from '../../components/TT';

const uid = () => Math.random().toString(36).slice(2, 10);

export interface TplMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  reaction: string;
  image: string | null;
}

export interface TplChatState {
  contactName: string;
  contactAvatar: string | null;
  contactStatus: string;
  messages: TplMessage[];
}

function demoChat(): TplChatState {
  return {
    contactName: 'Aaron',
    contactAvatar: null,
    contactStatus: 'online',
    messages: [
      { id: uid(), from: 'them', text: 'kamu udah pulang?', time: '21:02', reaction: '', image: null },
      { id: uid(), from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04', reaction: '', image: null },
      { id: uid(), from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05', reaction: '❤️', image: null },
      { id: uid(), from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07', reaction: '', image: null },
      { id: uid(), from: 'them', text: 'nggak apa-apa. besok aku jemput jam 7 ya', time: '21:09', reaction: '', image: null },
    ],
  };
}

function Bubble({
  m,
  theme,
  onPatch,
  onRemove,
}: {
  m: TplMessage;
  theme: TemplateTheme;
  onPatch: (id: string, p: Partial<TplMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className="relative max-w-[78%] rounded-[14px] px-3 py-1.5 text-[13px] leading-snug shadow-sm"
        style={{
          background: mine ? theme.bubbleOut : theme.bubbleIn,
          color: mine ? theme.bubbleOutText : theme.bubbleInText,
          borderTopRightRadius: mine ? 4 : undefined,
          borderTopLeftRadius: mine ? undefined : 4,
        }}
      >
        {m.image && <img src={m.image} alt="" className="mb-1 max-h-[170px] rounded-xl object-cover" />}
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
        />
        <span className="ml-2 inline-flex translate-y-[2px] items-center gap-1 text-[9.5px] opacity-60">
          {m.reaction && <span className="rounded-full bg-white/80 px-1 text-[9px] shadow">{m.reaction}</span>}
          <Inline value={m.time} onCommit={(v) => onPatch(m.id, { time: v })} placeholder="21:14" />
          {mine && <span>✓✓</span>}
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

/**
 * Generator chat universal: dipakai banyak aplikasi via tema.
 * Semua teks bisa diklik untuk edit, foto bisa diklik untuk upload.
 */
export function ChatTemplateGenerator({ themeKey }: { themeKey: string }) {
  const theme = THEMES[themeKey] ?? THEMES.wa;
  const [chat, setChat] = useState<TplChatState>(() => demoChat());
  const [draft, setDraft] = useState('');

  const patchChat = (p: Partial<TplChatState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<TplMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') =>
    setChat((c) => ({ ...c, messages: [...c.messages, { id: uid(), from, text: '', time: '21:14', reaction: '', image: null }] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  const dark = themeKey === 'discord' || themeKey === 'telegramDark';

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: theme.chatBg, color: theme.bubbleInText }}>
      {/* header */}
      <div className="relative z-40" style={{ background: theme.headerBg, color: theme.headerText }}>
        <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />
        <div className="flex items-center gap-2.5 px-3 pb-2">
          <ArrowLeftIcon size={19} />
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-current opacity-20">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[13px] font-bold opacity-100">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13.5px] font-semibold">
              <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="Nama kontak" />
            </div>
            <div className="truncate text-[10.5px] opacity-75">
              <Inline value={chat.contactStatus} onCommit={(v) => patchChat({ contactStatus: v })} placeholder="online" />
            </div>
          </div>
          <VideoIcon size={23} />
          <PhoneIcon size={20} />
          <DotsIcon size={19} />
        </div>
      </div>

      {/* messages */}
      <div className="relative z-10 min-h-0 flex-1 space-y-1.5 overflow-y-auto no-scrollbar px-3 py-3">
        <div className="mx-auto w-max rounded-md px-2 py-1 text-[9.5px] opacity-70" style={{ background: dark ? '#ffffff22' : '#00000011' }}>
          Hari ini
        </div>
        {chat.messages.map((m) => (
          <Bubble key={m.id} m={m} theme={theme} onPatch={patchMsg} onRemove={removeMsg} />
        ))}
        {chat.messages.length === 0 && (
          <div className="pt-20 text-center text-[12px] opacity-60">Belum ada pesan.</div>
        )}
      </div>

      {/* input bar */}
      <div className="relative z-20 flex items-end gap-1.5 px-2 pb-6 pt-1.5" style={{ background: dark ? '#1f2b36' : '#f0f2f5' }}>
        <div className="flex min-h-[36px] flex-1 items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
          <span className="text-[15px] opacity-50"><AppGlyph glyph="😊" /></span>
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
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-black outline-none placeholder:opacity-50"
          />
          <span className="text-[13px] opacity-50"><AppGlyph glyph="📎" /></span>
          <span className="text-[13px] opacity-50"><AppGlyph glyph="📷" /></span>
        </div>
        <button
          onClick={send}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-colors"
          style={{ background: theme.accent }}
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
