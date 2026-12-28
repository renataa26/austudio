import { useContext, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { THEMES, deviceSize, uid } from './data';
import type { Cmt, Msg, PlatformId, Scene, Theme } from './data';
import { Icon, SignalBars, WifiGlyph, BatteryGlyph } from './icons';
import { AppProfileScreen, SpotifyPlaylistScreen, SpotifyBlendScreen } from './Profiles';
import { WhatsAppChats, CallsScreen, VideoCallScreen, ContactsScreen, ImessageInbox, GenericInbox, DiscordVCScreen } from './Inboxes';
import { InlineText, EditCtx, useEditable, useGo } from './Inline';
import { BrandLogo } from './BrandLogo';
import { IncomingCallScreen, NoticeScreen, ReplyChainScreen, EmailScreen } from './Formats';
import { XChatScreen, XRepliesScreen, XThreadScreen, XActivityScreen, XBlockScreen } from './XScreens';
import { TelegramChatScreen, SnapChatScreen, SnapStoryScreen, SnapProfileScreen, TelegramProfileScreen, TelegramChatsScreen, TelegramChannelScreen } from './SnapTgScreens';
import { BeRealPostScreen, BeRealCaptureScreen, SaldoScreen, NewsTvScreen, NewsBreakingScreen, NewsPaperScreen } from './ExtraScreens';
import { IOSAppIcon, IOS_DOCK_APPS } from './IOSApps';
import { IOSWidget, IOS_WIDGETS } from './HomeWidgets';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const hexLum = (c: string) => {
  if (!c || c.startsWith('linear') || c.startsWith('rgb(') === false && !c.startsWith('#')) return 0.5;
  if (!c.startsWith('#')) return 0.5;
  const h = c.slice(1);
  const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const GROUP_COLORS = ['#e1306c', '#2f80ed', '#27ae60', '#d97706', '#8e44ad', '#0e9aa7'];

export interface Ctx {
  s: Scene;
  t: Theme;
  dark: boolean;
  accent: string;
  chatBg: string;
  headerBg: string;
  headerText: string;
  inBg: string;
  inText: string;
  outBg: string;
  outText: string;
  tick: string;
  outFill: string;
  inFill: string;
  border: string;
}

export function ctxOf(s: Scene): Ctx {
  const t = THEMES[s.platform];
  const dark = s.display.dark || t.dark;
  const outBg = s.display.showColors && s.display.outColor ? s.display.outColor : dark ? t.outBgDark : t.outBg;
  const inBg = s.display.showColors && s.display.inColor ? s.display.inColor : dark ? t.inBgDark : t.inBg;
  const outText = s.display.showColors && s.display.outColor ? (hexLum(s.display.outColor) > 0.6 ? '#111' : '#fff') : dark ? t.outTextDark : t.outText;
  const inText = s.display.showColors && s.display.inColor ? (hexLum(s.display.inColor) > 0.6 ? '#111' : '#fff') : dark ? t.inTextDark : t.inText;
  const headerBg = dark ? t.headerBgDark : t.headerBg;
  const headerText = dark ? t.headerTextDark : t.headerText;
  const chatBg = dark ? t.chatBgDark : t.chatBg;
  return {
    s, t, dark, accent: t.accent, chatBg, headerBg, headerText, inBg, inText, outBg, outText,
    tick: t.tick, outFill: outBg.startsWith('linear') ? '#4a5df9' : outBg, inFill: inBg,
    border: dark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.22)',
  };
}

export function Avatar({ src, name, size = 34, bg = '#b9c0cc', pick }: { src?: string; name: string; size?: number; bg?: string; pick?: (v: string | undefined) => void }) {
  const editable = useEditable();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const onPick = (f?: File) => {
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => pick?.(String(fr.result));
    fr.readAsDataURL(f);
  };
  const clickable = editable && !!pick;
  const common = clickable ? { style: { cursor: 'copy' as const }, title: 'Klik untuk ganti foto', onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); fileRef.current?.click(); } } : {};
  if (src) {
    return (
      <>
        <img src={src} alt="" className="ch-ava" {...common} style={{ width: size, height: size, ...(clickable ? { cursor: 'copy' } : {}) }} />
        {clickable && <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onPick(e.target.files?.[0]); e.currentTarget.value = ''; }} />}
      </>
    );
  }
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <>
      <span className="ch-ava" {...common} style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.38), ...(clickable ? { cursor: 'copy' } : {}) }}>{initials}</span>
      {clickable && <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onPick(e.target.files?.[0]); e.currentTarget.value = ''; }} />}
    </>
  );
}


/** Gambar yang bisa diganti langsung dari layar: klik → pilih file → ganti. */
export function EditableImg({ src, onPick, style, alt = '', className, fallback }: {
  src?: string; onPick: (v: string | undefined) => void; style?: CSSProperties; alt?: string; className?: string;
  fallback?: ReactNode;
}) {
  const editable = useEditable();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const pick = (f?: File) => {
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => onPick(String(fr.result));
    fr.readAsDataURL(f);
  };
  const cls = `${className || ''} ${editable ? 'editable-img' : ''}`;
  return (
    <>
      {src ? (
        <img src={src} alt={alt} className={cls} style={style} onClick={(e) => { if (editable) { e.stopPropagation(); fileRef.current?.click(); } }} />
      ) : (
        <div className={cls} style={{ ...style, display: 'grid', placeItems: 'center', cursor: 'pointer' }} onClick={(e) => { if (e.target === e.currentTarget && !editable) return; if (editable) { e.stopPropagation(); fileRef.current?.click(); } }}>
          {fallback || <span style={{ opacity: .3 }}><Icon name="image" size={40} /></span>}
        </div>
      )}
      {editable && <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.currentTarget.value = ''; }} />}
    </>
  );
}



/** Deck story: gabungkan st.stories (banyak) atau satu story tunggal; bisa digeser (swipe/tap). */
function useStoryDeck(s: Scene) {
  const st = s.story;
  const items = st.stories && st.stories.length
    ? st.stories
    : [{ id: 'single', photo: st.photo, caption: st.caption, time: st.time, music: st.music }];
  const [rawIdx, setIdx] = useState(0);
  const idx = Math.min(rawIdx, items.length - 1);
  const cur = items[idx];
  const next = () => setIdx((i) => Math.min(i + 1, items.length - 1));
  const prev = () => setIdx((i) => Math.max(i - 1, 0));
  return { items, idx, cur, setIdx, next, prev, multi: items.length > 1 };
}

/** Hook sederhana: klik area gambar → pilih file → ganti gambar di layar. */
function useImagePicker(onPick: (dataUrl: string) => void) {
  const editable = useEditable();
  const ref = useRef<HTMLInputElement | null>(null);
  const el = editable ? (
    <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => {
      const f = e.target.files?.[0];
      if (f) { const fr = new FileReader(); fr.onload = () => onPick(String(fr.result)); fr.readAsDataURL(f); }
      e.currentTarget.value = '';
    }} />
  ) : null;
  const open = () => ref.current?.click();
  return { open, el, editable };
}

export function Verified({ color = '#1d9bf0', size = 13 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none' }}>
      <path d="M12 1.8l2.5 2.2 3.3-.4 1 3.2 2.9 1.7-1.2 3.1 1.2 3.1-2.9 1.7-1 3.2-3.3-.4L12 22.2l-2.5-2.2-3.3.4-1-3.2L2.3 15.5 3.5 12.4 2.3 9.3l2.9-1.7 1-3.2 3.3.4z" fill={color} />
      <path d="M7.5 12.2l3 3 6-6.2" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Status bar                                                          */
/* ------------------------------------------------------------------ */

export function PhoneStatusBar({ c, iconColor }: { c: Ctx; iconColor: string }) {
  const s = c.s.status;
  if (!s.show) return null;
  const android = c.s.device.kind === 'android';
  /* status bar transparan: menyatu dengan latar layar (tanpa panel belakang) */
  return (
    <div className={`sb ${android ? 'android' : ''}`} style={{ color: iconColor, background: 'transparent' }}>
      <span>{s.clock}</span>
      <span className="right">
        {android && s.carrier && <span className="net" style={{ fontWeight: 500 }}>{s.carrier}</span>}
        <span className="net" style={{ fontSize: android ? 10.5 : 11.5 }}>{s.wifi && s.network === 'Wi-Fi' ? 'Wi-Fi' : s.network}</span>
        <SignalBars color={iconColor} level={s.signal} />
        {s.wifi && <WifiGlyph color={iconColor} />}
        <BatteryGlyph pct={s.battery} color={iconColor} />
        {android && <span className="pct">{s.battery}%</span>}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat                                                                */
/* ------------------------------------------------------------------ */

function Tail({ side, fill }: { side: 'in' | 'out'; fill: string }) {
  return (
    <svg className={`ch-tail ${side}`} viewBox="0 0 9 15" style={{ transform: side === 'out' ? 'scaleX(-1)' : undefined }} aria-hidden>
      <path d="M9 0C8 6 4.5 10.5 0 14c3 1 6.5 .8 9-1.5z" fill={fill} />
    </svg>
  );
}

function Bubble({ c, m, selected, onSelect, sender }: { c: Ctx; m: Msg; selected?: boolean; onSelect?: (id: string) => void; sender?: { name: string; color: string } }) {
  const mine = m.side === 'out';
  const bg = mine ? c.outBg : c.inBg;
  const fg = mine ? c.outText : c.inText;
  const fill = mine ? c.outFill : c.inFill;
  const radius = c.s.display.bubbleRadius || c.t.radius;
  const tail = c.t.tail;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const style: CSSProperties = {
    background: bg, color: fg, borderRadius: radius,
    boxShadow: c.dark ? 'none' : '0 1px 1px rgba(0,0,0,.08)',
    outline: selected ? '2px solid #5b5bd6' : undefined, outlineOffset: 2,
    fontSize: c.s.display.fontSize,
  };
  return (
    <div className={`ch-row ${m.side}`} style={{ flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
      {sender && !mine && <span style={{ fontSize: 11, fontWeight: 600, color: sender.color, margin: '2px 0 1px 6px' }}>{sender.name}</span>}
      <div
        className={`ch-bubble ${tail ? (mine ? 'tailr' : 'taill') : ''}`}
        style={style}
        onClick={() => onSelect?.(m.id)}
      >
        {tail && <Tail side={m.side} fill={fill} />}
        {m.kind === 'photo' && (
          m.image
            ? <img src={m.image} alt="" className="ch-photo" style={{ borderRadius: Math.max(6, radius - 6) }} />
            : <div className="ch-photo-ph" style={{ borderRadius: Math.max(6, radius - 6) }}><Icon name="image" size={26} /></div>
        )}
        {m.kind === 'voice' && (
          <div className="ch-voice">
            <Icon name="play" size={17} />
            <span className="wave">
              {[6, 12, 18, 10, 16, 8, 20, 14, 9, 17, 11, 19, 7, 13, 16, 10, 18, 8, 12, 15, 9, 14].map((h, i) => (
                <i key={i} style={{ height: h }} />
              ))}
            </span>
            <span className="dur">{m.dur || '0:07'}</span>
          </div>
        )}
        {m.kind === 'call' && (
          <div className="ch-call">
            <Icon name="phone" size={16} />
            <span>{m.text || (m.callType === 'missed' ? 'Missed call' : 'Call ended')}</span>
            {m.dur && <span className="dur" style={{ opacity: .6, fontSize: 11 }}>{m.dur}</span>}
          </div>
        )}
        {m.kind === 'sticker' && (
          <div style={{ fontSize: 46, lineHeight: 1 }}>{m.text || '🙂'}</div>
        )}
        {(m.kind === 'text' || m.kind === 'location') && (
          <span>
            {m.kind === 'location' && <Icon name="external" size={13} />}{' '}
            <InlineText value={m.text} onChange={(v) => onUpdate((d) => { const mm = d.messages.find((x) => x.id === m.id); if (mm) mm.text = v; })} style={{ whiteSpace: 'pre-wrap' }} placeholder="message" />
          </span>
        )}
        {m.kind !== 'sticker' && m.kind !== 'photo' && (
          <span className="meta">
            {m.text && (m.kind === 'text' || m.kind === 'location') ? '' : ''}
            {m.time}
            {c.t.ticks && mine && (
              <span style={{ color: m.status === 'read' ? c.tick : 'inherit' }}>
                {m.status === 'sent' ? '✓' : '✓✓'}
              </span>
            )}
          </span>
        )}
        {m.kind === 'photo' && (
          <span className="meta" style={{ float: 'none', display: 'flex', justifyContent: 'flex-end', margin: '4px 0 0' }}>{m.time}</span>
        )}
        {m.reaction && (
          <span className={`ch-reaction ${m.side}`}>{m.reaction}</span>
        )}
      </div>
    </div>
  );
}

function ChatComposer({ c, wallpaper }: { c: Ctx; wallpaper: boolean }) {
  const { t } = c;
  const onUpdateC = useContext(EditCtx) ?? (() => {});
  const dark = c.dark;
  const tx = dark ? '#f5f5f5' : '#262626';
  const send = () => {
    const text = (c.s.composerText ?? '').trim();
    if (!text) return;
    onUpdateC((d) => {
      d.messages.push({ id: uid(), side: 'out', kind: 'text', text, time: d.status.clock, status: 'read' });
      d.composerText = '';
    });
  };

  /* Discord: pill abu gelap "Message @user" di dalam channel */
  if (t.id === 'discord') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 22, background: '#313338' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#383a40', display: 'grid', placeItems: 'center', color: '#b5bac1', flex: 'none' }}><Icon name="plus" size={20} /></div>
        <div style={{ flex: 1, height: 40, borderRadius: 8, background: '#383a40', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 14, color: '#949ba4' }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder={`Message #${(c.s.contact.handle || 'studio').replace(/^#?/, '')}`} /></span>
          <Icon name="gallery" size={20} /><Icon name="gift" size={20} /><Icon name="smile" size={20} />
        </div>
      </div>
    );
  }

  /* WhatsApp: tombol + hijau, pill putih "Message" dengan kamera & stiker, tombol mic hijau */
  if (t.id === 'whatsapp') {
    return (
      <div className="ch-comp" style={{ background: wallpaper ? 'transparent' : dark ? '#1f2c33' : '#f0f2f2', paddingBottom: 26, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#25d366', color: '#fff' }}>
          <Icon name="plus" size={24} strokeWidth={2.4} />
        </span>
        <div className="inp" style={{ background: dark ? '#2a3942' : '#fff', color: dark ? '#e9edef' : '#111b21', border: 'none', boxShadow: dark ? 'none' : '0 1px 2px rgba(11,20,26,.12)', height: 38, borderRadius: 19 }}>
          <span style={{ opacity: 1, flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Message" /></span>
          <Icon name="camera" size={19} style={{ color: dark ? '#8696a0' : '#667781' }} />
          <Icon name="sticker" size={19} style={{ color: dark ? '#8696a0' : '#667781', marginLeft: 9 }} />
        </div>
        <span onClick={send} style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#25d366', color: '#fff', cursor: 'pointer' }}>
          <Icon name="mic" size={20} />
        </span>
      </div>
    );
  }

  /* iMessage: tombol + abu, pill "iMessage" dengan ikon mic di dalam */
  if (t.id === 'imessage') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26 }}>
        <span className="round" style={{ background: dark ? '#26252a' : '#e9e9eb', color: dark ? '#98989f' : '#1c1c1e' }}><Icon name="plus" size={19} /></span>
        <div className="inp" style={{ borderRadius: 19, color: dark ? '#8e8e93' : '#8e8e93', border: 'none', background: dark ? '#26252a' : '#fff', boxShadow: dark ? 'none' : '0 1px 1px rgba(0,0,0,.1)' }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="iMessage" /></span>
          <Icon name="mic" size={16} />
        </div>
      </div>
    );
  }

  /* Instagram DM: + dan kamera bulat, pill "Message…" dengan galeri/stiker/heart, tombol send biru */
  if (t.id === 'instagram') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, borderTop: `1px solid ${c.border}`, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#262626' : '#efefef', color: tx }}>
          <Icon name="plus" size={21} strokeWidth={2.2} />
        </span>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#262626' : '#efefef', color: tx }}>
          <Icon name="camera" size={20} />
        </span>
        <div className="inp" style={{ color: '#8e8e93', border: `1px solid ${c.border}`, borderRadius: 19, height: 38 }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Message…" /></span>
          <Icon name="image" size={18} />
          <Icon name="sticker" size={18} style={{ marginLeft: 8 }} />
          <Icon name="heart" size={18} style={{ marginLeft: 8 }} />
        </div>
        <span onClick={send} style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#0095f6', color: '#fff', cursor: 'pointer' }}>
          <Icon name="send" size={19} strokeWidth={1.9} />
        </span>
      </div>
    );
  }

  /* Messenger: + dan galeri bulat biru muda, pill "Message" + kamera/mic, tombol like biru */
  if (t.id === 'messenger') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#0084ff', color: '#fff' }}><Icon name="plus" size={21} strokeWidth={2.2} /></span>
        <div className="inp" style={{ color: '#8e8e93', border: `1px solid ${c.border}`, borderRadius: 19, height: 38 }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Message…" /></span>
          <Icon name="image" size={18} />
          <Icon name="camera" size={18} style={{ marginLeft: 8 }} />
          <Icon name="mic" size={18} style={{ marginLeft: 8 }} />
        </div>
        <span onClick={send} style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#0084ff', color: '#fff', cursor: 'pointer' }}><Icon name="heart" size={17} /></span>
      </div>
    );
  }

  /* X DM: pill "Start a new message" + ikon galeri, bulat kanan biru */
  if (t.id === 'x') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, borderTop: `1px solid ${c.border}`, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#2f3336' : '#eff3f4', color: c.headerText }}><Icon name="image" size={19} /></span>
        <div className="inp" style={{ color: '#8b98a5', borderRadius: 20, border: `1px solid ${c.border}`, height: 38 }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Start a new message" /></span>
        </div>
        <span onClick={send} style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#1d9bf0', color: '#fff', cursor: 'pointer' }}><Icon name="send" size={17} strokeWidth={1.9} /></span>
      </div>
    );
  }

  /* LinkedIn Messaging: pill "Write a message…" dengan ikon galeri + tombol send biru */
  if (t.id === 'linkedin') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, borderTop: `1px solid ${c.border}`, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#38434f' : '#eef3f8', color: '#0a66c2' }}><Icon name="plus" size={20} /></span>
        <div className="inp" style={{ color: dark ? '#a3adb8' : '#666666', border: `1px solid ${c.border}`, borderRadius: 20, height: 38 }}>
          <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Write a message…" /></span>
          <Icon name="image" size={18} />
          <Icon name="sticker" size={18} style={{ marginLeft: 8 }} />
        </div>
        <span onClick={send} style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#0a66c2', color: '#fff', cursor: 'pointer' }}><Icon name="send" size={17} strokeWidth={1.9} /></span>
      </div>
    );
  }

  return (
    <div className="ch-comp" style={{ paddingBottom: 26 }}>
      <span className="round" style={{ background: dark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.14)', color: c.headerText }}><Icon name="plus" size={19} /></span>
      <div className="inp" style={{ color: c.headerText, opacity: 1, borderColor: c.border }}>
        <span style={{ flex: 1 }}><InlineText value={c.s.composerText ?? ''} onChange={(v) => onUpdateC((d) => { d.composerText = v; })} onEnter={send} placeholder="Message…" /></span>
        <Icon name="image" size={17} />
      </div>
      <span onClick={send} className="round" style={{ background: c.accent, color: '#fff', cursor: 'pointer' }}><Icon name="send" size={16} /></span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tab bar TikTok (ikon asli: Home, Friends, +, Inbox kotak gelembung) */
/* ------------------------------------------------------------------ */

function TikTokTabBar({ active = 0 }: { active?: 0 | 1 | 2 | 3 | 4 }) {
  const items: [string, string][] = [['home', 'Home'], ['users', 'Friends'], ['plus', ''], ['tiktokInbox', 'Inbox'], ['user', 'Profile']];
  return (
    <div style={{ flex: 'none', height: 57, padding: '6px 4px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', background: '#000', color: '#fff' }}>
      {items.map(([name, label], i) => (
        <div key={name} style={{ minWidth: 56, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 10, color: i === active ? '#fff' : '#b0b0b0', fontWeight: 600, position: 'relative' }}>
          {i === 2 ? (
            <span style={{ width: 44, height: 29, borderRadius: 9, display: 'grid', placeItems: 'center', background: '#fff', color: '#111', boxShadow: '-2.5px 0 0 #25f4ee, 2.5px 0 0 #fe2c55' }}>
              <Icon name="plus" size={20} strokeWidth={2.6} />
            </span>
          ) : name === 'tiktokInbox' ? (
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              <Icon name="tiktokInbox" size={24} strokeWidth={1.8} />
              <span style={{ position: 'absolute', top: -3, right: -6, minWidth: 15, height: 15, padding: '0 3px', borderRadius: 99, background: '#fe2c55', color: '#fff', fontSize: 9, fontWeight: 700, display: 'grid', placeItems: 'center' }}>9</span>
            </span>
          ) : (
            <Icon name={name} size={24} strokeWidth={1.8} style={i === active ? { fill: '#fff' } : undefined} />
          )}
          {label && <span>{label}</span>}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat TikTok — mengikuti layar DM aplikasi asli (TheFake)            */
/* ------------------------------------------------------------------ */

function TikTokChat({ s, selectedMsg, onSelectMsg }: { s: Scene; selectedMsg?: string | null; onSelectMsg?: (id: string) => void }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const timeline = s.timeline ?? 'Today 9:41 AM';
  const { t } = c;
  const handle = s.contact.handle?.startsWith('@') ? s.contact.handle : `@${(s.contact.handle || s.contact.name).replace(/\s+/g, '').toLowerCase()}`;
  const bg = c.chatBg;
  const fg = c.headerText;
  const hh = handle.replace(/^@/, '');
  const goTT = useGo();
  const sendTT = () => {
    const text = (s.composerText ?? '').trim();
    if (!text) return;
    onUpdate((d) => {
      d.messages.push({ id: uid(), side: 'out', kind: 'text', text, time: d.status.clock, status: 'sent' });
      d.composerText = '';
    });
  };
  return (
    <div className="screen" style={{ background: bg, color: fg, display: 'flex', flexDirection: 'column' }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      {/* header: back, avatar, nama, telepon, titik tiga (persis DM TikTok) */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '4px 14px 8px' }}>
        <Icon name="back" size={24} strokeWidth={2} onClick={() => goTT?.('inbox')} style={{ color: fg, marginLeft: -4, cursor: goTT ? 'pointer' : undefined }} />
        <Avatar src={s.contact.avatar} name={s.contact.name} size={32} bg={t.brand} pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />
        <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })}
          style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} />
        {s.contact.verified && <Verified color="#00aed0" size={14} />}
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 18, color: fg }}>
          <Icon name="flag" size={22} strokeWidth={1.8} />
          <Icon name="more" size={22} strokeWidth={2.2} />
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 12px 0', display: 'flex', flexDirection: 'column' }}>
        {/* profil besar + tanggal (TikTok menampilkan ini di awal percakapan) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '22px 0 16px' }}>
          <Avatar src={s.contact.avatar} name={s.contact.name} size={82} bg={t.brand} pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />
          <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })}
            style={{ fontSize: 18, fontWeight: 700, marginTop: 4, textAlign: 'center' }} />
          <InlineText value={handle} onChange={(v) => onUpdate((d) => { d.contact.handle = v.startsWith('@') || !v ? v : `@${v}`; })}
            style={{ fontSize: 13.5, color: '#757479', textAlign: 'center' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <InlineText value={timeline} onChange={(v) => onUpdate((d) => { d.timeline = v; })}
            style={{ fontSize: 12.5, color: '#757479', fontWeight: 500 }} placeholder="Today 9:41 AM" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {s.messages.map((m) => {
            const mine = m.side === 'out';
            const bubbleBg = mine ? '#00aed0' : (c.dark ? '#2a2a2d' : '#ffffff');
            const bubbleFg = mine ? '#ffffff' : (c.dark ? '#f1f1f1' : '#161823');
            return (
              <div key={m.id} style={{ display: 'flex', alignItems: 'flex-end', gap: 6, justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                {!mine && <Avatar src={s.contact.avatar} name={s.contact.name} size={26} bg={t.brand} />}
                <div onClick={() => onSelectMsg?.(m.id)} style={{
                  maxWidth: '72%', padding: '9px 13px', fontSize: 15, lineHeight: 1.3, background: bubbleBg, color: bubbleFg,
                  borderRadius: mine ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
                  outline: selectedMsg === m.id ? '2px solid #fe2c55' : undefined, outlineOffset: 2, cursor: 'default',
                }}>
                  {m.kind === 'voice' ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Icon name="play" size={15} /> Voice message · {m.dur || '0:05'}</span>
                  ) : m.kind === 'photo' ? (
                    m.image ? <img src={m.image} alt="" style={{ width: 150, borderRadius: 12, display: 'block' }} /> : <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Icon name="gallery" size={16} /> Photo</span>
                  ) : (
                    <InlineText value={m.text} onChange={(v) => onUpdate((d) => { const mm = d.messages.find((x) => x.id === m.id); if (mm) mm.text = v; })}
                      style={{ display: 'inline-block', whiteSpace: 'pre-wrap' }} as="span" />
                  )}
                </div>
              </div>
            );
          })}
          <div style={{ textAlign: 'right', fontSize: 11, color: '#757479', paddingRight: 2 }}>Seen</div>
        </div>
      </div>
      {/* composer TikTok iPhone: kamera biru bulat di kiri, pill abu "Send message..." dengan mic/galeri/stiker, tombol + yang jadi kirim saat ada teks */}
      <div style={{ flex: 'none', background: bg, padding: '8px 12px 22px', display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 40, height: 40, borderRadius: '50%', background: '#00aed0', display: 'grid', placeItems: 'center', color: '#fff', flex: 'none' }}>
          <Icon name="camera" size={21} />
        </span>
        <div style={{ flex: 1, height: 40, borderRadius: 20, background: c.dark ? '#2a2a2d' : '#f1f1f2', display: 'flex', alignItems: 'center', padding: '0 4px 0 14px' }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} onEnter={sendTT}
              placeholder="Send message..." style={{ flex: 1, fontSize: 15, color: c.dark ? '#8e8e93' : '#8a8a8e' }} />
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: fg, paddingRight: 8 }}>
            <Icon name="micThin" size={19} />
            <Icon name="gallery" size={20} />
            <Icon name="sticker" size={20} />
          </span>
        </div>
        <span onClick={sendTT} style={{ width: 40, height: 40, borderRadius: '50%', background: (s.composerText ?? '').trim() ? '#00aed0' : (c.dark ? 'rgba(255,255,255,.1)' : '#f1f1f2'), display: 'grid', placeItems: 'center', color: (s.composerText ?? '').trim() ? '#fff' : fg, flex: 'none', cursor: 'pointer' }}>
          <Icon name={(s.composerText ?? '').trim() ? 'send' : 'plus'} size={21} strokeWidth={2.2} />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live stream — TikTok & Instagram: tampilan, ikon & aksi berbeda     */
/* ------------------------------------------------------------------ */

/** Live TikTok: badge LIVE kotak merah #fe2c55 + ikon sinyal, aksi kanan (TOP viewer, heart, gift, share), composer gelap. */
function TikTokLive({ s }: { s: Scene }) {
  const l = s.live;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const imgPick = useImagePicker((url) => onUpdate((d) => { d.live.photo = url; }));
  const [liked, setLiked] = useState(false);
  const totalLikes = l.likes + (liked ? 1 : 0);
  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n);
  const host = l.hostName || s.contact.name;
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      {imgPick.el}
      <div onClick={() => imgPick.editable && imgPick.open()} style={{ position: 'absolute', inset: 0, cursor: imgPick.editable ? 'copy' : undefined, background: l.photo ? `url("${l.photo}") center / cover no-repeat` : 'linear-gradient(160deg,#2b1b2f 0%,#5a2f4d 45%,#a4485f 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.42) 0%,transparent 22%,transparent 55%,rgba(0,0,0,.72) 100%)' }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
        {/* baris atas TikTok: pill avatar+nama+penonton, badge LIVE merah dengan ikon sinyal, X */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(22,24,35,.55)', borderRadius: 99, padding: '2px 10px 2px 2px', maxWidth: '56%', backdropFilter: 'blur(6px)' }}>
            <Avatar src={l.hostAvatar || s.contact.avatar} name={host} size={30} bg="#fe2c55" />
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><InlineText value={host} onChange={(v) => onUpdate((d) => { d.live.hostName = v; })} placeholder="host" />{s.contact.verified && <Verified color="#00aed0" size={11} />}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#d0d0d0' }}><Icon name="eye" size={11} /> <InlineText value={l.viewers} onChange={(v) => onUpdate((d) => { d.live.viewers = v; })} placeholder="1.2K" /></span>
            </span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fe2c55', borderRadius: 5, padding: '3px 7px', fontSize: 10.5, fontWeight: 800, letterSpacing: '.04em' }}>
            <Icon name="liveSignal" size={11} strokeWidth={2.2} />LIVE
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 14 }}>
            <Icon name="xmark" size={22} strokeWidth={2.2} />
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          {/* komentar TikTok (kiri): teks polos seperti app asli, tanpa bubble */}
          <div style={{ position: 'absolute', left: 12, right: 78, bottom: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.38, textShadow: '0 1px 3px rgba(0,0,0,.75)', opacity: .95 }}>
              <InlineText value={l.title} onChange={(v) => onUpdate((d) => { d.live.title = v; })} placeholder="Live title" multiline />
            </div>
            {l.comments.slice(-6).map((cm) => (
              <div key={cm.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                <Avatar src={cm.avatar} name={cm.name} size={24} bg={`hsl(${(cm.name.length * 47) % 360} 45% 45%)`} />
                <span style={{ fontSize: 12.5, lineHeight: 1.34, textShadow: '0 1px 3px rgba(0,0,0,.7)', color: 'rgba(255,255,255,.94)', background: 'rgba(0,0,0,.18)', borderRadius: 12, padding: '3px 8px', maxWidth: '100%' }}>
                  <span style={{ color: '#a3a3ad', fontWeight: 600 }}><InlineText value={cm.name} onChange={(v) => onUpdate((d) => { const x = d.live.comments.find((k) => k.id === cm.id); if (x) x.name = v; })} placeholder="user" />{cm.joined ? ' ' : ': '}</span>
                  {cm.joined
                    ? <span style={{ color: 'rgba(255,255,255,.6)' }}>joined the live</span>
                    : <InlineText value={cm.text} onChange={(v) => onUpdate((d) => { const x = d.live.comments.find((k) => k.id === cm.id); if (x) x.text = v; })} placeholder="comment" />}
                  {cm.gift && <span style={{ marginLeft: 5, color: '#ffd76a', fontWeight: 700 }}><Icon name="gift" size={11} style={{ verticalAlign: '-1px' }} /> sent {cm.gift}</span>}
                </span>
              </div>
            ))}
          </div>
          {/* aksi kanan TikTok: TOP viewer, heart, Gifts, Share */}
          <div style={{ position: 'absolute', right: 10, bottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 17 }}>
            <span style={{ position: 'relative', marginBottom: 2 }}>
              <span style={{ display: 'block', width: 40, height: 40, borderRadius: '50%', padding: 1.5, background: 'linear-gradient(160deg,#ffd76a,#ff8a3d)' }}>
                <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: '1.5px solid #161823' }}>
                  <Avatar src={l.topViewerAvatar} name={l.topViewer || host} size={33} bg="#8b5cf6" />
                </span>
              </span>
              <span style={{ position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(90deg,#ffe08a,#ffc94d)', color: '#4a3400', borderRadius: 5, fontSize: 7.5, fontWeight: 900, letterSpacing: '.02em', padding: '1px 5px', border: '1px solid rgba(0,0,0,.5)', whiteSpace: 'nowrap' }}>TOP 1</span>
            </span>
            <span onClick={() => setLiked(!liked)} style={{ display: 'grid', justifyItems: 'center', gap: 1, fontSize: 11.5, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)', cursor: 'pointer', position: 'relative' }}>
              <Icon name="heart" size={32} style={{ fill: liked ? '#fe2c55' : 'rgba(255,255,255,.92)', color: liked ? '#fe2c55' : '#fff' }} />
              {liked && <i className="fk-heart-pop" />}
              <InlineText value={fmt(totalLikes)} onChange={(v) => { const n = parseInt(v.replace(/[^0-9]/g, ''), 10); onUpdate((d) => { d.live.likes = Number.isFinite(n) ? n : d.live.likes; }); }} />
            </span>
            <span style={{ display: 'grid', justifyItems: 'center', gap: 1, fontSize: 11.5, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>
              <span style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,.14)', display: 'grid', placeItems: 'center' }}><Icon name="gift" size={19} /></span>Gifts
            </span>
            <span style={{ display: 'grid', justifyItems: 'center', gap: 1, fontSize: 11.5, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)' }}><Icon name="share" size={28} />Share</span>
          </div>
        </div>
        {/* baris host di atas composer: avatar + +Follow + jumlah penonton (gaya TikTok Live asli) */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px 8px' }}>
          <span style={{ position: 'relative', flex: 'none' }}>
            <Avatar src={l.hostAvatar || s.contact.avatar} name={host} size={34} bg="#fe2c55" />
            <span style={{ position: 'absolute', bottom: -3, right: -3, width: 17, height: 17, borderRadius: '50%', background: '#fe2c55', border: '1.5px solid rgba(0,0,0,.5)', display: 'grid', placeItems: 'center' }}><Icon name="plus" size={11} strokeWidth={3} /></span>
          </span>
          <span style={{ minWidth: 0, flex: 1 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>
              <InlineText value={host} onChange={(v) => onUpdate((d) => { d.live.hostName = v; })} placeholder="host" />{s.contact.verified && <Verified color="#00aed0" size={11} />}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: 'rgba(255,255,255,.72)', textShadow: '0 1px 2px rgba(0,0,0,.5)' }}><Icon name="eye" size={11} /> <InlineText value={l.viewers} onChange={(v) => onUpdate((d) => { d.live.viewers = v; })} placeholder="1.2K" /> watching</span>
          </span>
          <span style={{ height: 28, padding: '0 14px', borderRadius: 14, background: '#fe2c55', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 800, flex: 'none' }}>Follow</span>
        </div>
        {/* composer TikTok: pill gelap "Say something…" + gift + heart */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px 22px' }}>
          <div style={{ flex: 1, height: 38, borderRadius: 19, background: 'rgba(22,24,35,.42)', border: '1px solid rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 13.5, color: '#e8e8ec' }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Say something…" /></div>
          <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(22,24,35,.42)', border: '1px solid rgba(255,255,255,.16)', display: 'grid', placeItems: 'center' }}><Icon name="gift" size={20} /></span>
          <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(22,24,35,.42)', border: '1px solid rgba(255,255,255,.16)', display: 'grid', placeItems: 'center' }}><Icon name="heartFill" size={20} style={{ color: '#fe2c55' }} /></span>
        </div>
      </div>
    </div>
  );
}

/** Live Instagram: tampilan penonton (viewer) seperti app asli — badge LIVE gradasi di bawah avatar host, penonton pill, komentar bertumpuk, rail kanan heart+share, composer "Add a comment…" dengan tombol heart. */
function InstagramLive({ s }: { s: Scene }) {
  const l = s.live;
  const onUpdateLive = useContext(EditCtx) ?? (() => {});
  const imgPickLive = useImagePicker((url) => onUpdateLive((d) => { d.live.photo = url; }));
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const [liked, setLiked] = useState(false);
  const totalLikes = l.likes + (liked ? 1 : 0);
  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n);
  const host = l.hostName || s.contact.name;
  const hostHandle = l.hostHandle || s.contact.handle || '@live';
  const igGrad = 'linear-gradient(45deg,#f58529 0%,#dd2a7b 45%,#8134af 75%,#515bd4 100%)';
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      {imgPickLive.el}
      <div onClick={() => imgPickLive.editable && imgPickLive.open()} style={{ position: 'absolute', inset: 0, cursor: imgPickLive.editable ? 'copy' : undefined, background: l.photo ? `url("${l.photo}") center / cover no-repeat` : 'linear-gradient(160deg,#1a1024 0%,#3d1d3f 45%,#7a2f52 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,.1) 18%,transparent 42%,rgba(0,0,0,.35) 72%,rgba(0,0,0,.72) 100%)' }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <PhoneStatusBar c={ctxOf(s)} iconColor="#fff" />

        {/* baris atas: avatar host + badge LIVE gradasi, username + verified, penonton pill, tutup */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'flex-start', gap: 9, padding: '4px 12px 0' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, flex: 'none' }}>
            <span style={{ width: 40, height: 40, borderRadius: '50%', padding: 2.2, background: igGrad }}>
              <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: '2px solid #000' }}>
                <Avatar src={l.hostAvatar || s.contact.avatar} name={host} size={32} bg="#fe2c55" />
              </span>
            </span>
            <span style={{ background: igGrad, borderRadius: 4, padding: '1.5px 5px', fontSize: 8, fontWeight: 900, letterSpacing: '.06em', lineHeight: 1.2 }}>LIVE</span>
          </div>
          <div style={{ minWidth: 0, flex: 1, paddingTop: 4 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>
              <InlineText value={host} onChange={(v) => onUpdate((d) => { d.live.hostName = v; })} placeholder="host" />
              {s.contact.verified && <Verified color="#3897f0" size={11} />}
            </span>
            <span style={{ display: 'block', fontSize: 11, color: 'rgba(255,255,255,.68)', textShadow: '0 1px 2px rgba(0,0,0,.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hostHandle}</span>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 4, flex: 'none' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(0,0,0,.34)', borderRadius: 99, padding: '4px 9px', fontSize: 11.5, fontWeight: 700, backdropFilter: 'blur(8px)' }}>
              <Icon name="eye" size={13} /> <InlineText value={l.viewers} onChange={(v) => onUpdate((d) => { d.live.viewers = v; })} placeholder="1.2K" />
            </span>
            <Icon name="xmark" size={24} strokeWidth={2} />
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          {/* komentar IG: avatar kecil + teks, nama semi-transparan, tanpa bubble tebal */}
          <div style={{ position: 'absolute', left: 12, right: 62, bottom: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35, textShadow: '0 1px 3px rgba(0,0,0,.75)', color: 'rgba(255,255,255,.9)' }}>
              <InlineText value={l.title} onChange={(v) => onUpdate((d) => { d.live.title = v; })} placeholder="Live title" multiline />
            </div>
            {l.comments.slice(-6).map((cm) => (
              <div key={cm.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                <Avatar src={cm.avatar} name={cm.name} size={24} bg={`hsl(${(cm.name.length * 47) % 360} 42% 50%)`} />
                <span style={{ fontSize: 12.5, lineHeight: 1.34, textShadow: '0 1px 3px rgba(0,0,0,.7)', color: 'rgba(255,255,255,.95)', background: 'rgba(0,0,0,.24)', backdropFilter: 'blur(6px)', borderRadius: 14, padding: '4px 10px', maxWidth: '100%' }}>
                  <span style={{ color: 'rgba(255,255,255,.6)', fontWeight: 600 }}>
                    <InlineText value={cm.name} onChange={(v) => onUpdate((d) => { const x = d.live.comments.find((k) => k.id === cm.id); if (x) x.name = v; })} placeholder="user" />{' '}
                  </span>
                  {cm.joined
                    ? <span style={{ color: 'rgba(255,255,255,.55)' }}>joined</span>
                    : <InlineText value={cm.text} onChange={(v) => onUpdate((d) => { const x = d.live.comments.find((k) => k.id === cm.id); if (x) x.text = v; })} placeholder="comment" />}
                </span>
              </div>
            ))}
          </div>
          {/* rail kanan IG Live: heart (like) + share (paper plane) */}
          <div style={{ position: 'absolute', right: 12, bottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <span onClick={() => setLiked(!liked)} style={{ display: 'grid', justifyItems: 'center', gap: 2, fontSize: 11.5, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)', cursor: 'pointer', position: 'relative' }}>
              <Icon name="heart" size={30} style={{ fill: liked ? '#ff3040' : 'rgba(255,255,255,.92)', color: liked ? '#ff3040' : '#fff' }} />
              {liked && <i className="fk-heart-pop" />}
              <InlineText value={fmt(totalLikes)} onChange={(v) => { const n = parseInt(v.replace(/[^0-9]/g, ''), 10); onUpdate((d) => { d.live.likes = Number.isFinite(n) ? n : d.live.likes; }); }} />
            </span>
            <span style={{ display: 'grid', justifyItems: 'center', gap: 2, fontSize: 11.5, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,.6)' }}><Icon name="send" size={26} style={{ color: '#fff' }} /></span>
          </div>
        </div>

        {/* composer IG Live: pill kaca "Add a comment…" dengan ikon kamera, tombol heart di kanan */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px 20px' }}>
          <div style={{ flex: 1, height: 40, borderRadius: 20, background: 'rgba(255,255,255,.12)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', gap: 9, padding: '0 6px 0 15px', fontSize: 13.5, color: 'rgba(255,255,255,.85)' }}>
            <span style={{ flex: 1, display: 'flex', alignItems: 'center' }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" /></span>
            <span style={{ display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.8)' }}><Icon name="camera" size={19} /></span>
            <span style={{ display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.8)', marginRight: 6 }}><Icon name="gift" size={19} /></span>
          </div>
          <span onClick={() => setLiked(!liked)} style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.12)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,.18)', display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' }}>
            <Icon name="heart" size={21} style={{ color: liked ? '#ff3040' : '#fff', fill: liked ? '#ff3040' : 'transparent' }} />
          </span>
        </div>
      </div>
    </div>
  );
}

function LiveScreen({ s }: { s: Scene }) {
  return s.platform === 'instagram' ? <InstagramLive s={s} /> : <TikTokLive s={s} />;
}

export function ChatScreen({ s, selectedMsg, onSelectMsg, group }: { s: Scene; selectedMsg?: string | null; onSelectMsg?: (id: string) => void; group?: boolean }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const { t } = c;
  const bgStyle: CSSProperties = { background: c.chatBg };
  const showWall = s.display.wallpaper;
  const headerStyle = t.headerStyle;

  if (s.platform === 'tiktok' && !group) {
    return <TikTokChat s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />;
  }

  return (
    <div className="screen" style={bgStyle}>
      {showWall && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          <img src={showWall} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: c.dark ? '#000' : '#fff', opacity: (s.display.wallpaperDim ?? 28) / 100 }} />
        </div>
      )}
      {/* header (menggantikan status bar: status bar transparan di atas header) */}
      <div style={{ position: 'relative', background: headerStyle === 'discord' ? c.headerBg : c.headerBg, color: c.headerText, zIndex: 5 }}>
        <PhoneStatusBar c={c} iconColor={c.headerText} />
        {headerStyle === 'center' ? (
          <div className="ch-head center">
            <Avatar src={s.contact.avatar} name={s.contact.name} size={52} bg={c.t.brand} pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />
            <div className="nm" style={{ fontSize: 12.5 }}>
              <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="name" />
              {s.contact.verified && <Verified color={c.accent} size={12} />}
            </div>
            <div className="sub" style={{ fontSize: 10 }}><InlineText value={s.contact.sub || s.contact.handle} onChange={(v) => onUpdate((d) => { d.contact.sub = v; })} /></div>
          </div>
        ) : t.id === 'instagram' ? (
          <div className="ch-head">
            <Icon name="back" size={24} onClick={() => go?.('inbox')} style={{ color: c.headerText, marginLeft: -4, cursor: go ? 'pointer' : undefined }} />
            <Avatar src={s.contact.avatar} name={s.contact.name} size={34} bg={c.t.brand} pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="nm" style={{ fontSize: 14.5 }}>
                <InlineText value={s.contact.handle || s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.handle = v; })} placeholder="username" />
                {s.contact.verified && <Verified color={c.accent} size={13} />}
              </div>
              <div className="sub" style={{ fontSize: 11 }}><InlineText value={s.contact.sub || 'Active now'} onChange={(v) => onUpdate((d) => { d.contact.sub = v; })} placeholder="Active now" /></div>
            </div>
            <Icon name="phone" size={21} style={{ color: c.headerText }} />
            <Icon name="video" size={23} style={{ color: c.headerText, marginLeft: 14 }} />
          </div>
        ) : (
          <div className="ch-head" style={headerStyle === 'discord' ? { borderBottom: '1px solid rgba(255,255,255,.08)', paddingBottom: 11 } : undefined}>
            <Icon name="back" size={22} onClick={() => go?.('inbox')} style={{ color: t.id === 'whatsapp' ? '#25d366' : headerStyle === 'ios' ? c.accent : c.headerText, marginLeft: -4, cursor: go ? 'pointer' : undefined }} />
            {headerStyle !== 'discord' && <Avatar src={s.contact.avatar} name={s.contact.name} size={34} bg={c.t.brand} pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="nm">
                {headerStyle === 'discord' ? <span style={{ opacity: .5 }}>#&nbsp;</span> : null}
                <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="name" />
                {s.contact.verified && <Verified color={c.accent} size={13} />}
              </div>
              <div className="sub"><InlineText value={group ? `${s.contacts.length} participants` : (s.contact.sub || s.contact.handle)} onChange={(v) => onUpdate((d) => { d.contact.sub = v; })} /></div>
            </div>
            {headerStyle === 'discord' ? (
              <><Icon name="bell" size={19} style={{ opacity: .7 }} /><Icon name="search" size={19} style={{ opacity: .7 }} /></>
            ) : t.id === 'snapchat' ? (
              <><Icon name="phone" size={20} style={{ color: c.headerText }} /><Icon name="video" size={21} style={{ color: c.headerText }} /></>
            ) : t.id === 'x' ? (
              <><Icon name="phone" size={19} /><Icon name="more" size={20} /></>
            ) : (
              <>
                <Icon name="video" size={22} style={{ color: t.id === 'whatsapp' ? '#25d366' : c.accent }} />
                <Icon name="phone" size={20} style={{ color: t.id === 'whatsapp' ? '#25d366' : c.accent }} />
                <Icon name="more" size={21} style={{ color: t.id === 'whatsapp' ? '#25d366' : c.accent }} />
              </>
            )}
          </div>
        )}
      </div>

      <div className="ch-body" style={{ position: 'relative', zIndex: 1, background: 'transparent' }}>
        <div className="ch-date" style={{ background: c.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)', color: c.dark ? '#e9edef' : '#667781' }}>Today</div>
        {s.messages.map((m, i) => (
          <Bubble
            key={m.id} c={c} m={m} selected={selectedMsg === m.id} onSelect={onSelectMsg}
            sender={group ? { name: (s.contacts[i % Math.max(1, s.contacts.length)]?.name || 'Member').split(' ')[0], color: GROUP_COLORS[i % GROUP_COLORS.length] } : undefined}
          />
        ))}
      </div>
      <ChatComposer c={c} wallpaper={!!showWall} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Post                                                                */
/* ------------------------------------------------------------------ */

export function PostScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const c = ctxOf(s), { t, dark } = c;
  const p = s.post;
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const imgPick = useImagePicker((url) => onUpdate((d) => { d.post.image = url; }));
  const ratio = p.ratio === 'portrait' ? '4/5' : p.ratio === 'landscape' ? '16/9' : '1/1';
  const bg = c.chatBg;
  return (
    <div className="screen" style={{ background: bg, color: c.headerText }}>
      {imgPick.el}
      {t.id === 'tiktok' ? (
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden', background: '#000', color: '#fff' }}>
          {/* status bar di atas latar hitam solid — foto tidak tembus ke status bar */}
          <div style={{ position: 'relative', zIndex: 2, flex: 'none' }}><PhoneStatusBar c={c} iconColor="#fff" /></div>
          <div style={{ position: 'relative', zIndex: 1, flex: 'none', height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, color: 'rgba(255,255,255,.72)', fontSize: 14, fontWeight: 600, background: '#000' }}>
            <span>Following</span><span style={{ width: 1, height: 14, background: 'rgba(255,255,255,.45)' }} /><span style={{ color: '#fff', fontWeight: 800, position: 'relative' }}>For You<span style={{ position: 'absolute', height: 2, width: 20, background: '#fff', borderRadius: 2, bottom: -7, left: '50%', transform: 'translateX(-50%)' }} /></span>
            <span style={{ position: 'absolute', right: 16, top: 12 }}><Icon name="search" size={21} /></span>
          </div>
          {/* area foto: mulai DI BAWAH header, latar hitam dengan letterbox (contain) seperti post foto TikTok */}
          <div style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden', background: '#090909', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* kotak foto mengikuti rasio pilihan (1:1 / 4:5 / 16:9) */}
            <div onClick={(e) => { if (imgPick.editable) { e.stopPropagation(); imgPick.open(); } }} title={imgPick.editable ? 'Klik untuk ganti foto' : undefined} style={{ position: 'relative', aspectRatio: ratio, width: '100%', maxHeight: '100%', background: p.image ? `url("${p.image}") center / cover no-repeat` : 'linear-gradient(145deg,#26374b 0%,#725b73 48%,#d78369 100%)', overflow: 'hidden', borderRadius: p.ratio === 'landscape' ? 0 : 4, cursor: imgPick.editable ? 'copy' : undefined }}>
              {!p.image && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.8)' }}><Icon name="play" size={48} /></div>}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.18),transparent 18%,transparent 55%,rgba(0,0,0,.5) 82%,rgba(0,0,0,.68))' }} />
            </div>
            <div style={{ position: 'absolute', right: 10, bottom: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textShadow: '0 1px 4px rgba(0,0,0,.55)' }}>
              <div style={{ position: 'relative', marginBottom: 1 }}><Avatar src={s.contact.avatar} name={s.contact.name} size={43} bg={c.t.brand} /><span style={{ position: 'absolute', bottom: -7, left: 14, width: 16, height: 16, borderRadius: 20, display: 'grid', placeItems: 'center', background: '#fe2c55', border: '1px solid #fff' }}><Icon name="plus" size={11} /></span></div>
              <div onClick={() => setLiked(!liked)} style={{ textAlign: 'center', fontSize: 11, cursor: 'pointer' }}><Icon name="heart" size={30} style={{ fill: liked ? '#fe2c55' : 'transparent', color: liked ? '#fe2c55' : '#fff' }} /><div>{(p.likes + (liked ? 1 : 0)).toLocaleString()}</div></div>
              <div style={{ textAlign: 'center', fontSize: 11 }}><Icon name="comment" size={29} /><div>{p.comments.toLocaleString()}</div></div>
              <div onClick={() => setSaved(!saved)} style={{ textAlign: 'center', fontSize: 11, cursor: 'pointer' }}><Icon name="bookmark" size={27} style={{ fill: saved ? '#fff' : 'transparent' }} /><div>{(p.saves + (saved ? 1 : 0)).toLocaleString()}</div></div>
              <div style={{ textAlign: 'center', fontSize: 11 }}><Icon name="share" size={27} /><div>{p.shares.toLocaleString()}</div></div>
              <div style={{ width: 37, height: 37, borderRadius: '50%', border: '7px solid #292929', background: p.image ? `url("${p.image}") center / cover` : '#555', boxShadow: '0 0 0 2px #555', marginTop: 1 }} />
            </div>
            <div style={{ position: 'absolute', left: 13, right: 68, bottom: 16, textShadow: '0 1px 4px rgba(0,0,0,.6)' }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>{s.contact.handle?.startsWith('@') ? s.contact.handle : `@${s.contact.handle || s.contact.name.toLowerCase().replace(/\s+/g, '')}`}</div>
              <div style={{ fontSize: 12.5, lineHeight: 1.4, whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.text}</div>
              <div style={{ fontSize: 11.5, marginTop: 9, display: 'flex', gap: 6, alignItems: 'center', fontWeight: 600 }}><Icon name="music" size={13} /> {p.music || 'original sound'}</div>
            </div>
          </div>
          <div style={{ position: 'relative', zIndex: 1, flex: 'none' }}><TikTokTabBar active={0} /></div>
        </div>
      ) : t.id === 'youtube' ? (
        <>
          <PhoneStatusBar c={c} iconColor={c.headerText} />
          <div className="po-media" style={{ aspectRatio: '16/9', background: '#000', marginTop: 0 }}>
            {p.image ? <img src={p.image} alt="" onClick={() => imgPick.editable && imgPick.open()} style={{ cursor: imgPick.editable ? 'copy' : undefined }} /> : <Icon name="play" size={46} style={{ color: 'rgba(255,255,255,.85)' }} onClick={() => imgPick.editable && imgPick.open()} />}
          </div>
          <div style={{ padding: '12px 14px 0' }}>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{p.text.split('\n')[0]}</div>
            <div style={{ fontSize: 12, opacity: .6, marginTop: 5 }}>{p.views.toLocaleString()} views · {p.time} ago</div>
            <div className="po-actions" style={{ padding: '12px 0 0', gap: 20 }}>
              <span className="fk-row" style={{ gap: 6, fontSize: 12 }}><Icon name="heart" size={20} /> {p.likes.toLocaleString()}</span>
              <span className="fk-row" style={{ gap: 6, fontSize: 12 }}><Icon name="share" size={19} /> Share</span>
              <span className="fk-row" style={{ gap: 6, fontSize: 12 }}><Icon name="bookmark" size={19} /> Save</span>
              <span className="fk-row" style={{ gap: 6, fontSize: 12 }}><Icon name="more" size={19} /></span>
            </div>
          </div>
          <div style={{ padding: '14px 14px 0', fontSize: 12.5, lineHeight: 1.5, opacity: .9, whiteSpace: 'pre-wrap' }}>{p.text}</div>
        </>
      ) : t.id === 'x' ? (
        <>
          <PhoneStatusBar c={c} iconColor={c.headerText} />
          {/* header X: back + "Post" */}
          <div className="ch-head" style={{ borderBottom: 'none', padding: '2px 12px 6px', gap: 18, position: 'relative' }}>
            <Icon name="back" size={22} />
            <div className="nm" style={{ fontSize: 16.5, fontWeight: 800, position: 'absolute', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>Post</div>
            <div style={{ flex: 1 }} />
            <Icon name="search" size={19} />
          </div>
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 0' }}>
            {/* post utama */}
            <div style={{ display: 'flex', gap: 11 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
                <Avatar src={s.contact.avatar || s.me.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
                {(p.thread?.length ?? 0) > 0 && <div style={{ width: 2, flex: 1, background: c.border, marginTop: 4, marginBottom: -4 }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', fontSize: 15 }}>
                  <b style={{ fontWeight: 800 }}>{s.contact.name}</b>
                  {s.contact.verified && <Verified size={15} />}
                  <span style={{ opacity: .55, fontWeight: 400 }}>{s.contact.handle || '@handle'}</span>
                </div>
                <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 2, whiteSpace: 'pre-wrap' }}>{p.text}</div>
                {p.image && <img src={p.image} alt="" onClick={() => imgPick.editable && imgPick.open()} style={{ width: '100%', borderRadius: 16, marginTop: 10, display: 'block', border: `1px solid ${c.border}`, cursor: imgPick.editable ? 'copy' : undefined }} />}
                <div style={{ fontSize: 12.5, opacity: .55, marginTop: 12 }}>{p.time} · {p.views.toLocaleString()} Views</div>
                {/* baris aksi X: reply, repost, like, views, bookmark, share */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, marginTop: 8, fontSize: 12.5 }}>
                  <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="comment" size={18} /> {p.comments}</span>
                  <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="repost" size={18} /> {p.shares}</span>
                  <span onClick={() => setLiked(!liked)} style={{ display: 'flex', gap: 5, alignItems: 'center', color: liked ? '#f91880' : undefined, cursor: 'pointer' }}><Icon name="heart" size={18} style={liked ? { fill: '#f91880' } : undefined} /> {p.likes.toLocaleString()}</span>
                  <span style={{ display: 'flex', gap: 5, alignItems: 'center', opacity: .7 }}><Icon name="eye" size={18} /> {p.views.toLocaleString()}</span>
                  <span style={{ display: 'flex', gap: 12 }}><Icon name="bookmark" size={18} /><Icon name="share" size={18} /></span>
                </div>
              </div>
            </div>
            {/* utasan (thread): balasan berantai dari penulis, garis penghubung ke avatar berikutnya */}
            {(p.thread || []).map((part, i) => {
              const last = i === (p.thread!.length - 1);
              return (
                <div key={i} style={{ display: 'flex', gap: 11, marginTop: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
                    <Avatar src={s.contact.avatar || s.me.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
                    {!last && <div style={{ width: 2, flex: 1, background: c.border, marginTop: 4, marginBottom: -4 }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15 }}>
                      <b style={{ fontWeight: 800 }}>{s.contact.name}</b>
                      {s.contact.verified && <Verified size={15} />}
                      <span style={{ opacity: .55, fontWeight: 400 }}>{s.contact.handle || '@handle'}</span>
                    </div>
                    <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 2, whiteSpace: 'pre-wrap' }}>{part}</div>
                    <div style={{ display: 'flex', gap: 22, marginTop: 8, fontSize: 12, opacity: .55 }}>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="comment" size={16} /></span>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="repost" size={16} /></span>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="heart" size={16} /></span>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="eye" size={16} /></span>
                    </div>
                  </div>
                </div>
              );
            })}
            {/* balasan (replies) */}
            <div style={{ paddingTop: 12, borderTop: `1px solid ${c.border}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Replies</div>
              {s.comments.slice(0, 3).map((cm) => (
                <div key={cm.id} style={{ display: 'flex', gap: 9, marginBottom: 12 }}>
                  <Avatar src={cm.avatar} name={cm.name} size={32} bg={c.t.brand} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><b>{cm.name}</b> <span style={{ opacity: .5 }}>@{(cm.name || '').toLowerCase().replace(/\s+/g, '')} · {cm.time}</span></div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 1 }}>{cm.text}</div>
                    <div style={{ display: 'flex', gap: 22, marginTop: 6, fontSize: 11.5, opacity: .5 }}>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="comment" size={15} /></span>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="repost" size={15} /></span>
                      <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="heart" size={15} /> {cm.likes}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* composer balasan X */}
          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 22px', borderTop: `1px solid ${c.border}` }}>
            <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={32} bg="#7c8cf8" />
            <div style={{ flex: 1, fontSize: 14, opacity: .5 }}>Post your reply</div>
            <span style={{ height: 30, padding: '0 14px', borderRadius: 99, background: '#1d9bf0', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, opacity: .5 }}>Reply</span>
          </div>
        </>
      ) : t.id === 'facebook' ? (
        <>
          <PhoneStatusBar c={c} iconColor={c.headerText} />
          {/* header Facebook asli: wordmark biru + ikon plus/search/messenger */}
          <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '2px 14px 8px' }}>
            <span style={{ fontSize: 26, fontWeight: 800, color: '#1877f2', letterSpacing: '-.04em', fontFamily: 'var(--font)', lineHeight: 1 }}>facebook</span>
            <div style={{ flex: 1 }} />
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: c.dark ? '#3a3b3c' : '#e4e6eb', display: 'grid', placeItems: 'center', color: c.headerText }}><Icon name="plus" size={17} /></span>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: c.dark ? '#3a3b3c' : '#e4e6eb', display: 'grid', placeItems: 'center', color: c.headerText }}><Icon name="search" size={17} /></span>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: c.dark ? '#3a3b3c' : '#e4e6eb', display: 'grid', placeItems: 'center', color: c.headerText }}><Icon name="send" size={16} /></span>
          </div>
          <div className="scroll" style={{ background: c.dark ? '#18191a' : '#f0f2f5' }}>
            <div style={{ background: c.dark ? '#242526' : '#fff', borderTop: '1px solid ' + c.border, borderBottom: '1px solid ' + c.border, paddingBottom: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 14px 6px' }}>
                <Avatar src={s.contact.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>{s.contact.name} {s.contact.verified && <Verified size={13} color="#1877f2" />}</div>
                  <div style={{ fontSize: 11.5, opacity: .62, display: 'flex', alignItems: 'center', gap: 4 }}>{p.time} · <Icon name="user" size={11} /></div>
                </div>
                <Icon name="more" size={20} style={{ opacity: .7 }} />
              </div>
              <div style={{ padding: '2px 14px 10px', fontSize: 14.5, lineHeight: 1.44, whiteSpace: 'pre-wrap' }}>{p.text}</div>
              <div className="po-media" style={{ aspectRatio: ratio }} onClick={() => imgPick.editable && imgPick.open()}>
                {p.image ? <img src={p.image} alt="" style={{ cursor: imgPick.editable ? 'copy' : undefined }} /> : (
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(140deg,#e9ecf3,#d6dbe7)', display: 'grid', placeItems: 'center', color: '#8b93a3', cursor: imgPick.editable ? 'copy' : undefined }}><Icon name="image" size={40} /></div>
                )}
              </div>
              {/* baris jumlah reaksi ala Facebook */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px 6px', fontSize: 12.5, opacity: .68 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center', color: '#fff' }}><Icon name="heart" size={9} style={{ fill: '#fff' }} strokeWidth={0} /></span>
                  {p.likes.toLocaleString()}
                </span>
                <span style={{ marginLeft: 'auto' }}>{p.comments} comments · {p.shares} shares</span>
              </div>
              <div style={{ height: 1, background: c.border, margin: '2px 12px' }} />
              {/* 3 tombol aksi Facebook: Like · Comment · Share */}
              <div style={{ display: 'flex', padding: '4px 8px 8px', fontSize: 13, fontWeight: 600, opacity: .78 }}>
                <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Icon name="heart" size={18} /> Like</span>
                <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Icon name="comment" size={18} /> Comment</span>
                <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Icon name="share" size={18} /> Share</span>
              </div>
            </div>
          </div>
        </>
      ) : t.id === 'linkedin' ? (
        <>
          <PhoneStatusBar c={c} iconColor={c.headerText} />
          <div className="topbar"><div className="ttl" style={{ fontSize: 20 }}>Posts</div><Icon name="more" size={20} /></div>
          <div className="po-head">
            <Avatar src={s.contact.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
            <div style={{ flex: 1 }}>
              <div className="nm">{s.contact.name} {s.contact.verified && <Verified size={13} />}</div>
              <div className="sub">{s.contact.handle} · {p.time}</div>
            </div>
            <Icon name="more" size={19} />
          </div>
          <div style={{ padding: '0 16px 12px', fontSize: 14, lineHeight: 1.48, whiteSpace: 'pre-wrap' }}>{p.text}</div>
          <div onClick={() => imgPick.editable && imgPick.open()} style={{ cursor: imgPick.editable ? 'copy' : undefined }}>
          {p.image ? (
            <div className="po-media" style={{ aspectRatio: ratio }}><img src={p.image} alt="" /></div>
          ) : (
            <div className="po-media" style={{ aspectRatio: ratio, background: 'linear-gradient(140deg,#e9ecf3,#d6dbe7)', color: '#8b93a3' }}><Icon name="image" size={40} /></div>
          )}
          </div>
          <div className="po-actions" style={{ padding: '10px 16px 4px', justifyContent: 'space-between', fontSize: 12.5 }}>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="heart" size={18} /> {p.likes.toLocaleString()}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="comment" size={18} /> {p.comments}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="repost" size={18} /> {p.shares}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="share" size={18} /></span>
          </div>
        </>
      ) : (
        <>
          <PhoneStatusBar c={c} iconColor={c.headerText} />
          <div className="po-head">
            <Avatar src={s.contact.avatar} name={s.contact.name} size={36} bg={c.t.brand} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="nm">
                {t.id === 'instagram' ? s.contact.handle.replace(/^@?/, '') : s.contact.name}
                {(s.contact.verified || p.verified) && <Verified size={13} />}
              </div>
              <div className="sub">{p.location || p.time}</div>
            </div>
            <Icon name="more" size={20} />
          </div>
          <div className="po-media" style={{ aspectRatio: ratio, cursor: imgPick.editable ? 'copy' : undefined }} onClick={() => imgPick.editable && imgPick.open()}>
            {p.image ? <img src={p.image} alt="" /> : (
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(150deg,#2a3145 0%,#5b4a63 55%,#c98b6b 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.6)' }}>
                <Icon name="image" size={40} />
              </div>
            )}
            {t.id === 'tiktok' && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end', padding: '0 12px 18px', gap: 18, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.5)' }}>
                <div style={{ textAlign: 'center', fontSize: 10.5 }}><Icon name="heart" size={28} /><div>{p.likes.toLocaleString()}</div></div>
                <div style={{ textAlign: 'center', fontSize: 10.5 }}><Icon name="comment" size={27} /><div>{p.comments}</div></div>
                <div style={{ textAlign: 'center', fontSize: 10.5 }}><Icon name="bookmark" size={26} /><div>{p.saves}</div></div>
                <div style={{ textAlign: 'center', fontSize: 10.5 }}><Icon name="share" size={27} /><div>{p.shares}</div></div>
              </div>
            )}
            {t.id === 'tiktok' && (
              <div style={{ position: 'absolute', left: 14, right: 70, bottom: 18, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.55)' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{s.contact.handle}</div>
                <div style={{ fontSize: 12.5, marginTop: 4, lineHeight: 1.35 }}>{p.text}</div>
                <div style={{ fontSize: 11, marginTop: 6, display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="music" size={12} /> {p.music}</div>
              </div>
            )}
          </div>
          {t.id !== 'tiktok' && (
            <>
              <div className="po-actions">
                <span onClick={() => setLiked(!liked)} style={{ color: liked ? '#ff3040' : undefined }}>
                  <Icon name="heart" size={23} strokeWidth={liked ? 0 : 1.7} style={liked ? { fill: '#ff3040' } : undefined} />
                </span>
                <Icon name="comment" size={22} />
                <Icon name="share" size={22} />
                <span className="right" onClick={() => setSaved(!saved)} style={{ color: saved ? c.headerText : undefined }}>
                  <Icon name="bookmark" size={22} strokeWidth={saved ? 0 : 1.7} style={saved ? { fill: c.headerText } : undefined} />
                </span>
              </div>
              <div className="po-likes">{p.likes.toLocaleString()} likes</div>
              <div className="po-cap">
                <b>{t.id === 'instagram' ? s.contact.handle.replace(/^@?/, '') : s.contact.name}</b>
                {p.text} <span className="more">more</span>
              </div>
              <div className="po-cap" style={{ opacity: .55, fontSize: 12.5 }}>View all {p.comments} comments</div>
              <div className="po-time">{p.time} ago</div>
            </>
          )}
        </>
      )}
      {t.id !== 'youtube' && t.id !== 'x' && t.id !== 'tiktok' && t.id !== 'instagram' && (
        <div className="tabbar" style={{ color: c.headerText, borderColor: c.border, marginTop: 'auto' }}>
          {['home', 'search', 'plus', 'heart', 'user'].map((n, i) => (
            <span key={n} className={`tab ${i === 0 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */

export function CommentsScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const c = ctxOf(s);
  const pid = c.t.id;
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const findCmt = (d: Scene, id: string): Cmt | undefined => d.comments.find((x) => x.id === id) || d.comments.flatMap((x) => x.replies || []).find((x) => x.id === id);
  const edit = (id: string, fn: (k: Cmt) => void) => onUpdate((d) => { const k = findCmt(d, id); if (k) fn(k); });
  const total = c.s.commentsCount ?? c.s.comments.length * 47 + 128;
  const Txt = ({ id, v, ph, multi }: { id: string; v: string; ph: string; multi?: boolean }) => (
    <InlineText value={v} onChange={(nv) => edit(id, (k) => { k.text = nv; })} multiline={multi} placeholder={ph} />
  );
  const Nm = ({ id, v }: { id: string; v: string }) => (
    <InlineText value={v} onChange={(nv) => edit(id, (k) => { k.name = nv; })} placeholder="user" />
  );
  const Tm = ({ id, v }: { id: string; v: string }) => (
    <InlineText value={v} onChange={(nv) => edit(id, (k) => { k.time = nv; })} placeholder="now" />
  );

  /* ---------------- Instagram ---------------- */
  if (pid === 'instagram') {
    return (
      <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
        <PhoneStatusBar c={c} iconColor={c.headerText} />
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', padding: '4px 14px 10px' }}>
          <Icon name="back" size={24} />
          <div style={{ flex: 1, textAlign: 'center', fontSize: 15.5, fontWeight: 700 }}>Comments</div>
          <Icon name="share" size={21} />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {s.comments.map((cm) => (
            <div key={cm.id} style={{ display: 'flex', gap: 11 }}>
              <Avatar src={cm.avatar} name={cm.name} size={36} bg={c.t.brand} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Nm id={cm.id} v={cm.name} />{cm.verified && <Verified size={12} />}
                  <span style={{ fontWeight: 400, opacity: .5 }}>· {cm.likes} likes</span>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 2 }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                <div style={{ fontSize: 11.5, fontWeight: 600, opacity: .5, marginTop: 4, display: 'flex', gap: 14 }}>
                  <span><Tm id={cm.id} v={cm.time} /></span><span>Reply</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, width: 26, paddingTop: 12 }}>
                <span onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} style={{ color: likes[cm.id] ? '#ff3040' : undefined }}>
                  <Icon name="heart" size={17} strokeWidth={likes[cm.id] ? 0 : 1.6} style={likes[cm.id] ? { fill: '#ff3040' } : undefined} />
                </span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 24px', borderTop: `1px solid ${c.border}` }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={32} bg="#7c8cf8" />
          <div style={{ flex: 1, height: 38, borderRadius: 19, border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 13.5, opacity: .9 }}>
            <span style={{ flex: 1 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" /></span>
            <Icon name="smile" size={18} />
          </div>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0095f6' }}>Post</span>
        </div>
      </div>
    );
  }

  /* ---------------- TikTok ---------------- */
  if (pid === 'tiktok') {
    return (
      <div className="screen" style={{ background: '#000000', color: '#f1f1f2' }}>
        <PhoneStatusBar c={c} iconColor="#fff" />
        <div style={{ flex: 'none', textAlign: 'center', padding: '2px 14px 10px', position: 'relative' }}>
          <span style={{ fontSize: 14.5, fontWeight: 700 }}>{total} comments</span>
          <span style={{ position: 'absolute', right: 14, top: 0 }}><Icon name="xmark" size={21} /></span>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 14px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {s.comments.map((cm) => (
            <div key={cm.id} style={{ display: 'flex', gap: 10 }}>
              <Avatar src={cm.avatar} name={cm.name} size={34} bg="#2a2a2e" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#c9c9ce', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Nm id={cm.id} v={cm.name} />
                  {cm.creator && <span style={{ fontSize: 10, fontWeight: 700, background: '#fe2c55', color: '#fff', borderRadius: 4, padding: '1px 5px' }}>Creator</span>}
                  {cm.verified && <Verified size={11} />}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.38, marginTop: 2, color: '#f1f1f2' }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                <div style={{ fontSize: 11.5, opacity: .5, marginTop: 4, display: 'flex', gap: 14 }}>
                  <span><Tm id={cm.id} v={cm.time} /></span><span>Reply</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, width: 28, paddingTop: 6, fontSize: 11, opacity: .85 }}>
                <span onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} style={{ color: likes[cm.id] ? '#fe2c55' : undefined }}>
                  <Icon name="heart" size={18} strokeWidth={likes[cm.id] ? 0 : 1.6} style={likes[cm.id] ? { fill: '#fe2c55' } : undefined} />
                </span>
                {cm.likes}
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px 24px' }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={32} bg="#2a2a2e" />
          <div style={{ flex: 1, height: 38, borderRadius: 19, background: '#1f1f22', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 13.5, color: '#c9c9ce' }}>
            <span style={{ flex: 1 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add comment..." /></span>
            <span style={{ fontWeight: 700 }}>@</span>
            <Icon name="smile" size={18} />
          </div>
          <Icon name="send" size={21} style={{ opacity: .85 }} />
        </div>
      </div>
    );
  }

  /* ---------------- YouTube ---------------- */
  if (pid === 'youtube') {
    const dark = c.dark;
    const ytBg = dark ? '#0f0f0f' : '#ffffff';
    const ytFg = dark ? '#f1f1f1' : '#0f0f0f';
    return (
      <div className="screen" style={{ background: ytBg, color: ytFg }}>
        <PhoneStatusBar c={c} iconColor={ytFg} />
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px 10px' }}>
          <Icon name="back" size={22} />
          <span style={{ fontSize: 16, fontWeight: 700, flex: 1 }}>Comments</span>
          <span style={{ fontSize: 11.5, opacity: .7, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="down" size={13} /> Top</span>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {s.comments.map((cm) => (
            <div key={cm.id} style={{ display: 'flex', gap: 10 }}>
              <Avatar src={cm.avatar} name={cm.name} size={32} bg={c.t.brand} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11.5, opacity: .72, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Nm id={cm.id} v={cm.name} />{cm.verified && <Verified size={10} />}
                  <span>· <Tm id={cm.id} v={cm.time} /></span>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 2 }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, fontSize: 11.5, opacity: .75 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }} onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))}>
                    <Icon name="heart" size={15} strokeWidth={likes[cm.id] ? 0 : 1.6} style={likes[cm.id] ? { fill: '#ff0000' } : undefined} /> {cm.likes + (likes[cm.id] ? 1 : 0)}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="comment" size={14} /> Reply</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 24px', borderTop: `1px solid ${c.border}` }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={30} bg="#7c8cf8" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, opacity: .6, borderBottom: `1px solid ${c.border}`, paddingBottom: 5 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" /></div>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#3ea6ff' }}>Comment</span>
        </div>
      </div>
    );
  }

  /* ---------------- Facebook ---------------- */
  if (pid === 'facebook') {
    const dark = c.dark;
    const fbBg = dark ? '#18191a' : '#ffffff';
    const fg = dark ? '#e4e6eb' : '#050505';
    const bubble = dark ? '#3a3b3c' : '#f0f2f5';
    const sub = dark ? '#b0b3b8' : '#65676b';
    return (
      <div className="screen" style={{ background: fbBg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', padding: '4px 14px 10px', borderBottom: `1px solid ${c.border}` }}>
          <Icon name="back" size={22} />
          <span style={{ fontSize: 17, fontWeight: 700, flex: 1, textAlign: 'center' }}>Comments</span>
          <Icon name="more" size={20} />
        </div>
        <div style={{ flex: 'none', fontSize: 12, fontWeight: 600, color: sub, padding: '8px 14px 2px' }}>Most relevant <Icon name="down" size={11} /></div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 14px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {s.comments.map((cm) => (
            <div key={cm.id} style={{ display: 'flex', gap: 8 }}>
              <Avatar src={cm.avatar} name={cm.name} size={32} bg={c.t.brand} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ background: bubble, borderRadius: 16, padding: '8px 11px 9px', display: 'inline-block', maxWidth: '100%' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, color: fg }}><Nm id={cm.id} v={cm.name} />{cm.verified && <Verified size={11} />}</div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.36, marginTop: 1, color: fg }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11.5, fontWeight: 600, color: sub, padding: '3px 10px 0' }}>
                  <span><Tm id={cm.id} v={cm.time} /></span><span>Like</span><span>Reply</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginLeft: 'auto' }}>
                    <span onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} style={{ width: 18, height: 18, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center', color: '#fff' }}>
                      <Icon name="heart" size={10} strokeWidth={0} style={{ fill: '#fff' }} />
                    </span>
                    {cm.likes + (likes[cm.id] ? 1 : 0)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 24px', borderTop: `1px solid ${c.border}` }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={32} bg="#7c8cf8" />
          <div style={{ flex: 1, height: 36, borderRadius: 18, background: bubble, display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', fontSize: 13, color: sub }}>
            <span style={{ flex: 1 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Write a comment…" /></span>
            <Icon name="smile" size={17} /><Icon name="camera" size={17} />
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- LinkedIn ---------------- */
  if (pid === 'linkedin') {
    const dark = c.dark;
    const liBg = dark ? '#1b1f23' : '#ffffff';
    const fg = dark ? '#e9e5df' : '#191919';
    const sub = dark ? '#a3adb8' : '#666666';
    return (
      <div className="screen" style={{ background: dark ? '#000000' : '#f4f2ee', color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', padding: '4px 14px 10px' }}>
          <Icon name="back" size={22} />
          <span style={{ fontSize: 16, fontWeight: 700, flex: 1, marginLeft: 10 }}>Comments</span>
          <Icon name="more" size={20} />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '0 0 0', display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
          <div style={{ background: liBg, margin: '0 0', padding: '0 0 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', fontSize: 11.5, color: sub }}>
              <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center', color: '#fff' }}><Icon name="heart" size={9} strokeWidth={0} style={{ fill: '#fff' }} /></span>
              {total} · {s.comments[0]?.likes ?? 0} comments
            </div>
          </div>
          <div style={{ background: liBg, flex: 1, minHeight: 0, overflow: 'hidden', padding: '10px 14px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {s.comments.map((cm) => (
              <div key={cm.id} style={{ display: 'flex', gap: 9 }}>
                <Avatar src={cm.avatar} name={cm.name} size={38} bg={c.t.brand} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ background: dark ? '#2d3136' : '#f2f2f2', borderRadius: 8, padding: '8px 11px' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><Nm id={cm.id} v={cm.name} />{cm.verified && <Verified size={11} />}</div>
                    <div style={{ fontSize: 11, color: sub, marginTop: 1 }}>Anggota · 2nd</div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 4 }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                  </div>
                  <div style={{ display: 'flex', gap: 14, fontSize: 11.5, fontWeight: 600, color: sub, padding: '5px 4px 0' }}>
                    <span>Like</span><span>Reply</span><span><Tm id={cm.id} v={cm.time} /></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 24px', background: liBg, borderTop: `1px solid ${c.border}` }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={32} bg="#7c8cf8" />
          <div style={{ flex: 1, height: 36, borderRadius: 18, border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 13, color: sub }}>
            <InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" />
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Pinterest ---------------- */
  if (pid === 'pinterest') {
    const dark = c.dark;
    const pBg = dark ? '#111111' : '#ffffff';
    const fg = dark ? '#f0f0f0' : '#111111';
    return (
      <div className="screen" style={{ background: pBg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', padding: '4px 16px 10px' }}>
          <span style={{ fontSize: 18, fontWeight: 800, flex: 1 }}>Comments</span>
          <Icon name="xmark" size={21} />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {s.comments.map((cm) => (
            <div key={cm.id} style={{ display: 'flex', gap: 10 }}>
              <Avatar src={cm.avatar} name={cm.name} size={32} bg={c.t.brand} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}><Nm id={cm.id} v={cm.name} /></div>
                <div style={{ fontSize: 13, lineHeight: 1.4, marginTop: 1 }}><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
                <div style={{ fontSize: 11, opacity: .55, marginTop: 3 }}><Tm id={cm.id} v={cm.time} /> · Reply</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 10.5, opacity: .7, width: 24, paddingTop: 4 }}>
                <span onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} style={{ color: likes[cm.id] ? '#e60023' : undefined }}>
                  <Icon name="heart" size={16} strokeWidth={likes[cm.id] ? 0 : 1.6} style={likes[cm.id] ? { fill: '#e60023' } : undefined} />
                </span>
                {cm.likes}
              </div>
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px 24px' }}>
          <Avatar src={s.me.avatar} name={s.me.name} size={30} bg="#7c8cf8" />
          <div style={{ flex: 1, height: 38, borderRadius: 19, background: dark ? '#2a2a2a' : '#f1f1f1', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 13 }}>
            <span style={{ flex: 1 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" /></span>
            <Icon name="send" size={17} />
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Generic fallback ---------------- */
  const renderCmt = (cm: Cmt, reply = false) => (
    <div key={cm.id} className={reply ? 'cm-reply' : 'cm-item'}>
      <Avatar src={cm.avatar} name={cm.name} size={reply ? 28 : 34} bg={c.t.brand} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nm">
          <Nm id={cm.id} v={cm.name} />
          {cm.verified && <Verified size={12} />}
          <span style={{ opacity: .7 }}>· <Tm id={cm.id} v={cm.time} /></span>
        </div>
        <div className="tx"><Txt id={cm.id} v={cm.text} ph="comment" multi /></div>
        <div className="meta"><span>Reply</span><span style={{ opacity: .8 }}>View replies</span></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 11, opacity: .65, width: 26 }}>
        <span onClick={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} style={{ color: likes[cm.id] ? '#ff3040' : undefined }}>
          <Icon name="heart" size={18} strokeWidth={likes[cm.id] ? 0 : 1.7} style={likes[cm.id] ? { fill: '#ff3040' } : undefined} />
        </span>
        {cm.likes + (likes[cm.id] ? 1 : 0)}
      </div>
    </div>
  );
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="cm-head" style={{ borderColor: c.border }}>
        <Icon name="back" size={22} />
        <div className="t"><InlineText value={`${total} comments`} onChange={(v) => { const n = parseInt(v.replace(/[^0-9]/g, ''), 10); onUpdate((d) => { if (Number.isFinite(n)) d.commentsCount = n; }); }} /></div>
        <Icon name="close" size={20} />
      </div>
      <div className="cm-body">
        {s.comments.map((cm) => (
          <div key={cm.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {renderCmt(cm)}
            {cm.replies?.map((r) => renderCmt(r, true))}
          </div>
        ))}
      </div>
      <div className="cm-comp" style={{ borderColor: c.border }}>
        <Avatar src={s.me.avatar} name={s.me.name} size={32} bg="#7c8cf8" />
        <div className="inp" style={{ background: c.dark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.14)', color: c.headerText }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add a comment…" /></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Story                                                               */
/* ------------------------------------------------------------------ */

/** Navigasi story: swipe kiri/kanan atau tap sisi kanan = next, sisi kiri = prev. */
function useStorySwipe(prev: () => void, next: () => void) {
  const sx = useRef<number | null>(null);
  const moved = useRef(false);
  return {
    onPointerDown: (e: { clientX: number }) => { sx.current = e.clientX; moved.current = false; },
    onPointerUp: (e: { clientX: number; currentTarget: EventTarget & HTMLElement }) => {
      const start = sx.current; sx.current = null;
      if (start === null) return;
      const dx = e.clientX - start;
      if (Math.abs(dx) > 24) { moved.current = true; dx < 0 ? next() : prev(); return; }
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX - r.left < r.width * 0.35) prev(); else next();
    },
  };
}

function WhatsAppStatus({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const editable = useEditable();
  const st = s.story;
  const owner = s.contact;
  const deck = useStoryDeck(s);
  const swipe = useStorySwipe(deck.prev, deck.next);
  const cur = deck.cur;
  const photo = cur.photo ?? (deck.multi ? undefined : st.photo);
  const caption = deck.multi ? (cur.caption ?? '') : st.caption;
  const time = deck.multi ? (cur.time ?? st.time) : st.time;
  const music = deck.multi ? (cur.music ?? '') : st.music;
  const setCurPhoto = (url: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.photo = url; return; } }
    d.story.photo = url;
  });
  const setCurCaption = (v: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.caption = v; return; } }
    d.story.caption = v;
  });
  const setCurTime = (v: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.time = v; return; } }
    d.story.time = v;
  });
  const setCurMusic = (v: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.music = v; return; } }
    d.story.music = v;
  });
  const imgPick = useImagePicker(setCurPhoto);
  return (
    <div
      className="screen"
      style={{ color: '#fff', background: '#0b141a', touchAction: 'pan-y' }}
      {...swipe}
    >
      {imgPick.el}
      <div style={{ position: 'absolute', inset: 0 }} onClick={() => imgPick.editable && imgPick.open()}>
        {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: imgPick.editable ? 'copy' : undefined }} /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#0f1c24 0%,#31404a 55%,#5d6a5f 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.18)', cursor: imgPick.editable ? 'copy' : undefined }}>
            <Icon name="image" size={54} />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.45),transparent 22%,transparent 62%,rgba(0,0,0,.62))' }} />
      </div>
      <div className="st-wrap">
        <PhoneStatusBar c={c} iconColor="#fff" />
        <div style={{ paddingTop: 2 }}>
          <div className="st-bars" style={{ padding: '2px 12px 0', gap: 4 }}>
            {deck.items.map((it, i) => (
              <i key={it.id} style={{ height: 2.5 }}><b style={{ width: i < deck.idx ? '100%' : i === deck.idx ? '55%' : '0%' }} /></i>
            ))}
          </div>
          {/* header Status WhatsApp: avatar, nama + waktu, tombol pause & tutup */}
          <div className="st-top" style={{ paddingTop: 10, gap: 10 }}>
            <Avatar src={owner.avatar} name={owner.name} size={36} bg="#25d366" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="nm" style={{ fontSize: 14.5, fontWeight: 600 }}><InlineText value={owner.name || owner.handle} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} /></div>
              <div className="tm" style={{ fontSize: 11.5, opacity: .82 }}><InlineText value={time || 'Just now'} onChange={setCurTime} /></div>
            </div>
            {/* ikon pause (dua batang) */}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 22, padding: '0 2px' }}>
              <i style={{ display: 'block', width: 3, height: 16, borderRadius: 1, background: '#fff' }} />
              <i style={{ display: 'block', width: 3, height: 16, borderRadius: 1, background: '#fff' }} />
            </span>
            <Icon name="close" size={22} style={{ opacity: .95 }} />
          </div>
        </div>
        {music && (
          <div className="st-music" style={{ background: 'rgba(0,0,0,.42)' }}>
            <Icon name="music" size={13} />
            <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}><InlineText value={music} onChange={setCurMusic} /></span>
          </div>
        )}
        {/* caption kiri-bawah di atas footer, seperti aplikasi aslinya */}
        <div className="st-cap" style={{ padding: '0 16px 14px', fontSize: 16.5, fontWeight: 500, textAlign: 'left', textShadow: '0 1px 6px rgba(0,0,0,.55)' }}><InlineText value={caption} onChange={setCurCaption} multiline /></div>
        {/* footer Status iOS: pill Reply (ikon kamera + emoji di dalam) lalu ikon suka (heart) */}
        <div className="st-reply" style={{ gap: 10, padding: '0 12px 22px' }}>
          <div style={{ flex: 1, height: 44, borderRadius: 22, border: '1px solid rgba(255,255,255,.4)', background: 'rgba(22,27,32,.62)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 6px 0 12px' }}>
            <Icon name="camera" size={20} style={{ opacity: .92 }} />
            <span style={{ flex: 1, fontSize: 14, color: '#fff', opacity: .92 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Reply" /></span>
            <Icon name="smile" size={21} style={{ opacity: .92 }} />
          </div>
          <Icon name="heart" size={26} style={{ color: '#fff' }} />
        </div>
      </div>
      {/* petunjuk: swipe untuk pindah story */}
      {deck.multi && !editable && (
        <span style={{ position: 'absolute', bottom: 86, right: 14, fontSize: 10, opacity: .55, zIndex: 25 }}>{deck.idx + 1}/{deck.items.length}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* TikTok story / foto (layout DM-foto TikTok: kartu foto, caption    */
/* kotak putih di tengah, music pill, composer "Message" + emoji)     */
/* ------------------------------------------------------------------ */

function TikTokStory({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const st = s.story;
  const user = (s.contact.handle || s.contact.name || 'user').replace(/^@/, '');
  const photo = st.photo;
  const imgPick = useImagePicker((url) => onUpdate((d) => { d.story.photo = url; }));
  return (
    <div className="screen" style={{ background: '#050506', color: '#f9fafb', display: 'flex', flexDirection: 'column' }}>
      {imgPick.el}
      {/* kartu foto di tengah (rounded 8) — area atas & bawah hitam */}
      <div onClick={() => imgPick.editable && imgPick.open()} style={{ position: 'absolute', left: 0, right: 0, top: 54, bottom: 118, overflow: 'hidden', borderRadius: 8, cursor: imgPick.editable ? 'copy' : undefined }}>
        {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#2b1b2f 0%,#5a2f4d 45%,#a4485f 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.25)' }}><Icon name="image" size={54} /></div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.25),transparent 20%,transparent 72%,rgba(0,0,0,.35))' }} />
      </div>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      {/* progress 1px */}
      <div style={{ position: 'relative', margin: '0 16px', height: 1.5, borderRadius: 3, background: 'rgba(255,255,255,.28)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min(100, Math.max(0, (st.progress + 1) * 33))}%`, background: '#f9fafb', borderRadius: 3 }} />
      </div>
      {/* baris user + waktu + ··· + X */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px 0' }}>
        <Avatar src={s.contact.avatar} name={s.contact.name} size={30} bg="#fe2c55" />
        <span style={{ fontSize: 15, fontWeight: 700, color: '#f9fafb' }}><InlineText value={user} onChange={(v) => onUpdate((d) => { d.contact.handle = v.startsWith('@') || !v ? v : `@${v}`; })} placeholder="username" /></span>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,.72)' }}><InlineText value={st.time} onChange={(v) => onUpdate((d) => { d.story.time = v; })} placeholder="now" /></span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Icon name="more" size={21} strokeWidth={2.2} />
          <Icon name="xmark" size={20} strokeWidth={2.2} />
        </span>
      </div>
      {/* caption gaya text-sticker: kotak putih, teks hitam, di tengah */}
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 28px' }}>
        <div style={{ background: '#ffffff', color: '#161823', borderRadius: 4, padding: '4px 9px', fontSize: 29, fontWeight: 700, lineHeight: 1.16, letterSpacing: '-.01em', textAlign: 'center', maxWidth: '100%', whiteSpace: 'pre-wrap' }}>
          <InlineText value={st.caption} onChange={(v) => onUpdate((d) => { d.story.caption = v; })} multiline placeholder="Caption" />
        </div>
      </div>
      {/* sub-caption kecil kiri bawah di atas music pill */}
      <div style={{ position: 'relative', padding: '0 14px 8px', fontSize: 13, fontWeight: 500, color: '#f9fafb' }}>
        <InlineText value={st.sub ?? ''} onChange={(v) => onUpdate((d) => { d.story.sub = v; })} placeholder="caption bawah…" />
      </div>
      {/* music pill */}
      <div style={{ position: 'relative', alignSelf: 'flex-start', margin: '0 14px 8px', display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,.34)', borderRadius: 4, padding: '4px 8px', color: '#f9fafb', fontSize: 12, fontWeight: 500, maxWidth: '80%' }}>
        <Icon name="music" size={13} />
        <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}><InlineText value={st.music} onChange={(v) => onUpdate((d) => { d.story.music = v; })} /></span>
      </div>
      {/* composer: pill "Message" + emoji, lalu heart & share */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 9, background: '#050506', padding: '8px 14px 24px' }}>
        <div style={{ flex: 1, height: 38, borderRadius: 19, background: 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px 0 12px' }}>
          <span style={{ flex: 1, fontSize: 14, color: '#f9fafb' }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Message" /></span>
          <span style={{ fontSize: 17, letterSpacing: '.08em', flex: 'none' }}>❤️🔥👏</span>
        </div>
        <Icon name="heart" size={23} style={{ color: '#f9fafb' }} />
        <Icon name="share" size={21} style={{ color: '#f9fafb' }} />
      </div>
    </div>
  );
}

export function StoryScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const c = ctxOf(s);
  const editable = useEditable();
  const st = s.story;
  const deck = useStoryDeck(s);
  const swipe = useStorySwipe(deck.prev, deck.next);
  const cur = deck.cur;
  const setCurPhoto = (url: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.photo = url; return; } }
    d.story.photo = url;
  });
  const setCurCaption = (v: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.caption = v; return; } }
    d.story.caption = v;
  });
  const setCurTime = (v: string) => onUpdate((d) => {
    if (d.story.stories?.length) { const it = d.story.stories[deck.idx]; if (it) { it.time = v; return; } }
    d.story.time = v;
  });
  const imgPick = useImagePicker(setCurPhoto);
  if (s.platform === 'whatsapp') return <WhatsAppStatus s={s} />;
  if (s.platform === 'tiktok') return <TikTokStory s={s} />;
  const photo = deck.multi ? cur.photo : st.photo;
  const caption = deck.multi ? (cur.caption ?? '') : st.caption;
  const time = deck.multi ? (cur.time ?? st.time) : st.time;
  return (
    <div className="screen" style={{ color: '#fff', touchAction: 'pan-y' }} {...swipe}>
      {imgPick.el}
      <div className="st-bg" onClick={() => imgPick.editable && imgPick.open()} style={{ cursor: imgPick.editable ? 'copy' : undefined }}>
        {photo ? <img src={photo} alt="" /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#20283a 0%,#4b3552 52%,#c0846a 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.22)' }}>
            <Icon name="image" size={54} />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.35),transparent 27%,transparent 62%,rgba(0,0,0,.45))' }} />
      </div>
      <div className="st-wrap">
        <PhoneStatusBar c={c} iconColor="#fff" />
        <div style={{ paddingTop: 4 }}>
          <div className="st-bars">
            {deck.items.map((it, i) => (
              <i key={it.id}><b style={{ width: i < deck.idx ? '100%' : i === deck.idx ? '55%' : '0%' }} /></i>
            ))}
          </div>
          <div className="st-top" style={{ paddingTop: 10 }}>
            <Avatar src={s.contact.avatar} name={s.contact.name} size={32} bg="#e1306c" pick={(v) => onUpdate((d) => { d.contact.avatar = v; })} />
            <div style={{ flex: 1 }}>
              <div className="nm"><InlineText value={s.contact.handle || s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.handle = v; })} /> {deck.idx > 0 || st.progress > 0 ? <span className="tm" style={{ fontWeight: 400 }}>· <InlineText value={time} onChange={setCurTime} /></span> : null}</div>
            </div>
            <Icon name="more" size={20} />
            <Icon name="close" size={20} />
          </div>
        </div>
        {st.music && <div className="st-music"><Icon name="music" size={13} /><span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}><InlineText value={st.music} onChange={(v) => onUpdate((d) => { d.story.music = v; })} /></span></div>}
        <div className="st-cap"><InlineText value={caption} onChange={setCurCaption} multiline placeholder="Caption" /></div>
        <div className="st-reply">
          <div className="inp" style={{ flex: 1 }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Send message" /></div>
          <Icon name="heart" size={24} />
          <Icon name="share" size={22} />
        </div>
      </div>
      {deck.multi && !editable && (
        <span style={{ position: 'absolute', bottom: 90, right: 14, fontSize: 10, opacity: .55, zIndex: 25 }}>{deck.idx + 1}/{deck.items.length}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inbox                                                               */
/* ------------------------------------------------------------------ */

export function InboxScreen({ s }: { s: Scene }) {
  const c = ctxOf(s), t = c.t;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const useGoInbox = useGo();
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar">
        <div className="ttl">{t.id === 'whatsapp' ? 'Chats' : t.id === 'imessage' ? 'Messages' : t.id === 'x' ? 'Messages' : t.id === 'linkedin' ? 'Messaging' : 'Inbox'}</div>
        <div className="fk-row" style={{ gap: 12 }}><Icon name="search" size={20} /><Icon name="edit" size={20} /></div>
      </div>
      <div className="scroll">
        {s.inbox.map((it) => (
          <div key={it.id} className="li-row" onClick={() => useGoInbox?.('chat')} style={{ borderBottom: `1px solid ${c.border}`, padding: '10px 14px', cursor: 'pointer' }}>
            <div style={{ position: 'relative' }}>
              <Avatar src={it.avatar} name={it.name} size={48} bg={c.t.brand} />
              {it.online && <span style={{ position: 'absolute', right: 0, bottom: 1, width: 12, height: 12, borderRadius: '50%', background: '#34c759', border: `2px solid ${c.chatBg}` }} />}
            </div>
            <div className="grow">
              <div className="nm"><InlineText value={it.name} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.name = v; })} />{it.verified && <Verified size={12} />}</div>
              <div className="pv"><InlineText value={it.preview} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.preview = v; })} /></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <span className="tm">{it.time}</span>
              {!!it.unread && <span className="li-unread" style={{ background: t.id === 'whatsapp' ? '#25d366' : c.accent }}>{it.unread}</span>}
              {it.muted && <Icon name="bell" size={15} style={{ opacity: .35 }} />}
            </div>
          </div>
        ))}
      </div>
      <div className="tabbar" style={{ color: c.headerText, borderColor: c.border }}>
        {[['home', 'Chats'], ['phone', 'Calls'], ['users', 'Groups'], ['settings', 'Settings']].map(([ic, lb], i) => (
          <span key={lb} className={`tab ${i === 0 ? 'on' : ''}`}><Icon name={ic} size={21} /><span>{lb}</span></span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Activity                                                            */
/* ------------------------------------------------------------------ */

export function IGTabBar({ s, active = -1 }: { s: Scene; active?: number }) {
  const c = ctxOf(s);
  const items = ['home', 'search', 'plus', 'reels', 'user'];
  return (
    <div style={{ flex: 'none', height: 64, padding: '8px 10px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', background: c.chatBg, borderTop: `1px solid ${c.border}`, color: c.headerText }}>
      {items.map((n, i) => (
        <span key={n} style={{ display: 'grid', placeItems: 'center', color: c.headerText }}>
          {n === 'plus' ? (
            <span style={{ width: 30, height: 30, borderRadius: 9, border: `2px solid ${c.headerText}`, display: 'grid', placeItems: 'center' }}><Icon name="plus" size={18} strokeWidth={2.2} /></span>
          ) : n === 'user' ? (
            <span style={{ width: 28, height: 28, borderRadius: '50%', padding: 1.5, border: i === active ? `1.5px solid ${c.headerText}` : '1.5px solid transparent' }}>
              <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={25} bg="#7c8cf8" />
            </span>
          ) : (
            <Icon name={n} size={25} strokeWidth={i === active ? 2.2 : 1.7} style={i === active && n === 'home' ? { fill: c.headerText } : undefined} />
          )}
        </span>
      ))}
    </div>
  );
}

/** Activity TikTok (layar Inbox → All activity): tab All activity/Likes/Comments/Followers/Mentions, baris notifikasi + tab bar TikTok. */
function TikTokActivityScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const [tab, setTab] = useState(0);
  const tabs = ['All activity', 'Likes', 'Comments', 'Followers', 'Mentions'];
  const iconOf: Record<string, string> = { like: 'heartFill', comment: 'comment', follow: 'user', mention: 'external', gift: 'gift' };
  const label: Record<string, string> = { like: 'liked your comment', comment: 'commented on your video', follow: 'started following you', mention: 'mentioned you in a comment', gift: 'sent you a gift' };
  return (
    <div className="screen" style={{ background: '#000000', color: '#ffffff' }}>
      <PhoneStatusBar c={{ ...c, dark: true }} iconColor="#fff" />
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 14px 8px' }}>
        <span style={{ fontSize: 23, fontWeight: 800, letterSpacing: '-.01em' }}>Inbox</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Icon name="send" size={21} /><Icon name="settings" size={21} /></span>
      </div>
      <div style={{ flex: 'none', display: 'flex', gap: 16, padding: '0 14px', borderBottom: '1px solid rgba(255,255,255,.12)', overflow: 'hidden' }}>
        {tabs.map((t, i) => (
          <span key={t} onClick={() => setTab(i)} style={{ fontSize: 13.5, fontWeight: i === tab ? 700 : 500, color: i === tab ? '#fff' : 'rgba(255,255,255,.55)', padding: '8px 0 10px', borderBottom: i === tab ? '2px solid #fff' : '2px solid transparent', whiteSpace: 'nowrap' }}>{t}</span>
        ))}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.notifications.map((n) => (
          <div key={n.id} onClick={() => go?.('post')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', cursor: go ? 'pointer' : undefined }}>
            <div style={{ position: 'relative', flex: 'none' }}>
              <Avatar src={n.avatar} name={n.name} size={46} bg="#2a2a2e" />
              <span style={{ position: 'absolute', right: -4, bottom: -4, width: 21, height: 21, borderRadius: '50%', background: n.type === 'like' || n.type === 'gift' ? '#fe2c55' : '#00aed0', display: 'grid', placeItems: 'center', color: '#fff', border: '1.5px solid #000' }}>
                <Icon name={iconOf[n.type] || 'bell'} size={11} strokeWidth={2} />
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, lineHeight: 1.35 }}>
                <b><InlineText value={n.name} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.name = v; })} /></b>{' '}
                <span style={{ color: 'rgba(255,255,255,.78)' }}><InlineText value={n.text || label[n.type]} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.text = v; })} /></span>
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,.5)', marginTop: 3 }}>
                <InlineText value={n.time} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.time = v; })} /> ago
              </div>
            </div>
            {n.type === 'follow' ? (
              <span style={{ padding: '5px 13px', borderRadius: 4, background: '#fe2c55', fontSize: 12.5, fontWeight: 700, flex: 'none' }}>Follow back</span>
            ) : (
              <span style={{ width: 40, height: 52, borderRadius: 4, background: '#2a2a2e', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.35)', flex: 'none' }}><Icon name="play" size={15} /></span>
            )}
          </div>
        ))}
      </div>
      <TikTokTabBar active={3} />
    </div>
  );
}

/** Activity Instagram: judul Activity + chip All/Likes/Comments/Follows, baris notifikasi dengan badge ikon warna, tab bar IG (Home/Search/+/Reels/Profile). */
function InstagramActivityScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const [tab, setTab] = useState(0);
  const tabs = ['All', 'Likes', 'Comments', 'Follows'];
  const iconCol: Record<string, string> = { like: '#ff3040', comment: '#0095f6', follow: '#0095f6', mention: '#0095f6', gift: '#ff3040' };
  const label: Record<string, string> = { like: 'liked your post.', comment: 'commented on your post.', follow: 'started following you.', mention: 'mentioned you in a comment.', gift: 'sent you a gift.' };
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 16px 8px' }}>
        <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.01em' }}>Activity</span>
        <Icon name="bell" size={22} />
      </div>
      <div style={{ flex: 'none', display: 'flex', gap: 8, padding: '0 16px 10px' }}>
        {tabs.map((t, i) => (
          <span key={t} onClick={() => setTab(i)} style={{ padding: '5px 13px', borderRadius: 99, fontSize: 13, fontWeight: 600, background: i === tab ? c.headerText : (c.dark ? 'rgba(255,255,255,.1)' : '#efefef'), color: i === tab ? c.chatBg : c.headerText }}>{t}</span>
        ))}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.notifications.map((n) => (
          <div key={n.id} onClick={() => go?.('post')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 16px', cursor: go ? 'pointer' : undefined }}>
            <div style={{ position: 'relative', flex: 'none' }}>
              <Avatar src={n.avatar} name={n.name} size={44} bg={c.t.brand} />
              <span style={{ position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: '50%', background: iconCol[n.type] || '#0095f6', display: 'grid', placeItems: 'center', color: '#fff', border: `2px solid ${c.chatBg}` }}>
                <Icon name={n.type === 'like' ? 'heartFill' : n.type === 'comment' ? 'comment' : n.type === 'gift' ? 'gift' : 'user'} size={10} strokeWidth={2} />
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0, fontSize: 13.5, lineHeight: 1.38 }}>
              <b><InlineText value={n.name} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.name = v; })} /></b>{' '}
              <InlineText value={n.text || label[n.type]} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.text = v; })} />
              {' '}<span style={{ color: c.dark ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.42)' }}>
                <InlineText value={n.time} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.time = v; })} /> ago
              </span>
            </div>
            {n.type === 'follow' ? (
              <span style={{ padding: '6px 13px', borderRadius: 8, background: '#0095f6', color: '#fff', fontSize: 12.5, fontWeight: 700, flex: 'none' }}>Follow</span>
            ) : n.type !== 'mention' ? (
              <span style={{ width: 44, height: 44, borderRadius: 4, background: c.dark ? '#262626' : '#efefef', display: 'grid', placeItems: 'center', color: 'rgba(128,128,128,.5)', flex: 'none' }}><Icon name="image" size={18} /></span>
            ) : null}
          </div>
        ))}
      </div>
      <IGTabBar s={s} active={-1} />
    </div>
  );
}

export function ActivityScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  if (c.t.id === 'tiktok') return <TikTokActivityScreen s={s} />;
  if (c.t.id === 'instagram') return <InstagramActivityScreen s={s} />;
  const groups: [string, string[]][] = [['Today', ['like', 'comment', 'follow', 'mention']], ['This week', ['like', 'comment']]];
  void groups;
  const label: Record<string, string> = { like: 'liked your post', comment: 'commented on your post', follow: 'started following you', mention: 'mentioned you', gift: 'sent you a gift' };
  const icon: Record<string, string> = { like: 'heart', comment: 'comment', follow: 'user', mention: 'external', gift: 'folder' };
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar"><div className="ttl">Activity</div><Icon name="settings" size={20} /></div>
      <div className="scroll">
        <div style={{ padding: '4px 16px 10px', fontSize: 12, fontWeight: 700, opacity: .55 }}>Today</div>
        {s.notifications.map((n, i) => (
          <div key={n.id} className="li-row" style={{ background: n.unread && i < 2 ? (c.dark ? 'rgba(255,255,255,.045)' : 'rgba(91,91,214,.05)') : undefined }}>
            <div style={{ position: 'relative' }}>
              <Avatar src={n.avatar} name={n.name} size={42} bg={c.t.brand} />
              <span style={{ position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: '50%', display: 'grid', placeItems: 'center', background: c.accent, color: '#fff', border: `2px solid ${c.chatBg}` }}>
                <Icon name={icon[n.type]} size={11} strokeWidth={2} />
              </span>
            </div>
            <div className="grow">
              <div style={{ fontSize: 13, lineHeight: 1.38 }}><b><InlineText value={n.name} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.name = v; })} /></b>{' '}<InlineText value={n.text || label[n.type]} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.text = v; })} multiline /></div>
              <div className="pv" style={{ marginTop: 2 }}><InlineText value={n.time} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.time = v; })} /> ago</div>
            </div>
            {n.unread && <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.accent }} />}
          </div>
        ))}
      </div>
      <div className="tabbar" style={{ color: c.headerText, borderColor: c.border }}>
        {[['home', 'Home'], ['users', 'Friends'], ['plus', 'Create'], ['bell', 'Activity'], ['user', 'Profile']].map(([ic, lb], i) => (
          <span key={lb} className={`tab ${i === 3 ? 'on' : ''}`}><Icon name={ic} size={21} /><span>{lb}</span></span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Feed                                                                */
/* ------------------------------------------------------------------ */

export function FeedScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const editable = useEditable();
  const feedFileRef = useRef<HTMLInputElement | null>(null);
  const feedTargetRef = useRef<string | null>(null);
  const openFeedPicker = (id: string) => { if (!editable) return; feedTargetRef.current = id; feedFileRef.current?.click(); };
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      {editable && <input ref={feedFileRef} type="file" accept="image/*" hidden onChange={(e) => {
        const f = e.target.files?.[0];
        const id = feedTargetRef.current;
        if (f && id) { const fr = new FileReader(); fr.onload = () => onUpdate((d) => { const it = d.feed.find((x) => x.id === id); if (it) it.image = String(fr.result); }); fr.readAsDataURL(f); }
        e.currentTarget.value = '';
      }} />}
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar">
        <div className="ttl" style={{ fontFamily: 'var(--font)' }}>{c.t.name}</div>
        <div className="fk-row" style={{ gap: 12 }}><Icon name="plus" size={21} /><Icon name="heart" size={21} /><Icon name="send" size={20} /></div>
      </div>
      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {s.feed.map((it) => (
          <div key={it.id} style={{ paddingBottom: 10, borderBottom: `8px solid ${c.dark ? 'rgba(255,255,255,.05)' : 'rgba(120,120,128,.08)'}` }}>
            {/* Pinterest: grid rekomendasi gambar penuh lebar, tidak ada avatar/header per pin */}
            {c.t.id === 'pinterest' ? (
              <>
                <div onClick={() => openFeedPicker(it.id)} style={{ width: '100%', aspectRatio: '4/5', background: '#e6e6e6', position: 'relative', overflow: 'hidden', cursor: editable ? 'copy' : undefined }}>
                  {it.image ? <img src={it.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', background: '#d9d9d9', display: 'grid', placeItems: 'center', color: '#999' }}>{it.text || 'Add image'}</div>}
                  <span style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(0,0,0,.55)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 8 }}>{it.likes ? it.likes.toLocaleString() : '--'}</span>
                </div>
                <div style={{ padding: '8px 14px 4px', fontSize: 12.5 }}><InlineText value={it.text} onChange={(v) => onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f) f.text = v; })} placeholder="Add a comment…" /></div>
              </>
            ) : (
              <>
                <div className="po-head" style={{ padding: '6px 14px 8px' }}>
                  <Avatar src={it.avatar} name={it.name} size={34} bg={c.t.brand} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="nm"><InlineText value={it.handle} onChange={(v) => onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f) f.handle = v; })} /> {it.verified && <Verified size={12} />}</div>
                    <div className="sub"><InlineText value={it.location || it.time} onChange={(v) => onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f) f.location = v; })} /></div>
                  </div>
                  <Icon name="more" size={19} />
                </div>
                <div onClick={() => openFeedPicker(it.id)} style={{ width: '100%', aspectRatio: '4/3', background: it.image ? undefined : 'linear-gradient(140deg,#dde3ef,#bfc8da)', display: 'grid', placeItems: 'center', overflow: 'hidden', cursor: editable ? 'copy' : undefined }}>
                  {it.image ? <img src={it.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="image" size={34} style={{ opacity: .3 }} />}
                </div>
                <div className="po-actions" style={{ padding: '9px 14px 2px' }}>
                  <span onClick={() => setLikes((l) => ({ ...l, [it.id]: !l[it.id] }))} style={{ color: likes[it.id] ? '#ff3040' : undefined }}>
                    <Icon name="heart" size={22} strokeWidth={likes[it.id] ? 0 : 1.7} style={likes[it.id] ? { fill: '#ff3040' } : undefined} />
                  </span>
                  <Icon name="comment" size={21} /><Icon name="send" size={21} />
                  <span className="right"><Icon name="bookmark" size={21} /></span>
                </div>
                <div className="po-likes" style={{ fontSize: 12.5 }}>
                  <InlineText value={`${(it.likes + (likes[it.id] ? 1 : 0)).toLocaleString()} likes`} onChange={(v) => { const n = parseInt(v.replace(/[^0-9]/g, ''), 10); onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f && Number.isFinite(n)) f.likes = n; }); }} />
                </div>
                <div className="po-cap" style={{ fontSize: 12.5 }}><InlineText value={it.handle} onChange={(v) => onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f) f.handle = v; })} />{' '}<InlineText value={it.text} onChange={(v) => onUpdate((d) => { const f = d.feed.find((x) => x.id === it.id); if (f) f.text = v; })} multiline /></div>
                <div className="po-cap" style={{ fontSize: 12, opacity: .5 }}>View all {it.comments} comments</div>
              </>
            )}
          </div>
        ))}
      </div>
      {c.t.id === 'instagram' ? <IGTabBar s={s} active={0} /> : (
      <div className="tabbar" style={{ color: c.headerText, borderColor: c.border }}>
        {['home', 'search', 'plus', 'heart', 'user'].map((n, i) => (
          <span key={n} className={`tab ${i === 0 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
        ))}
      </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function ProfileScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const p = s.profile;
  const isTT = c.t.id === 'tiktok';
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
        <Icon name="back" size={22} />
        <div className="nm" style={{ fontSize: 15 }}>{p.handle}</div>
        <div style={{ marginLeft: 'auto' }} className="fk-row"><Icon name="search" size={20} /><Icon name="more" size={21} /></div>
      </div>
      <div className="scroll" style={{ display: 'flex', flexDirection: 'column' }}>
        {isTT ? (
          <div className="pr-head" style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', paddingTop: 8 }}>
            <Avatar src={p.avatar} name={p.name} size={78} bg={c.t.brand} />
            <div style={{ flex: 1 }}>
              <div className="nm" style={{ fontSize: 16 }}>{p.name} {p.verified && <Verified size={13} />}</div>
              <div className="hd">{p.handle}</div>
              <div className="fk-row" style={{ gap: 18, marginTop: 10 }}>
                <div><b style={{ fontSize: 15 }}>{p.following}</b> <span style={{ fontSize: 11, opacity: .65 }}>Following</span></div>
                <div><b style={{ fontSize: 15 }}>{p.followers}</b> <span style={{ fontSize: 11, opacity: .65 }}>Followers</span></div>
                <div><b style={{ fontSize: 15 }}>{p.posts}</b> <span style={{ fontSize: 11, opacity: .65 }}>Likes</span></div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="pr-head" style={{ paddingTop: 10 }}>
              <Avatar src={p.avatar} name={p.name} size={82} bg={c.t.brand} />
              <div className="nm" style={{ marginTop: 8 }}>{p.name} {p.verified && <Verified size={14} />}</div>
              <div className="hd">{p.handle}</div>
            </div>
            <div className="pr-stats">
              <div><b>{p.posts}</b><span>posts</span></div>
              <div><b>{p.followers}</b><span>followers</span></div>
              <div><b>{p.following}</b><span>following</span></div>
            </div>
            <div className="pr-bio">{p.bio}</div>
            {p.link && <div style={{ textAlign: 'center', fontSize: 12.5, fontWeight: 600, color: c.accent, marginTop: 6 }}>{p.link}</div>}
          </>
        )}
        <div className="fk-row" style={{ gap: 8, padding: '12px 16px 12px' }}>
          <div style={{ flex: 1, height: 32, borderRadius: 9, background: isTT ? c.accent : 'rgba(120,120,128,.16)', color: isTT ? '#fff' : undefined, display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Follow</div>
          <div style={{ flex: 1, height: 32, borderRadius: 9, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Message</div>
          <div style={{ width: 34, height: 32, borderRadius: 9, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center' }}><Icon name="down" size={15} /></div>
        </div>
        {isTT && <div className="pr-bio" style={{ textAlign: 'left', padding: '0 16px', fontSize: 12.5 }}>{p.bio}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-around', padding: '12px 16px 0', borderBottom: `1px solid ${c.border}`, fontSize: 12.5, fontWeight: 600 }}>
          {['Posts', 'Reels', 'Tagged'].map((t, i) => (
            <div key={t} style={{ paddingBottom: 8, borderBottom: i === 0 ? `2px solid ${c.headerText}` : '2px solid transparent', opacity: i === 0 ? 1 : .55 }}>{t}</div>
          ))}
        </div>
        <div className="pr-grid" style={{ marginTop: 2, gridTemplateColumns: isTT ? 'repeat(3,1fr)' : 'repeat(3,1fr)' }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <i key={i} style={{ background: `linear-gradient(${120 + i * 24}deg, hsl(${(i * 37) % 360} 26% 72%), hsl(${(i * 37 + 40) % 360} 30% 52%))` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Screens: lock & home                                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Lock screen iOS terbaru (iOS 18+)                                   */
/* ------------------------------------------------------------------ */

function IOSLockScreen({ s }: { s: Scene }) {
  const sc = s.screens;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const c = ctxOf(s);
  const app = s.platform;
  const bg = sc.wallpaper
    ? `url("${sc.wallpaper}") center / cover no-repeat`
    : 'linear-gradient(165deg,#0b1026 0%,#1b2a5c 38%,#5a3f7a 68%,#d97b8a 100%)';
  /* notifikasi utama lock screen = pesan terakhir dari chat platform ini */
  const lastIn = [...s.messages].reverse().find((m) => m.side === 'in');
  const sender = s.contact.name || THEMES[app]?.name || 'Message';
  const body = lastIn
    ? (lastIn.kind === 'photo' ? 'Photo' : lastIn.kind === 'voice' ? `Voice message (${lastIn.dur || '0:07'})` : lastIn.text)
    : (s.notifications[0]?.text || 'New message');
  const stack = (sc.notifs || []).slice(0, 3);
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, background: bg }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.34) 0%,transparent 20%,transparent 56%,rgba(0,0,0,.44) 100%)' }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* status bar iOS lock screen: sinyal/wifi kiri, jaringan + baterai kanan (jam besar di tengah) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', height: 46, color: '#fff' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <SignalBars color="#fff" level={s.status.signal} />
            {s.status.wifi && <WifiGlyph color="#fff" />}
            {s.device.kind === 'android' && s.status.carrier && <span style={{ fontSize: 11.5, fontWeight: 600 }}>{s.status.carrier}</span>}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {s.status.network !== 'Wi-Fi' && <span style={{ fontSize: 11, fontWeight: 700 }}>{s.status.network}</span>}
            <BatteryGlyph pct={s.status.battery} color="#fff" />
          </span>
        </div>
        {/* tanggal + jam besar iOS 18 */}
        <div style={{ textAlign: 'center', marginTop: 6 }}>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '.01em', textShadow: '0 1px 8px rgba(0,0,0,.3)', display: 'flex', justifyContent: 'center' }}>
            <InlineText value={sc.date} onChange={(v) => onUpdate((d) => { d.screens.date = v; })} placeholder="Tuesday, December 24" />
          </div>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.02, letterSpacing: '-.04em', fontVariantNumeric: 'tabular-nums', textShadow: '0 2px 16px rgba(0,0,0,.28)', display: 'flex', justifyContent: 'center' }}>
            <InlineText value={sc.clock} onChange={(v) => onUpdate((d) => { d.screens.clock = v; })} placeholder="9:41" />
          </div>
        </div>
        {/* widget kaca di bawah jam */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', padding: '0 22px', marginTop: 10 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(16px)', borderRadius: 15, padding: '5px 11px', fontSize: 11.5, fontWeight: 600 }}>
            <Icon name="sun" size={13} /> 24° Sunny
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(16px)', borderRadius: 15, padding: '5px 11px', fontSize: 11.5, fontWeight: 600 }}>
            <Icon name="bell" size={13} /> {Math.max(1, s.notifications.length + (sc.notifs?.length || 0))} notifications
          </span>
        </div>
        {/* notifikasi utama: ikon app platform + pengirim + isi pesan terakhir */}
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 8, padding: '22px 12px 0', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(58,58,68,.46)', backdropFilter: 'blur(22px) saturate(150%)', borderRadius: 22, padding: '11px 12px' }}>
            <BrandLogo id={app} size={38} radius={10} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', opacity: .6 }}>{THEMES[app]?.name || 'Messages'}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, opacity: .6 }}>now</span>
              </div>
              <b style={{ display: 'block', fontSize: 14.5, fontWeight: 700, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sender}</b>
              <div style={{ fontSize: 13.5, opacity: .95, lineHeight: 1.32, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{body}</div>
            </div>
          </div>
          {stack.map((n) => {
            const pid = (n.platform || 'instagram') as PlatformId;
            return (
            <div key={n.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(58,58,68,.36)', backdropFilter: 'blur(18px) saturate(140%)', borderRadius: 20, padding: '10px 12px' }}>
              <BrandLogo id={pid} size={34} radius={9} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', opacity: .6 }}>{THEMES[pid]?.name || pid}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 10.5, opacity: .62 }}>{n.time}</span>
                </div>
                <b style={{ display: 'block', fontSize: 13, fontWeight: 700, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.name}</b>
                <span style={{ fontSize: 12.5, opacity: .92, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.text}</span>
              </div>
            </div>
            );
          })}
        </div>
        {/* senter & kamera + home indicator (iOS 18+) */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', marginTop: 14 }}>
          <span style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(12px)', display: 'grid', placeItems: 'center' }}>
            <Icon name="flashlight" size={22} />
          </span>
          <span style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(12px)', display: 'grid', placeItems: 'center' }}>
            <Icon name="camera" size={23} />
          </span>
        </div>
        <div style={{ flex: 'none', display: 'flex', justifyContent: 'center', paddingBottom: 7, marginTop: 10 }}>
          <span style={{ width: 134, height: 5, borderRadius: 3, background: 'rgba(255,255,255,.9)' }} />
        </div>
      </div>
    </div>
  );
}

export function ScreensScreen({ s }: { s: Scene }) {
  if (s.screens.kind === 'lock') return <IOSLockScreen s={s} />;
  const c = ctxOf(s);
  const sc = s.screens;
  const bg = sc.wallpaper ? `url("${sc.wallpaper}") center / cover no-repeat` : 'linear-gradient(168deg,#1d2a5a 0%,#3d2a63 42%,#7a3f63 72%,#c66a7a 100%)';
  /* iOS: 4 kolom; ikon 60px, jarak baris 24px, label 11.5px (SF) */
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, background: bg }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.25),transparent 15%,transparent 72%,rgba(0,0,0,.28))' }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%', paddingTop: 6 }}>
        {/* status bar iOS home screen — menyatu di atas layar, bukan panel terpisah */}
        <PhoneStatusBar c={{ ...c, s: { ...s, status: { ...s.status, clock: sc.clock } } }} iconColor="#fff" />
        {/* notifikasi iOS di home screen — menimpa (overlay) widget/apk, grid tidak bergeser */}
        {(sc.notifs || []).length > 0 && (
          <div style={{ position: 'absolute', top: 44, left: 0, right: 0, zIndex: 3, display: 'flex', flexDirection: 'column', gap: 6, padding: '0 12px', pointerEvents: 'none' }}>
            {(sc.notifs || []).slice(0, 2).map((n) => {
              const pid = (n.platform || 'instagram') as PlatformId;
              return (
                <div key={n.id} style={{ display: 'flex', gap: 9, alignItems: 'center', background: 'rgba(40,40,48,.72)', backdropFilter: 'blur(24px) saturate(160%)', borderRadius: 18, padding: '8px 10px', boxShadow: '0 6px 20px rgba(0,0,0,.28)' }}>
                  <BrandLogo id={pid} size={30} radius={8} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', opacity: .65 }}>{THEMES[pid]?.name || pid}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 10, opacity: .65 }}>{n.time}</span>
                    </div>
                    <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.name}</span>
                    <span style={{ display: 'block', fontSize: 11.5, opacity: .9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* widget iOS di atas grid (small = 2 kolom, medium = 4 kolom) */}
        {(sc.widgets || []).length > 0 && (
          <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, padding: '10px 18px 4px' }}>
            {(sc.widgets || []).map((w, i) => {
              const meta = IOS_WIDGETS[w];
              if (!meta) return null;
              return (
                <div key={`${w}-${i}`} style={{ gridColumn: `span ${meta.span}`, minWidth: 0 }}>
                  <IOSWidget kind={w} s={s} />
                </div>
              );
            })}
          </div>
        )}
        {/* grid ikon iOS */}
        <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignContent: 'start', rowGap: 14, columnGap: 10, padding: '16px 20px 0', overflow: 'hidden' }}>
          {sc.apps.map((a) => {
            const badge = a === 'Mail' ? 3 : a === 'Photos' ? 2 : a === 'Messages' ? 5 : 0;
            return (
              <div key={a} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, position: 'relative' }}>
                <span style={{ position: 'relative', display: 'inline-flex' }}>
                  <IOSAppIcon name={a} size={58} />
                  {badge > 0 && (
                    <span style={{ position: 'absolute', top: -5, right: -7, minWidth: 19, height: 19, borderRadius: 10, background: '#ff3b30', color: '#fff', fontSize: 12, fontWeight: 600, display: 'grid', placeItems: 'center', padding: '0 5px', boxShadow: '0 0 0 1.5px rgba(0,0,0,.0)' }}>{badge}</span>
                  )}
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 400, letterSpacing: '.005em', textShadow: '0 1px 3px rgba(0,0,0,.5)', maxWidth: 68, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center' }}>{a}</span>
              </div>
            );
          })}
        </div>
        {/* titik halaman */}
        <div style={{ flex: 'none', display: 'flex', justifyContent: 'center', gap: 6, padding: '2px 0 8px' }}>
          <span style={{ width: 6.5, height: 6.5, borderRadius: '50%', background: '#fff' }} />
          <span style={{ width: 6.5, height: 6.5, borderRadius: '50%', background: 'rgba(255,255,255,.38)' }} />
        </div>
        {/* dock kaca iOS: 4 ikon tanpa label */}
        <div style={{ flex: 'none', margin: '0 12px 24px', padding: '10px 12px', borderRadius: 34, background: 'rgba(255,255,255,.22)', backdropFilter: 'blur(24px) saturate(170%)', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          {IOS_DOCK_APPS.map((a) => (
            <span key={a} style={{ position: 'relative', display: 'inline-flex' }}>
              <IOSAppIcon name={a} size={58} />
              {a === 'Messages' && <span style={{ position: 'absolute', top: -5, right: -7, minWidth: 19, height: 19, borderRadius: 10, background: '#ff3b30', color: '#fff', fontSize: 12, fontWeight: 600, display: 'grid', placeItems: 'center', padding: '0 5px' }}>5</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScreenContent({ s, selectedMsg, onSelectMsg }: { s: Scene; selectedMsg?: string | null; onSelectMsg?: (id: string) => void }) {
  /* layar khusus BeReal, Saldo (bank/e-wallet), Berita */
  if (s.platform === 'bereal') {
    return s.format === 'capture' ? <BeRealCaptureScreen s={s} /> : <BeRealPostScreen s={s} />;
  }
  if (s.platform === 'saldo') return <SaldoScreen s={s} />;
  if (s.platform === 'berita') {
    if (s.format === 'tv') return <NewsTvScreen s={s} />;
    if (s.format === 'koran') return <NewsPaperScreen s={s} />;
    return <NewsBreakingScreen s={s} />;
  }
  /* layar khusus X (DM, balasan, thread, notifikasi, block) */
  if (s.platform === 'x') {
    switch (s.format) {
      case 'chat': return <XChatScreen s={s} />;
      case 'comments': return <XRepliesScreen s={s} />;
      case 'replyChain': return <XThreadScreen s={s} />;
      case 'activity': return <XActivityScreen s={s} />;
      case 'block': return <XBlockScreen s={s} />;
      default: break;
    }
  }
  /* layar khusus Telegram & Snapchat */
  if (s.platform === 'telegram' || s.platform === 'snapchat') {
    if (s.format === 'chat') return s.platform === 'telegram' ? <TelegramChatScreen s={s} /> : <SnapChatScreen s={s} />;
    if (s.format === 'inbox' && s.platform === 'telegram') return <TelegramChatsScreen s={s} />;
    if (s.format === 'channel') return <TelegramChannelScreen s={s} />;
    if (s.format === 'story' && s.platform === 'snapchat') return <SnapStoryScreen s={s} />;
    if (s.format === 'profile') return s.platform === 'telegram' ? <TelegramProfileScreen s={s} /> : <SnapProfileScreen s={s} />;
  }
  switch (s.format) {
    case 'chat': return <ChatScreen s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />;
    case 'group': return <ChatScreen s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} group />;
    case 'calls': return s.platform === 'discord' ? <DiscordVCScreen s={s} /> : <IncomingCallScreen s={s} />;
    case 'videoCall': return <VideoCallScreen s={s} />;
    case 'contacts': return <ContactsScreen s={s} />;
    case 'post': return <PostScreen s={s} />;
    case 'comments': return <CommentsScreen s={s} />;
    case 'replyChain': return <ReplyChainScreen s={s} />;
    case 'story': return <StoryScreen s={s} />;
    case 'inbox': return s.platform === 'whatsapp' ? <WhatsAppChats s={s} /> : s.platform === 'imessage' ? <ImessageInbox s={s} /> : <GenericInbox s={s} />;
    case 'activity': return <ActivityScreen s={s} />;
    case 'live': return <LiveScreen s={s} />;
    case 'feed': return <FeedScreen s={s} />;
    case 'profile': return <AppProfileScreen s={s} />;
    case 'playlist': return <SpotifyPlaylistScreen s={s} />;
    case 'blend': return <SpotifyBlendScreen s={s} />;
    case 'screens': return <ScreensScreen s={s} />;
    case 'block': return <NoticeScreen s={s} kind="block" />;
    case 'suspension': return <NoticeScreen s={s} kind="suspension" />;
    case 'email': return <EmailScreen s={s} />;
    case 'aiChat': return <ChatScreen s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />;
    default: return <ChatScreen s={s} />;
  }
}

/* ------------------------------------------------------------------ */
/* Device frame                                                        */
/* ------------------------------------------------------------------ */

export function Device({ s, zoom, selectedMsg, onSelectMsg, children, bare }: {
  s: Scene; zoom: number; selectedMsg?: string | null; onSelectMsg?: (id: string) => void; children?: ReactNode; bare?: boolean;
}) {
  const size = deviceSize(s.device.model);
  const kind = s.device.kind;
  if (bare) {
    /* Mode APK: hanya layar — tanpa bingkai HP, bezel, island, atau tombol samping. */
    const w = size.w * zoom;
    const h = size.h * zoom;
    return (
      <div className="dev dev-bare" style={{ width: w, height: h }}>
        <div
          className="dev-screen"
          style={{
            width: 375, height: Math.round(size.h * (375 / size.w)), borderRadius: 0,
            transform: `scale(${zoom * size.w / 375})`, transformOrigin: 'top left', position: 'absolute', left: 0, top: 0,
          }}
        >
          {children ?? <ScreenContent s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />}
        </div>
      </div>
    );
  }
  const bezel = kind === 'iphone' ? 12 : 9;
  const frameW = (size.w + bezel * 2) * zoom;
  const frameH = (size.h + bezel * 2) * zoom;
  const dark = s.display.dark || THEMES[s.platform].dark;
  const homeColor = dark ? 'rgba(255,255,255,.92)' : 'rgba(20,20,24,.78)';
  return (
    <div className="dev" style={{ width: frameW, height: frameH }}>
      <div
        className={`dev-shell ${kind}`}
        style={{ width: frameW, height: frameH, borderRadius: (size.radius + bezel) * zoom, padding: bezel * zoom }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: size.radius * zoom, overflow: 'hidden' }}>
          <div
            className="dev-screen"
            style={{
              width: 375, height: Math.round(size.h * (375 / size.w)), borderRadius: size.radius,
              transform: `scale(${zoom * size.w / 375})`, transformOrigin: 'top left', position: 'absolute', left: 0, top: 0,
            }}
          >
            {children ?? <ScreenContent s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />}
          </div>
        </div>
        {size.island && <div className="dev-island iphone" style={{ top: 11 * zoom, width: 108 * zoom, height: 31 * zoom, borderRadius: 20 * zoom }} />}
        {size.hole && <div className="dev-island hole" style={{ top: 12 * zoom, width: 11 * zoom, height: 11 * zoom }} />}
        {kind === 'iphone' ? (
          <div className="dev-home" style={{ background: homeColor, height: 5 * zoom, bottom: 7 * zoom, borderRadius: 3 * zoom }} />
        ) : (
          <div className="dev-nav-android" style={{ color: homeColor, bottom: 5 * zoom, gap: 48 * zoom, transform: `translateX(-50%) scale(${zoom})`, transformOrigin: 'bottom center' }}>
            <i className="tr" /><i className="ci" /><i className="sq" />
          </div>
        )}
      </div>
      <div className="dev-btns" style={{ left: -3 * zoom, top: 96 * zoom, gap: 14 * zoom }}>
        <i style={{ width: 4 * zoom, height: 28 * zoom }} /><i style={{ width: 4 * zoom, height: 52 * zoom }} /><i style={{ width: 4 * zoom, height: 52 * zoom }} />
      </div>
      <div className="dev-btn-r" style={{ right: -3 * zoom, top: 140 * zoom, width: 4 * zoom, height: 76 * zoom }} />
    </div>
  );
}
