import { useRef, useState } from 'react';
import { ImagePlus, Moon, Sun, Trash2 } from 'lucide-react';
import { newWaMessage, demoWaChat } from './types';
import type { WaChatState, WaMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, DotsIcon, PhoneIcon, VideoIcon } from '../../components/TT';

function Tick({ status }: { status: WaMessage['status'] }) {
  if (status === 'sent') return <span className="text-[10px] text-[#8696a0]">✓</span>;
  if (status === 'delivered') return <span className="text-[10px] text-[#8696a0]">✓✓</span>;
  return <span className="text-[10px] text-[#53bdeb]">✓✓</span>;
}

function Bubble({
  m,
  dark,
  onPatch,
  onRemove,
}: {
  m: WaMessage;
  dark: boolean;
  onPatch: (id: string, patch: Partial<WaMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  const bubbleBg = dark ? (mine ? '#005c4b' : '#202c33') : mine ? '#d9fdd3' : '#ffffff';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[78%] px-3 py-[7px] text-[13px] leading-snug shadow-sm ${
          mine ? 'rounded-[16px] rounded-br-[4px]' : 'rounded-[16px] rounded-bl-[4px]'
        }`}
        style={{ background: bubbleBg, color: dark ? '#e9edef' : '#111' }}
      >
        {/* ekor bubble */}
        <svg
          className={`absolute top-0 h-3 w-3 ${mine ? '-right-[7px]' : '-left-[7px]'}`}
          viewBox="0 0 12 12"
          fill={bubbleBg}
          style={{ transform: mine ? 'scaleX(-1)' : undefined }}
        >
          <path d="M12 0c-2 4-6 7-12 8 3 1 8 1 12-4V0Z" />
        </svg>
        {m.image && (
          <img src={m.image} alt="" className="mb-1 max-h-[180px] w-full rounded-md object-cover" />
        )}
        <Inline
          value={m.text}
          onCommit={(v) => onPatch(m.id, { text: v })}
          placeholder="tulis pesan…"
          multiline
          className="whitespace-pre-wrap"
        />
        <span className={`ml-2 inline-flex translate-y-[2px] items-center gap-1 text-[9.5px] ${dark ? 'text-white/50' : 'text-[#667781]'}`}>
          {m.reaction && <span className="rounded-full bg-white/80 px-1 text-[9px] shadow">{m.reaction}</span>}
          <Inline value={m.time} onCommit={(v) => onPatch(m.id, { time: v })} placeholder="10:30" />
          {mine && <Tick status={m.status} />}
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

export function WaChatScreen({
  chat,
  onPatchChat,
  onPatchMsg,
  onAddMsg,
  onRemoveMsg,
  dark = false,
  wallpaper = null,
}: {
  chat: WaChatState;
  onPatchChat: (patch: Partial<WaChatState>) => void;
  onPatchMsg: (id: string, patch: Partial<WaMessage>) => void;
  onAddMsg: (from: 'me' | 'them', text?: string) => void;
  onRemoveMsg: (id: string) => void;
  dark?: boolean;
  wallpaper?: string | null;
}) {
  const [draft, setDraft] = useState('');

  const send = () => {
    if (!draft.trim()) return;
    onAddMsg('me', draft.trim());
    setDraft('');
  };

  const bg = wallpaper ? '#0b141a' : dark ? '#0b141a' : '#efe7dd';

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: bg }}>
      {/* wallpaper custom */}
      {wallpaper && (
        <div className="pointer-events-none absolute inset-0">
          <img src={wallpaper} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/30" />
        </div>
      )}
      {/* status bar iOS di paling atas */}
      <div className={`relative z-50 ${dark ? 'bg-[#1c1c1e]' : 'bg-white'}`}>
        <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: dark, showWatermark: false }} light={dark} />
      </div>
      {/* WA iOS header: putih, nama hitam, ikon aksi hijau WA */}
      <div className={`relative z-40 border-b text-[#111] ${dark ? 'border-[#2f3336] bg-[#1c1c1e]' : 'border-[#e5e5ea] bg-white'}`} style={{ fontFamily: 'var(--color-ios-font)' }}>
        <div className="flex items-center gap-2.5 px-3 pb-2 pt-1">
          <ArrowLeftIcon size={20} className="shrink-0 text-[#25d366]" />
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#e5e5ea]">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-[#8e8e93]">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className={`min-w-0 flex-1 leading-tight`}>
            <div className={`truncate text-[13.5px] font-semibold ${dark ? 'text-[#e9edef]' : 'text-[#111]'}`}>
              <Inline identity value={chat.contactName} onCommit={(v) => onPatchChat({ contactName: v })} placeholder="Nama kontak" />
            </div>
            <div className="truncate text-[10.5px] text-[#8e8e93]">
              <Inline value={chat.contactStatus} onCommit={(v) => onPatchChat({ contactStatus: v })} placeholder="online" />
            </div>
          </div>
          <VideoIcon size={24} className="text-[#25d366]" />
          <PhoneIcon size={21} className="text-[#25d366]" />
          <DotsIcon size={19} className={dark ? 'text-[#e9edef]' : 'text-[#111]'} />
        </div>
      </div>
      {/* messages + doodle pattern */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-[5px] overflow-y-auto px-3 py-3" style={{ background: wallpaper ? 'transparent' : dark ? '#0b141a' : '#efe7dd' }}>
        {!wallpaper && !dark && (
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='%23000' stroke-width='1.2'%3E%3Ccircle cx='20' cy='20' r='6'/%3E%3Cpath d='M50 15l8 8m0-8-8 8'/%3E%3Ccircle cx='90' cy='25' r='4'/%3E%3Cpath d='M15 55c0-6 5-10 10-10s10 4 10 10'/%3E%3Ccircle cx='60' cy='60' r='8'/%3E%3Cpath d='M85 55l10 10M95 55l-10 10'/%3E%3Cpath d='M20 90l6-10 6 10'/%3E%3Ccircle cx='55' cy='95' r='5'/%3E%3Cpath d='M85 85c4-4 10-4 14 0'/%3E%3C/g%3E%3C/svg%3E\")",
              backgroundSize: '120px 120px',
            }}
          />
        )}
        <div className={`mx-auto rounded-md px-2 py-1 text-[9.5px] shadow-sm ${dark ? 'bg-[#182229] text-white/70' : 'bg-[#fdf4c5] text-[#54656f]'}`}>
          <span className="font-semibold">Hari ini</span>
        </div>
        <div className={`mx-auto max-w-[88%] rounded-lg px-2.5 py-1.5 text-center text-[9px] leading-relaxed shadow-sm ${dark ? 'bg-[#182229] text-[#c4b77d]' : 'bg-[#fff4c4] text-[#667781]'}`}>
          Pesan dan panggilan terenkripsi secara end-to-end. Hanya orang di chat ini yang dapat membaca, mendengar, atau membagikannya.
        </div>
        {chat.messages.map((m) => (
          <Bubble key={m.id} m={m} dark={dark} onPatch={onPatchMsg} onRemove={onRemoveMsg} />
        ))}
        {chat.messages.length === 0 && (
          <div className="my-auto text-center text-[12px] text-[#8696a0]">Belum ada pesan. Ketuk di bawah untuk menambah.</div>
        )}
      </div>

      {/* composer WhatsApp iOS: + hijau, kapsul putih + stiker dalam, kamera & mic luar */}
      <div className={`relative z-10 flex items-center gap-2 px-2 py-1.5 ${dark ? 'bg-[#1c1c1e]' : 'bg-[#f2f2f2]'}`}>
        <div className="flex h-9 w-9 flex-none items-center justify-center text-[#25d366]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v8M8 12h8" strokeLinecap="round" />
          </svg>
        </div>
        <div className={`flex min-h-[38px] flex-1 items-center gap-2 rounded-full border px-3.5 ${dark ? 'border-[#33383e] bg-[#2a2f34]' : 'border-[#d9d9de] bg-white'}`}>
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
            className={`min-w-0 flex-1 bg-transparent font-[16px] outline-none placeholder:text-[#8e8e93] ${dark ? 'text-[#e9edef]' : 'text-[#111]'}`}
            style={{ fontFamily: 'var(--color-ios-font)' }}
          />
          {/* stiker di dalam kolom */}
          <svg className="flex-none" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="1.5">
            <path d="M12 3a9 9 0 1 0 9 9c0-.5-4.5-.5-4.5-4.5S12 3 12 3Z" strokeLinejoin="round" />
            <circle cx="9" cy="10" r="1" fill="#8e8e93" stroke="none" />
            <path d="M9.5 14.5c.7.6 1.5.9 2.5.9" strokeLinecap="round" />
          </svg>
        </div>
        {/* kamera di luar kolom */}
        <svg className="flex-none" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="1.5">
          <rect x="3" y="6" width="14" height="12" rx="2.5" />
          <circle cx="10" cy="12" r="3" />
          <path d="m17 10 4-2.5v9L17 14" strokeLinejoin="round" />
        </svg>
        {/* mic / kirim */}
        {draft.trim() ? (
          <button
            onClick={send}
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#25d366] text-white shadow-sm"
            aria-label="kirim"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z" />
            </svg>
          </button>
        ) : (
          <svg className="flex-none" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="1.5">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7" strokeLinecap="round" />
          </svg>
        )}
      </div>
      {/* safe area bawah */}
      <div className={`h-6 ${dark ? 'bg-[#1c1c1e]' : 'bg-[#f2f2f2]'}`} />
    </div>
  );
}

export function WaChatGenerator() {
  const [chat, setChat] = useState<WaChatState>(() => demoWaChat());
  const [dark, setDark] = useState(false);
  const [wallpaper, setWallpaper] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onPatchChat = (patch: Partial<WaChatState>) => setChat((c) => ({ ...c, ...patch }));
  const onPatchMsg = (id: string, patch: Partial<WaMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const onAddMsg = (from: 'me' | 'them', text = '') =>
    setChat((c) => ({ ...c, messages: [...c.messages, { ...newWaMessage(from), text }] }));
  const onRemoveMsg = (id: string) =>
    setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));

  const onPickWallpaper = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setWallpaper(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <WaChatScreen
        chat={chat}
        onPatchChat={onPatchChat}
        onPatchMsg={onPatchMsg}
        onAddMsg={onAddMsg}
        onRemoveMsg={onRemoveMsg}
        dark={dark}
        wallpaper={wallpaper}
      />
      {/* panel kontrol di bawah preview */}
      <div className="mx-auto mt-4 flex max-w-[397px] items-center justify-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-blush-100">
        <button
          onClick={() => setDark((v) => !v)}
          className="rounded-full bg-blush-50 px-3 py-1.5 text-[11.5px] font-bold text-ink-700 ring-1 ring-blush-100"
          aria-label={dark ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
        >
          {dark ? <><Sun size={14} aria-hidden="true" /> Light</> : <><Moon size={14} aria-hidden="true" /> Dark</>}
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-full bg-blush-50 px-3 py-1.5 text-[11.5px] font-bold text-ink-700 ring-1 ring-blush-100"
          aria-label="Pilih wallpaper chat"
        >
          <ImagePlus size={14} aria-hidden="true" /> Wallpaper
        </button>
        {wallpaper && (
          <button
            onClick={() => setWallpaper(null)}
            className="rounded-full bg-blush-50 px-3 py-1.5 text-[11.5px] font-bold text-ink-700 ring-1 ring-blush-100"
            aria-label="Hapus wallpaper"
          >
            <Trash2 size={14} aria-hidden="true" /> Hapus
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => onPickWallpaper(e.target.files?.[0] ?? null)}
        />
      </div>
    </div>
  );
}
