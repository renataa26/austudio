import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { THEMES, deviceSize } from './data';
import type { Cmt, Msg, Scene, Theme } from './data';
import { Icon, SignalBars, WifiGlyph, BatteryGlyph } from './icons';
import { AppProfileScreen } from './Profiles';
import { WhatsAppChats, CallsScreen, VideoCallScreen, ContactsScreen, ImessageInbox, GenericInbox } from './Inboxes';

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

export function Avatar({ src, name, size = 34, bg = '#b9c0cc' }: { src?: string; name: string; size?: number; bg?: string }) {
  if (src) return <img src={src} alt="" className="ch-ava" style={{ width: size, height: size }} />;
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return <span className="ch-ava" style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.38) }}>{initials}</span>;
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
  return (
    <div className={`sb ${android ? 'android' : ''}`} style={{ color: iconColor }}>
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
            {m.kind === 'location' && <Icon name="external" size={13} />} {m.text}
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
  const dark = c.dark;
  if (t.headerStyle === 'discord') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 22 }}>
        <div className="inp" style={{ borderRadius: 8, background: dark ? '#383a40' : '#ececef', border: 0 }}>
          <span>Message #studio</span>
        </div>
      </div>
    );
  }
  if (t.id === 'whatsapp') {
    const wiBg = dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.055)';
    const tx = dark ? '#e9edef' : '#111b21';
    return (
      <div className="ch-comp" style={{ background: wallpaper ? 'transparent' : dark ? '#1f2c33' : '#f0f2f2', paddingBottom: 26, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#25d366', color: '#fff' }}>
          <Icon name="plus" size={24} strokeWidth={2.4} />
        </span>
        <div className="inp" style={{ background: dark ? '#2a3942' : '#fff', color: tx, border: 'none', boxShadow: dark ? 'none' : '0 1px 2px rgba(11,20,26,.12)', height: 38, borderRadius: 19 }}>
          <span style={{ opacity: 1, flex: 1 }}>Message</span>
          <Icon name="camera" size={19} style={{ color: dark ? '#8696a0' : '#667781' }} />
          <Icon name="sticker" size={19} style={{ color: dark ? '#8696a0' : '#667781', marginLeft: 9 }} />
        </div>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#25d366', color: '#fff' }}>
          <Icon name="send" size={19} strokeWidth={1.9} />
        </span>
        <span style={{ display: 'none', background: wiBg }} />
      </div>
    );
  }
  if (t.id === 'imessage') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26 }}>
        <span className="round" style={{ background: dark ? '#26252a' : '#e9e9eb', color: dark ? '#98989f' : '#1c1c1e' }}><Icon name="plus" size={19} /></span>
        <div className="inp" style={{ borderRadius: 19, color: dark ? '#8e8e93' : '#8e8e93', border: 'none', background: dark ? '#26252a' : '#fff', boxShadow: dark ? 'none' : '0 1px 1px rgba(0,0,0,.1)' }}>
          <span style={{ flex: 1 }}>iMessage</span>
          <Icon name="mic" size={16} />
        </div>
      </div>
    );
  }
  if (t.id === 'instagram') {
    const tx = dark ? '#f5f5f5' : '#262626';
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, borderTop: `1px solid ${c.border}`, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#262626' : '#efefef', color: tx }}>
          <Icon name="plus" size={21} strokeWidth={2.2} />
        </span>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: dark ? '#262626' : '#efefef', color: tx }}>
          <Icon name="camera" size={20} />
        </span>
        <div className="inp" style={{ color: dark ? '#8e8e93' : '#8e8e93', border: `1px solid ${c.border}`, borderRadius: 19, height: 38 }}>
          <span style={{ flex: 1 }}>Message…</span>
          <Icon name="image" size={18} />
          <Icon name="sticker" size={18} style={{ marginLeft: 8 }} />
          <Icon name="heart" size={18} style={{ marginLeft: 8 }} />
        </div>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', flex: 'none', background: '#0095f6', color: '#fff' }}>
          <Icon name="send" size={19} strokeWidth={1.9} />
        </span>
      </div>
    );
  }
  if (t.id === 'tiktok' || t.id === 'messenger' || t.id === 'discord' || t.id === 'x' || t.id === 'telegram' || t.id === 'facebook' || t.id === 'snapchat' || t.id === 'threads' || t.id === 'linkedin') {
    return (
      <div className="ch-comp" style={{ paddingBottom: 26, borderTop: `1px solid ${c.border}`, background: wallpaper ? 'transparent' : c.chatBg, position: 'relative', zIndex: 1 }}>
        <span className="round" style={{ background: c.accent, color: '#fff' }}>
          <Icon name="plus" size={20} />
        </span>
        <div className="inp" style={{ color: c.headerText, opacity: 1, borderColor: c.border, borderRadius: 19 }}>
          <span style={{ flex: 1 }}>Message…</span>
          <Icon name="image" size={18} />
          <Icon name="camera" size={18} style={{ marginLeft: 8 }} />
        </div>
        <span className="round" style={{ background: c.accent, color: '#fff' }}>
          <Icon name="send" size={16} />
        </span>
      </div>
    );
  }
  return (
    <div className="ch-comp" style={{ paddingBottom: 26 }}>
      <span className="round" style={{ background: dark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.14)', color: c.headerText }}><Icon name="plus" size={19} /></span>
      <div className="inp" style={{ color: c.headerText, opacity: 1, borderColor: c.border }}>
        <span style={{ flex: 1 }}>Message…</span>
        <Icon name="image" size={17} />
      </div>
      <span className="round" style={{ background: c.accent, color: '#fff' }}><Icon name="send" size={16} /></span>
    </div>
  );
}

export function ChatScreen({ s, selectedMsg, onSelectMsg, group }: { s: Scene; selectedMsg?: string | null; onSelectMsg?: (id: string) => void; group?: boolean }) {
  const c = ctxOf(s);
  const { t } = c;
  const bgStyle: CSSProperties = { background: c.chatBg };
  const showWall = s.display.wallpaper;
  const headerStyle = t.headerStyle;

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
            <Avatar src={s.contact.avatar} name={s.contact.name} size={52} bg={c.t.brand} />
            <div className="nm" style={{ fontSize: 12.5 }}>
              {s.contact.name}
              {s.contact.verified && <Verified color={c.accent} size={12} />}
            </div>
            <div className="sub" style={{ fontSize: 10 }}>{s.contact.sub || s.contact.handle}</div>
          </div>
        ) : t.id === 'instagram' ? (
          <div className="ch-head">
            <Icon name="back" size={24} style={{ color: c.headerText, marginLeft: -4 }} />
            <Avatar src={s.contact.avatar} name={s.contact.name} size={34} bg={c.t.brand} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="nm" style={{ fontSize: 14.5 }}>
                {s.contact.handle || s.contact.name}
                {s.contact.verified && <Verified color={c.accent} size={13} />}
              </div>
              <div className="sub" style={{ fontSize: 11 }}>{s.contact.sub || 'Active now'}</div>
            </div>
            <Icon name="phone" size={21} style={{ color: c.headerText }} />
            <Icon name="video" size={23} style={{ color: c.headerText, marginLeft: 14 }} />
          </div>
        ) : (
          <div className="ch-head" style={headerStyle === 'discord' ? { borderBottom: '1px solid rgba(255,255,255,.08)', paddingBottom: 11 } : undefined}>
            <Icon name="back" size={22} style={{ color: headerStyle === 'ios' ? c.accent : c.headerText, marginLeft: -4 }} />
            {headerStyle !== 'discord' && <Avatar src={s.contact.avatar} name={s.contact.name} size={34} bg={c.t.brand} />}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="nm">
                {headerStyle === 'discord' ? <span style={{ opacity: .5 }}>#&nbsp;</span> : null}
                {s.contact.name}
                {s.contact.verified && <Verified color={c.accent} size={13} />}
              </div>
              <div className="sub">{group ? `${s.contacts.length} participants` : s.contact.sub || s.contact.handle}</div>
            </div>
            {headerStyle === 'discord' ? (
              <><Icon name="bell" size={19} style={{ opacity: .7 }} /><Icon name="search" size={19} style={{ opacity: .7 }} /></>
            ) : t.id === 'snapchat' ? (
              <><Icon name="phone" size={20} style={{ color: c.headerText }} /><Icon name="video" size={21} style={{ color: c.headerText }} /></>
            ) : t.id === 'x' ? (
              <><Icon name="phone" size={19} /><Icon name="more" size={20} /></>
            ) : (
              <>
                <Icon name="video" size={22} style={{ color: t.id === 'whatsapp' ? '#007aff' : c.accent }} />
                <Icon name="phone" size={20} style={{ color: t.id === 'whatsapp' ? '#007aff' : c.accent }} />
                <Icon name="more" size={21} style={{ color: t.id === 'whatsapp' ? '#007aff' : c.accent }} />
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
  const c = ctxOf(s), { t, dark } = c;
  const p = s.post;
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const ratio = p.ratio === 'portrait' ? '4/5' : p.ratio === 'landscape' ? '16/9' : '1/1';
  const bg = c.chatBg;
  return (
    <div className="screen" style={{ background: bg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      {t.id === 'youtube' ? (
        <>
          <div className="po-media" style={{ aspectRatio: '16/9', background: '#000', marginTop: 0 }}>
            {p.image ? <img src={p.image} alt="" /> : <Icon name="play" size={46} style={{ color: 'rgba(255,255,255,.85)' }} />}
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
          <div className="ch-head" style={{ border: 0, paddingTop: 2 }}>
            <Icon name="back" size={21} />
            <div className="nm" style={{ fontSize: 16 }}>Post</div>
          </div>
          <div style={{ padding: '6px 16px 0' }}>
            <div className="fk-row" style={{ alignItems: 'flex-start' }}>
              <Avatar src={s.contact.avatar || s.me.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <b style={{ fontSize: 14.5 }}>{s.contact.name}</b>
                  {s.contact.verified && <Verified size={14} />}
                  <span style={{ fontSize: 13, opacity: .55 }}>{s.contact.handle || '@handle'}</span>
                </div>
                <div style={{ fontSize: 15.5, lineHeight: 1.42, marginTop: 8, whiteSpace: 'pre-wrap' }}>{p.text}</div>
                {p.image && <img src={p.image} alt="" style={{ width: '100%', borderRadius: 14, marginTop: 12, display: 'block', border: `1px solid ${c.border}` }} />}
                <div style={{ fontSize: 12, opacity: .55, marginTop: 12 }}>{p.time} · {p.views.toLocaleString()} Views</div>
                <div className="fk-row" style={{ padding: '11px 2px', borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, marginTop: 8, justifyContent: 'space-around', fontSize: 12 }}>
                  <span className="fk-row" style={{ gap: 6 }}><Icon name="comment" size={18} /> {p.comments}</span>
                  <span className="fk-row" style={{ gap: 6 }}><Icon name="repost" size={18} /> {p.shares}</span>
                  <span className="fk-row" style={{ gap: 6, color: liked ? '#f91880' : undefined }} onClick={() => setLiked(!liked)}><Icon name="heart" size={18} /> {p.likes.toLocaleString()}</span>
                  <span className="fk-row" style={{ gap: 6 }}><Icon name="share" size={18} /></span>
                </div>
                <div style={{ paddingTop: 14 }}>
                  <div style={{ fontSize: 12, opacity: .6, marginBottom: 8 }}>Replies</div>
                  {s.comments.slice(0, 3).map((cm) => (
                    <div key={cm.id} style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12.5 }}><b>{cm.name}</b> <span style={{ opacity: .55 }}>@{(cm.name || '').toLowerCase().replace(/\s+/g, '')} · {cm.time}</span></div>
                      <div style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 2 }}>{cm.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : t.id === 'facebook' || t.id === 'linkedin' || t.id === 'threads' ? (
        <>
          <div className="topbar"><div className="ttl" style={{ fontSize: 20 }}>{t.id === 'linkedin' ? 'Posts' : t.id === 'threads' ? 'Thread' : 'Post'}</div><Icon name="more" size={20} /></div>
          <div className="po-head">
            <Avatar src={s.contact.avatar} name={s.contact.name} size={40} bg={c.t.brand} />
            <div style={{ flex: 1 }}>
              <div className="nm">{s.contact.name} {s.contact.verified && <Verified size={13} />}</div>
              <div className="sub">{s.contact.handle} · {p.time}</div>
            </div>
            <Icon name="more" size={19} />
          </div>
          <div style={{ padding: '0 16px 12px', fontSize: 14, lineHeight: 1.48, whiteSpace: 'pre-wrap' }}>{p.text}</div>
          {p.image ? (
            <div className="po-media" style={{ aspectRatio: ratio }}><img src={p.image} alt="" /></div>
          ) : (
            <div className="po-media" style={{ aspectRatio: ratio, background: 'linear-gradient(140deg,#e9ecf3,#d6dbe7)', color: '#8b93a3' }}><Icon name="image" size={40} /></div>
          )}
          <div className="po-actions" style={{ padding: '10px 16px 4px', justifyContent: 'space-between', fontSize: 12.5 }}>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="heart" size={18} /> {p.likes.toLocaleString()}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="comment" size={18} /> {p.comments}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="repost" size={18} /> {p.shares}</span>
            <span className="fk-row" style={{ gap: 6 }}><Icon name="share" size={18} /></span>
          </div>
        </>
      ) : (
        <>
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
          <div className="po-media" style={{ aspectRatio: ratio }}>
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
      {t.id !== 'youtube' && t.id !== 'x' && (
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
  const c = ctxOf(s);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const renderCmt = (cm: Cmt, reply = false) => (
    <div key={cm.id} className={reply ? 'cm-reply' : 'cm-item'}>
      <Avatar src={cm.avatar} name={cm.name} size={reply ? 28 : 34} bg={c.t.brand} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nm">
          {cm.creator && (
            <span style={{ fontSize: 10, fontWeight: 700, color: c.accent, border: `1px solid ${c.accent}`, borderRadius: 4, padding: '0 4px', lineHeight: '15px' }}>Creator</span>
          )}
          {cm.name}
          {cm.verified && <Verified size={12} />}
          <span style={{ opacity: .7 }}>· {cm.time}</span>
        </div>
        <div className="tx">{cm.text}</div>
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
        <div className="t">{c.s.comments.length * 47 + 128} comments</div>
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
        <div className="inp" style={{ background: c.dark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.14)', color: c.headerText }}>Add a comment…</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Story                                                               */
/* ------------------------------------------------------------------ */

function WhatsAppStatus({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const st = s.story;
  const owner = s.contact;
  return (
    <div className="screen" style={{ color: '#fff', background: '#0b141a' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        {st.photo ? <img src={st.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#0f1c24 0%,#31404a 55%,#5d6a5f 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.18)' }}>
            <Icon name="image" size={54} />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.5),transparent 24%,transparent 66%,rgba(0,0,0,.55))' }} />
      </div>
      <div className="st-wrap">
        <div style={{ paddingTop: 8 }}>
          <div className="st-bars">
            {Array.from({ length: 3 }).map((_, i) => (
              <i key={i}><b style={{ width: i < st.progress ? '100%' : i === st.progress ? '60%' : '0%' }} /></i>
            ))}
          </div>
          {/* header Status WhatsApp: avatar, nama, waktu, pause & close */}
          <div className="st-top" style={{ paddingTop: 10, gap: 10 }}>
            <Avatar src={owner.avatar} name={owner.name} size={34} bg="#25d366" />
            <div style={{ flex: 1 }}>
              <div className="nm" style={{ fontSize: 14 }}>{owner.name || owner.handle}</div>
              <div className="tm" style={{ fontSize: 11 }}>{st.time || 'Just now'}</div>
            </div>
            <Icon name="more" size={20} style={{ opacity: .9 }} />
            <Icon name="close" size={20} style={{ opacity: .9 }} />
          </div>
        </div>
        {st.music && (
          <div className="st-music" style={{ background: 'rgba(0,0,0,.4)' }}>
            <Icon name="music" size={13} />
            <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{st.music}</span>
          </div>
        )}
        <div className="st-cap" style={{ paddingBottom: 74, fontSize: 17, fontWeight: 500, textAlign: 'center' }}>{st.caption}</div>
        {/* footer Status: kolom balasan + ikon kamera & share */}
        <div className="st-reply" style={{ gap: 12 }}>
          <div className="inp" style={{ flex: 1, border: '1px solid rgba(255,255,255,.35)', background: 'rgba(0,0,0,.22)' }}>
            <span style={{ flex: 1, opacity: .85 }}>Reply</span>
          </div>
          <span style={{ width: 38, height: 38, borderRadius: '50%', background: c.accent, display: 'grid', placeItems: 'center', color: '#fff' }}>
            <Icon name="send" size={18} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function StoryScreen({ s }: { s: Scene }) {
  if (s.platform === 'whatsapp') return <WhatsAppStatus s={s} />;
  const st = s.story;
  const bars = 4;
  return (
    <div className="screen" style={{ color: '#fff' }}>
      <div className="st-bg">
        {st.photo ? <img src={st.photo} alt="" /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#20283a 0%,#4b3552 52%,#c0846a 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.22)' }}>
            <Icon name="image" size={54} />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.35),transparent 27%,transparent 62%,rgba(0,0,0,.45))' }} />
      </div>
      <div className="st-wrap">
        <div style={{ paddingTop: 8 }}>
          <div className="st-bars">
            {Array.from({ length: bars }).map((_, i) => (
              <i key={i}><b style={{ width: i < st.progress ? '100%' : i === st.progress ? '55%' : '0%' }} /></i>
            ))}
          </div>
          <div className="st-top" style={{ paddingTop: 10 }}>
            <Avatar src={s.contact.avatar} name={s.contact.name} size={32} bg="#e1306c" />
            <div style={{ flex: 1 }}>
              <div className="nm">{s.contact.handle || s.contact.name} {st.progress > 0 && <span className="tm" style={{ fontWeight: 400 }}>· {st.time}</span>}</div>
            </div>
            <Icon name="more" size={20} />
            <Icon name="close" size={20} />
          </div>
        </div>
        {st.music && <div className="st-music"><Icon name="music" size={13} /><span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{st.music}</span></div>}
        <div className="st-cap">{st.caption}</div>
        <div className="st-reply">
          <div className="inp" style={{ flex: 1 }}>Send message</div>
          <Icon name="heart" size={24} />
          <Icon name="share" size={22} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inbox                                                               */
/* ------------------------------------------------------------------ */

export function InboxScreen({ s }: { s: Scene }) {
  const c = ctxOf(s), t = c.t;
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar">
        <div className="ttl">{t.id === 'whatsapp' ? 'Chats' : t.id === 'imessage' ? 'Messages' : t.id === 'x' ? 'Messages' : t.id === 'linkedin' ? 'Messaging' : 'Inbox'}</div>
        <div className="fk-row" style={{ gap: 12 }}><Icon name="search" size={20} /><Icon name="edit" size={20} /></div>
      </div>
      <div className="scroll">
        {s.inbox.map((it) => (
          <div key={it.id} className="li-row" style={{ borderBottom: `1px solid ${c.border}`, padding: '10px 14px' }}>
            <div style={{ position: 'relative' }}>
              <Avatar src={it.avatar} name={it.name} size={48} bg={c.t.brand} />
              {it.online && <span style={{ position: 'absolute', right: 0, bottom: 1, width: 12, height: 12, borderRadius: '50%', background: '#34c759', border: `2px solid ${c.chatBg}` }} />}
            </div>
            <div className="grow">
              <div className="nm">{it.name}{it.verified && <Verified size={12} />}</div>
              <div className="pv">{it.preview}</div>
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

export function ActivityScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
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
              <div style={{ fontSize: 13, lineHeight: 1.38 }}><b>{n.name}</b> {n.text || label[n.type]}</div>
              <div className="pv" style={{ marginTop: 2 }}>{n.time} ago</div>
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
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar">
        <div className="ttl" style={{ fontFamily: 'var(--font)' }}>{c.t.name}</div>
        <div className="fk-row" style={{ gap: 12 }}><Icon name="plus" size={21} /><Icon name="heart" size={21} /><Icon name="send" size={20} /></div>
      </div>
      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {s.feed.map((it) => (
          <div key={it.id} style={{ paddingBottom: 10, borderBottom: `8px solid ${c.dark ? 'rgba(255,255,255,.05)' : 'rgba(120,120,128,.08)'}` }}>
            <div className="po-head" style={{ padding: '6px 14px 8px' }}>
              <Avatar src={it.avatar} name={it.name} size={34} bg={c.t.brand} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="nm">{it.handle} {it.verified && <Verified size={12} />}</div>
                <div className="sub">{it.location || it.time}</div>
              </div>
              <Icon name="more" size={19} />
            </div>
            <div style={{ width: '100%', aspectRatio: '4/3', background: it.image ? undefined : 'linear-gradient(140deg,#dde3ef,#bfc8da)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
              {it.image ? <img src={it.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="image" size={34} style={{ opacity: .3 }} />}
            </div>
            <div className="po-actions" style={{ padding: '9px 14px 2px' }}>
              <span onClick={() => setLikes((l) => ({ ...l, [it.id]: !l[it.id] }))} style={{ color: likes[it.id] ? '#ff3040' : undefined }}>
                <Icon name="heart" size={22} strokeWidth={likes[it.id] ? 0 : 1.7} style={likes[it.id] ? { fill: '#ff3040' } : undefined} />
              </span>
              <Icon name="comment" size={21} /><Icon name="send" size={21} />
              <span className="right"><Icon name="bookmark" size={21} /></span>
            </div>
            <div className="po-likes" style={{ fontSize: 12.5 }}>{(it.likes + (likes[it.id] ? 1 : 0)).toLocaleString()} likes</div>
            <div className="po-cap" style={{ fontSize: 12.5 }}><b>{it.handle}</b>{it.text}</div>
            <div className="po-cap" style={{ fontSize: 12, opacity: .5 }}>View all {it.comments} comments</div>
          </div>
        ))}
      </div>
      <div className="tabbar" style={{ color: c.headerText, borderColor: c.border }}>
        {['home', 'search', 'plus', 'heart', 'user'].map((n, i) => (
          <span key={n} className={`tab ${i === 0 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
        ))}
      </div>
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

export function ScreensScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const sc = s.screens;
  const mode = sc.kind;
  return (
    <div className="screen" style={{ color: '#fff', background: '#0b0d12' }}>
      <div className={mode === 'lock' ? 'lk' : 'hs'} style={{ position: 'absolute' }}>
        <div className={mode === 'lock' ? 'lk-bg' : 'hs-bg'}>
          {sc.wallpaper ? <img src={sc.wallpaper} alt="" /> : null}
        </div>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <PhoneStatusBar c={{ ...c, s: { ...s, status: { ...s.status, clock: mode === 'lock' ? s.status.clock : sc.clock } } }} iconColor="#fff" />
        </div>
        {mode === 'lock' ? (
          <>
            <div className="lk-time">{sc.clock}</div>
            <div className="lk-date">{sc.date}</div>
            <div className="lk-list">
              {s.notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="lk-note">
                  <Avatar src={n.avatar} name={n.name} size={32} bg={c.t.brand} />
                  <div style={{ flex: 1 }}>
                    <b>{n.name}</b>
                    <span>{n.text}</span>
                  </div>
                  <span style={{ fontSize: 10.5, opacity: .7 }}>{n.time}</span>
                </div>
              ))}
            </div>
            <div className="lk-bot"><i><Icon name="edit" size={20} /></i><i><Icon name="camera" size={21} /></i></div>
          </>
        ) : (
          <>
            <div style={{ position: 'relative', marginTop: 46 }}>
              <div style={{ fontSize: 15, opacity: .9 }}>{sc.date}</div>
              <div style={{ fontSize: 58, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.05 }}>{sc.clock}</div>
            </div>
            <div className="hs-grid">
              {sc.apps.map((a, i) => (
                <div key={a} className="hs-app">
                  <i style={{ background: `linear-gradient(140deg, hsl(${(i * 47) % 360} 62% 56%), hsl(${(i * 47 + 35) % 360} 62% 40%))` }}><Icon name={['comment', 'camera', 'music', 'image', 'file', 'settings', 'grid', 'send'][i % 8]} size={25} style={{ color: '#fff' }} /></i>
                  <span>{a}</span>
                </div>
              ))}
            </div>
            <div className="hs-dock">
              {['phone', 'send', 'search', 'music'].map((n, i) => (
                <i key={n} style={{ background: `linear-gradient(140deg, hsl(${(i * 70 + 200) % 360} 60% 58%), hsl(${(i * 70 + 240) % 360} 60% 42%))` }}><Icon name={n} size={24} style={{ color: '#fff' }} /></i>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function ScreenContent({ s, selectedMsg, onSelectMsg }: { s: Scene; selectedMsg?: string | null; onSelectMsg?: (id: string) => void }) {
  switch (s.format) {
    case 'chat': return <ChatScreen s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} />;
    case 'group': return <ChatScreen s={s} selectedMsg={selectedMsg} onSelectMsg={onSelectMsg} group />;
    case 'calls': return <CallsScreen s={s} />;
    case 'videoCall': return <VideoCallScreen s={s} />;
    case 'contacts': return <ContactsScreen s={s} />;
    case 'post': return <PostScreen s={s} />;
    case 'comments': return <CommentsScreen s={s} />;
    case 'story': return <StoryScreen s={s} />;
    case 'inbox': return s.platform === 'whatsapp' ? <WhatsAppChats s={s} /> : s.platform === 'imessage' ? <ImessageInbox s={s} /> : <GenericInbox s={s} />;
    case 'activity': return <ActivityScreen s={s} />;
    case 'feed': return <FeedScreen s={s} />;
    case 'profile': return <AppProfileScreen s={s} />;
    case 'screens': return <ScreensScreen s={s} />;
    default: return <ChatScreen s={s} />;
  }
}

/* ------------------------------------------------------------------ */
/* Device frame                                                        */
/* ------------------------------------------------------------------ */

export function Device({ s, zoom, selectedMsg, onSelectMsg, children }: {
  s: Scene; zoom: number; selectedMsg?: string | null; onSelectMsg?: (id: string) => void; children?: ReactNode;
}) {
  const size = deviceSize(s.device.model);
  const kind = s.device.kind;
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
