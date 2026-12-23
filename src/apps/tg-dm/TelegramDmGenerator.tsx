import { AppGlyph } from '../../components/AppGlyph';
import { useRef, useState } from 'react';
import type { TgDmState, TgDmMessage } from './types';
import { demoTgDm, newTgDmMessage } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon } from '../../components/TT';

function TgBubble({
  m,
  dark,
  onPatch,
  onRemove,
}: {
  m: TgDmMessage;
  dark: boolean;
  onPatch: (id: string, p: Partial<TgDmMessage>) => void;
  onRemove: (id: string) => void;
}) {
  const mine = m.from === 'me';
  const bg = mine ? (dark ? '#2b5278' : '#effdde') : dark ? '#182533' : '#ffffff';
  const fg = dark ? '#ffffff' : '#000000';
  return (
    <div className={`group/msg flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className="relative max-w-[78%] rounded-[14px] px-3 py-1.5 text-[13.5px] leading-snug shadow-sm"
        style={{ background: bg, color: fg, borderTopRightRadius: mine ? 4 : undefined, borderTopLeftRadius: mine ? undefined : 4 }}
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

export function TelegramDmGenerator() {
  const [chat, setChat] = useState<TgDmState>(() => demoTgDm());
  const [draft, setDraft] = useState('');
  const [dark, setDark] = useState(false);
  const [wallpaper, setWallpaper] = useState<string | null>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const wallpaperRef = useRef<HTMLInputElement>(null);

  const onPickAvatar = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setChat((c) => ({ ...c, contactAvatar: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const onPickWallpaper = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setWallpaper(String(reader.result));
    reader.readAsDataURL(file);
  };

  const patchChat = (p: Partial<TgDmState>) => setChat((c) => ({ ...c, ...p }));
  const patchMsg = (id: string, p: Partial<TgDmMessage>) =>
    setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...p } : m)) }));
  const removeMsg = (id: string) => setChat((c) => ({ ...c, messages: c.messages.filter((m) => m.id !== id) }));
  const addMsg = (from: 'me' | 'them') =>
    setChat((c) => ({ ...c, messages: [...c.messages, newTgDmMessage(from)] }));

  const send = () => {
    if (!draft.trim()) return;
    addMsg('me');
    setDraft('');
  };

  const wallpaperBg = dark
    ? 'linear-gradient(160deg, #0e1621 0%, #131e2b 50%, #0e1621 100%)'
    : 'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.5) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.4) 0%, transparent 40%), linear-gradient(160deg, #a8d5e5 0%, #c8e4f0 50%, #a8d5e5 100%)';

  return (
    <div className="absolute inset-0 flex flex-col text-black">
      {/* wallpaper */}
      <div className="absolute inset-0" style={{ background: wallpaperBg }}>
        {wallpaper && (
          <>
            <img src={wallpaper} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-black/20" />
          </>
        )}
      </div>

      {/* header Telegram iOS: chevron biru, nama tengah, avatar kanan */}
      <div className="relative z-40" style={{ background: dark ? '#17212b' : 'rgba(255,255,255,0.92)', backdropFilter: 'blur(10px)' }}>
        <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: dark, showWatermark: false }} light={dark} />
        <div className="flex items-center gap-2 px-3 pb-2">
          <ArrowLeftIcon size={20} className="shrink-0 text-[#007aff]" />
          <div className="min-w-0 flex-1 text-center leading-tight">
            <div className={`truncate text-[14px] font-semibold ${dark ? 'text-white' : 'text-[#111]'}`}>
              <Inline identity value={chat.contactName} onCommit={(v) => patchChat({ contactName: v })} placeholder="Nama kontak" />
            </div>
            <div className="truncate text-[10.5px] text-[#8e8e93]">
              <Inline value={chat.contactStatus} onCommit={(v) => patchChat({ contactStatus: v })} placeholder="online" />
            </div>
          </div>
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#37aee2] to-[#1e96c8]">
            {chat.contactAvatar ? (
              <img src={chat.contactAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-white">
                {(chat.contactName || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* messages */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3">
        <div
          className="mx-auto rounded-full px-2.5 py-1 text-[9.5px] font-medium shadow-sm"
          style={{ background: dark ? '#ffffff18' : '#ffffffcc', color: dark ? '#fff' : '#54656f' }}
        >
          Hari ini
        </div>
        {chat.messages.map((m) => (
          <TgBubble key={m.id} m={m} dark={dark} onPatch={patchMsg} onRemove={removeMsg} />
        ))}
        {chat.messages.length === 0 && (
          <div className="pt-20 text-center text-[12px] text-neutral-600">Belum ada pesan.</div>
        )}
      </div>

      {/* composer Telegram iOS: paperclip luar kiri, kapsul + emoji dalam, mic luar kanan */}
      <div className="relative z-20 flex items-center gap-2 px-2 pb-1 pt-1.5">
        {/* paperclip di luar */}
        <svg className="flex-none" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#007aff" strokeWidth="1.6">
          <path d="M21.4 11.05 12.5 20a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.67 3.67 0 0 1 5.18 5.18l-8.48 8.49a1.83 1.83 0 0 1-2.6-2.6l7.79-7.78" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div
          className="flex min-h-[38px] flex-1 items-center gap-2 rounded-full border px-3.5"
          style={{
            background: dark ? '#2b5278' : '#fff',
            borderColor: dark ? '#3a5a82' : '#e5e5ea',
          }}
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
            placeholder="Pesan"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#8e8e93]"
            style={{ fontFamily: 'var(--color-ios-font)', color: dark ? '#fff' : '#111' }}
          />
          {/* emoji/stiker dalam kolom */}
          <svg className="flex-none" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 14.5c.9 1 2.1 1.5 3.5 1.5s2.6-.5 3.5-1.5" strokeLinecap="round" />
            <circle cx="9" cy="10" r="1" fill="#8e8e93" stroke="none" />
            <circle cx="15" cy="10" r="1" fill="#8e8e93" stroke="none" />
          </svg>
        </div>
        {/* mic / kirim di luar */}
        {draft.trim() ? (
          <button
            onClick={send}
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#37aee2] text-white shadow-sm"
            aria-label="kirim"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z" />
            </svg>
          </button>
        ) : (
          <svg className="flex-none" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#007aff" strokeWidth="1.6">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3.5 0h7" strokeLinecap="round" />
          </svg>
        )}
      </div>
      {/* safe area */}
      <div className={`h-6 ${dark ? 'bg-[#0e1621]' : 'bg-[#a8d5e5]'}`} />

      {/* panel kontrol */}
      <div className="absolute -bottom-14 left-1/2 z-30 flex -translate-x-1/2 gap-2 rounded-2xl bg-white p-2 shadow-md ring-1 ring-blush-100">
        <button
          onClick={() => setDark((v) => !v)}
          className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100"
        >
          {dark ? <><AppGlyph glyph="☀" /> Light</> : <><AppGlyph glyph="🌙" /> Dark</>}
        </button>
        <button
          onClick={() => avatarRef.current?.click()}
          className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100"
        >
          <AppGlyph glyph="🖼" /> Foto Profil
        </button>
        <button
          onClick={() => wallpaperRef.current?.click()}
          className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100"
        >
          <AppGlyph glyph="🎨" /> Wallpaper
        </button>
        {(chat.contactAvatar || wallpaper) && (
          <button
            onClick={() => {
              setChat((c) => ({ ...c, contactAvatar: null }));
              setWallpaper(null);
            }}
            className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100"
          >
            ✕ Reset
          </button>
        )}
        <input ref={avatarRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => onPickAvatar(e.target.files?.[0] ?? null)} />
        <input ref={wallpaperRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => onPickWallpaper(e.target.files?.[0] ?? null)} />
      </div>
    </div>
  );
}
