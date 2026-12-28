import { useContext, useState } from 'react';
import type { Scene } from './data';
import { ctxOf, Avatar, Verified, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx, useGo } from './Inline';

/* ------------------------------------------------------------------ */
/* WhatsApp — daftar chat (Inbox)                                      */
/* ------------------------------------------------------------------ */

export function WhatsAppChats({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const dark = c.dark;
  const bg = dark ? '#111b21' : '#ffffff';
  const rowBg = dark ? '#111b21' : '#ffffff';
  const fg = dark ? '#e9edef' : '#111b21';
  const sub = dark ? '#8696a0' : '#667781';
  const sep = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)';
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const rows = filter === 'unread' ? s.inbox.filter((i) => i.unread) : s.inbox;
  const pinned = s.inbox.slice(0, 2);
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <div style={{ background: dark ? '#1f2c33' : '#ffffff' }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 16px 10px' }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-.02em', color: fg }}>WhatsApp</div>
          <div style={{ display: 'flex', gap: 18, color: fg }}>
            <Icon name="camera" size={22} />
            <Icon name="search" size={22} />
            <Icon name="more" size={22} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, padding: '0 16px 10px', overflow: 'hidden' }}>
          {(['all', 'unread', 'favourites'] as const).map((k) => (
            <span key={k} onClick={() => setFilter(k === 'all' ? 'all' : 'unread')} style={{
              fontSize: 12.5, fontWeight: 600, padding: '5px 12px', borderRadius: 99,
              background: k === 'favourites' ? (dark ? '#202c33' : '#f0f2f2') : (k === (filter === 'all' ? 'all' : 'unread') ? (dark ? '#103529' : '#d9fdd3') : (dark ? '#202c33' : '#f0f2f2')),
              color: k === 'favourites' ? sub : (k === (filter === 'all' ? 'all' : 'unread') ? (dark ? '#25d366' : '#008069') : sub),
            }}>{k === 'all' ? 'All' : k === 'unread' ? 'Unread' : 'Favourites'}</span>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', background: bg }}>
        {/* arsip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '9px 16px', borderBottom: `1px solid ${sep}` }}>
          <span style={{ width: 46, display: 'grid', placeItems: 'center', color: sub }}><Icon name="archive" size={22} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Archived</div>
            <div style={{ fontSize: 12.5, color: sub }}>{pinned.length} chats</div>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#25d366' }}>{pinned.length}</span>
        </div>
        {rows.map((it) => (
          <div key={it.id} onClick={() => go?.('chat')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', background: rowBg, cursor: 'pointer' }}>
            <div style={{ position: 'relative', flex: 'none' }}>
              <Avatar src={it.avatar} name={it.name} size={49} bg={dark ? '#2a3942' : '#dfe5e7'} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><InlineText value={it.name} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.name = v; })} /></span>
                <span style={{ fontSize: 12, color: it.unread ? '#25d366' : sub, fontWeight: it.unread ? 700 : 400, flex: 'none' }}><InlineText value={it.time} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.time = v; })} /></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
                <span style={{ fontSize: 13.5, color: sub, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: it.unread ? 600 : 400 }}><InlineText value={it.preview} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.preview = v; })} /></span>
                {it.muted && <Icon name="mute" size={15} style={{ color: sub }} />}
                {!!it.unread && <span style={{ minWidth: 20, height: 20, borderRadius: 99, background: '#25d366', color: '#fff', fontSize: 11.5, fontWeight: 700, display: 'grid', placeItems: 'center', padding: '0 5px' }}>{it.unread}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* tab bar WhatsApp iOS: Chats, Calls, Updates (Status), Communities, Settings */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '7px 0 22px', background: dark ? '#1f2c33' : '#ffffff', borderTop: `1px solid ${sep}`, color: '#007aff' }}>
        {[
          ['comment', 'Chats', true],
          ['phone', 'Calls', false],
          ['grid', 'Updates', false],
          ['users', 'Communities', false],
          ['settings', 'Settings', false],
        ].map(([ic, lb, on]) => (
          <span key={lb as string} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 10, color: on ? '#007aff' : sub }}>
            <Icon name={ic as string} size={22} />
            <span>{lb}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WhatsApp — Calls (VC)                                               */
/* ------------------------------------------------------------------ */

export function CallsScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const dark = c.dark;
  const bg = dark ? '#111b21' : '#ffffff';
  const fg = dark ? '#e9edef' : '#111b21';
  const sub = dark ? '#8696a0' : '#667781';
  const sep = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)';
  const missedColor = '#f15c6d';
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <div style={{ background: dark ? '#1f2c33' : '#ffffff' }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 16px 10px' }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-.02em' }}>Calls</div>
          <Icon name="phone" size={22} />
        </div>
        <div style={{ display: 'flex', gap: 8, padding: '0 16px 10px' }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, padding: '5px 12px', borderRadius: 99, background: dark ? '#103529' : '#d9fdd3', color: dark ? '#25d366' : '#008069' }}>All</span>
          <span style={{ fontSize: 12.5, fontWeight: 600, padding: '5px 12px', borderRadius: 99, background: dark ? '#202c33' : '#f0f2f2', color: sub }}>Missed</span>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.calls.map((cl) => (
          <div key={cl.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderBottom: `1px solid ${sep}` }}>
            <Avatar src={cl.avatar} name={cl.name} size={46} bg={dark ? '#2a3942' : '#dfe5e7'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, color: cl.dir === 'missed' ? missedColor : fg }}>
                <InlineText value={cl.name} onChange={(v) => onUpdate((d) => { const x = d.calls.find((k) => k.id === cl.id); if (x) x.name = v; })} />
                {cl.dir === 'outgoing' ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={missedColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={cl.dir === 'missed' ? missedColor : '#25d366'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M17 7L7 17M15 17H7V9" /></svg>
                )}
                {cl.video && (
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 6, background: dark ? '#103529' : '#d9fdd3', color: dark ? '#25d366' : '#008069' }}>VC</span>
                )}
              </div>
              <div style={{ fontSize: 13, color: sub, marginTop: 2 }}>
                {cl.dir === 'missed' ? 'Missed' : cl.dir === 'outgoing' ? 'Outgoing' : 'Incoming'} · <InlineText value={cl.time} onChange={(v) => onUpdate((d) => { const x = d.calls.find((k) => k.id === cl.id); if (x) x.time = v; })} /> · <InlineText value={cl.dur} onChange={(v) => onUpdate((d) => { const x = d.calls.find((k) => k.id === cl.id); if (x) x.dur = v; })} />
              </div>
            </div>
            <span style={{ color: cl.video ? '#25d366' : sub, display: 'grid', placeItems: 'center' }}>
              <Icon name={cl.video ? 'video' : 'phone'} size={21} />
            </span>
          </div>
        ))}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '7px 0 22px', background: dark ? '#1f2c33' : '#ffffff', borderTop: `1px solid ${sep}`, color: sub }}>
        {[
          ['comment', 'Chats', false],
          ['phone', 'Calls', true],
          ['grid', 'Updates', false],
          ['users', 'Communities', false],
          ['settings', 'Settings', false],
        ].map(([ic, lb, on]) => (
          <span key={lb as string} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 10, color: on ? '#007aff' : sub }}>
            <Icon name={ic as string} size={22} />
            <span>{lb}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layar panggilan video WhatsApp (VC) — 2 gambar                      */
/* ------------------------------------------------------------------ */

export function VideoCallScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const vc = s.videoCall;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const other = s.contact;
  const me = s.me;
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [front, setFront] = useState(true);
  return (
    <div className="screen" style={{ background: '#0b141a', color: '#fff' }}>
      {/* video utama: lawan bicara */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#1b2a33 0%,#33474f 55%,#0f171b 100%)' }}>
        {vc.otherPhoto ? <img src={vc.otherPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.25)' }}>
            <Avatar src={other.avatar} name={other.name} size={120} bg="#2a3942" />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.45) 0%,transparent 22%,transparent 70%,rgba(0,0,0,.55) 100%)' }} />
      </div>
      <PhoneStatusBar c={c} iconColor="#fff" />
      {/* nama + durasi */}
      <div style={{ position: 'relative', textAlign: 'center', marginTop: 4 }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}><InlineText value={other.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} /></div>
        <div style={{ fontSize: 13, opacity: .78, marginTop: 2 }}><InlineText value={vc.duration || '00:42'} onChange={(v) => onUpdate((d) => { d.videoCall.duration = v; })} /></div>
        {vc.encrypted && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 6, fontSize: 11, background: 'rgba(0,0,0,.38)', padding: '4px 10px', borderRadius: 99 }}>
            <Icon name="lock" size={11} /> End-to-end encrypted
          </div>
        )}
      </div>
      {/* PiP: video sendiri */}
      <div style={{
        position: 'absolute', right: 14, top: 128, width: 112, height: 168, borderRadius: 16, overflow: 'hidden',
        background: '#1c2a30', border: '1.5px solid rgba(255,255,255,.35)', boxShadow: '0 10px 30px rgba(0,0,0,.45)', zIndex: 5,
      }}>
        {vc.myPhoto && !camOff ? (
          <img src={vc.myPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: front ? 'scaleX(-1)' : undefined }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}>
            <Avatar src={me.avatar} name={me.name} size={54} bg="#2a3942" />
          </div>
        )}
        <span style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9.5, background: 'rgba(0,0,0,.55)', padding: '2px 6px', borderRadius: 6 }}>You</span>
      </div>
      {/* kontrol bawah */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: 26, zIndex: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginBottom: 18 }}>
          {[
            { ic: 'video', label: 'Video', on: !camOff, click: () => setCamOff((v) => !v) },
            { ic: 'mic', label: 'Mute', on: !muted, click: () => setMuted((v) => !v) },
            { ic: 'cameraFlip', label: 'Flip', on: true, click: () => setFront((v) => !v) },
            { ic: 'users', label: 'Add', on: false, click: () => {} },
          ].map((b) => (
            <span key={b.label} onClick={b.click} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 10.5 }}>
              <span style={{ width: 48, height: 48, borderRadius: '50%', background: b.on ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.12)', display: 'grid', placeItems: 'center', opacity: b.on ? 1 : .78 }}>
                <Icon name={b.ic} size={21} />
              </span>
              {b.label}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <span style={{ width: 60, height: 60, borderRadius: '50%', background: '#e0413f', display: 'grid', placeItems: 'center', boxShadow: '0 8px 22px rgba(0,0,0,.4)' }}>
            <Icon name="phoneOff" size={26} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WhatsApp — Contacts                                                 */
/* ------------------------------------------------------------------ */

export function ContactsScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const dark = c.dark;
  const bg = dark ? '#111b21' : '#ffffff';
  const fg = dark ? '#e9edef' : '#111b21';
  const sub = dark ? '#8696a0' : '#667781';
  const sep = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)';
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <div style={{ background: dark ? '#1f2c33' : '#ffffff' }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 16px 10px' }}>
          <Icon name="back" size={22} style={{ color: '#007aff' }} />
          <div style={{ fontSize: 19, fontWeight: 700, flex: 1 }}>Contacts</div>
          <Icon name="search" size={21} />
        </div>
        <div style={{ display: 'flex', gap: 12, padding: '0 16px 10px', fontSize: 13, fontWeight: 600, color: '#007aff', borderBottom: `1px solid ${sep}` }}>
          <span><Icon name="user" size={14} /> Invite a friend</span>
          <span><Icon name="plus" size={14} /> New contact</span>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <div style={{ padding: '10px 16px 6px', fontSize: 12.5, fontWeight: 700, color: sub }}>Frequently contacted</div>
        {s.contacts.map((ct) => (
          <div key={ct.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 16px', borderBottom: `1px solid ${sep}` }}>
            <Avatar src={ct.avatar} name={ct.name} size={44} bg={dark ? '#2a3942' : '#dfe5e7'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15.5, fontWeight: 600 }}><InlineText value={ct.name} onChange={(v) => onUpdate((d) => { const x = d.contacts.find((k) => k.id === ct.id); if (x) x.name = v; })} /></div>
              <div style={{ fontSize: 12.5, color: sub, marginTop: 1 }}><InlineText value={ct.about || ct.phone} onChange={(v) => onUpdate((d) => { const x = d.contacts.find((k) => k.id === ct.id); if (x) x.about = v; })} /></div>
            </div>
            <span style={{ color: '#25d366', fontSize: 12, fontWeight: 600 }}>Invite</span>
          </div>
        ))}
        <div style={{ padding: '12px 16px 4px', fontSize: 12.5, fontWeight: 700, color: sub }}>A</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 16px', borderBottom: `1px solid ${sep}` }}>
          <Avatar name="Amara Okafor" size={44} bg={dark ? '#2a3942' : '#dfe5e7'} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15.5, fontWeight: 600 }}>Amara Okafor</div>
            <div style={{ fontSize: 12.5, color: sub }}>+234 803 123 4567</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* iMessage — Messages list                                            */
/* ------------------------------------------------------------------ */

export function ImessageInbox({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const c = ctxOf(s);
  const dark = c.dark;
  const bg = dark ? '#000000' : '#ffffff';
  const fg = dark ? '#f2f2f7' : '#111111';
  const sub = dark ? '#98989f' : '#8e8e93';
  const sep = dark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)';
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      <div style={{ padding: '2px 16px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#0b84ff' }}>Edit</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: sub }}>9:41</span>
        <span style={{ width: 34 }} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.inbox.slice(0, 5).map((it) => (
          <div key={it.id} onClick={() => go?.('chat')} style={{ display: 'flex', gap: 11, padding: '9px 14px', borderBottom: `1px solid ${sep}`, cursor: 'pointer' }}>
            <Avatar src={it.avatar} name={it.name} size={48} bg={it.name.charCodeAt(0) % 2 ? '#34c759' : '#7d7aff'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}><InlineText value={it.name} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.name = v; })} /></span>
                <span style={{ fontSize: 12.5, color: sub }}><InlineText value={it.time} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.time = v; })} /></span>
              </div>
              <div style={{ fontSize: 14, color: sub, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><InlineText value={it.preview} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.preview = v; })} /></div>
            </div>
          </div>
        ))}
      </div>
      {/* bottom: search + compose biru */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px 24px', borderTop: `1px solid ${sep}` }}>
        <div style={{ flex: 1, height: 34, borderRadius: 10, background: dark ? '#1c1c1e' : '#f2f2f7', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', color: sub, fontSize: 13.5 }}>
          <Icon name="search" size={16} /><span>Search</span>
        </div>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#0b84ff', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <Icon name="edit" size={17} />
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Messenger / Telegram / generic inbox                                */
/* ------------------------------------------------------------------ */

export function GenericInbox({ s }: { s: Scene }) {
  const c = ctxOf(s), t = c.t;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const fg = c.headerText;
  const isTG = t.id === 'telegram';
  const isIG = t.id === 'instagram';
  const title = isTG ? 'Chats' : isIG ? s.contact.handle.replace(/^@/, '') : t.id === 'discord' ? 'Direct Messages' : t.id === 'linkedin' ? 'Messaging' : t.id === 'snapchat' ? 'Chat' : t.id === 'line' ? 'Chats' : 'Chats';
  return (
    <div className="screen" style={{ background: c.chatBg, color: fg }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 14px 8px' }}>
        {isIG ? (
          <>
            <Icon name="back" size={22} />
            <span style={{ fontSize: 16.5, fontWeight: 700 }}>{title}</span>
            <span style={{ display: 'flex', gap: 14 }}><Icon name="edit" size={20} /><Icon name="videocam" size={20} /></span>
          </>
        ) : (
          <>
            <span style={{ fontSize: isTG ? 26 : 24, fontWeight: isTG ? 700 : 800 }}>{title}</span>
            <span style={{ display: 'flex', gap: 14 }}><Icon name="search" size={20} /><Icon name="edit" size={20} /></span>
          </>
        )}
      </div>
      {isIG && (
        <div style={{ display: 'flex', gap: 8, padding: '0 14px 10px' }}>
          {['Messages', 'Requests (2)'].map((x, i) => (
            <span key={x} style={{ fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 99, background: i === 0 ? (c.dark ? 'rgba(255,255,255,.12)' : '#efefef') : 'transparent', color: i === 0 ? fg : 'var(--text-3)' }}>{x}</span>
          ))}
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.inbox.map((it) => (
          <div key={it.id} onClick={() => go?.('chat')} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 14px', cursor: 'pointer' }}>
            <div style={{ position: 'relative', flex: 'none' }}>
              <Avatar src={it.avatar} name={it.name} size={isIG ? 52 : 50} bg={c.t.brand} />
              {it.online && <span style={{ position: 'absolute', right: 0, bottom: 1, width: 13, height: 13, borderRadius: '50%', background: '#34c759', border: `2px solid ${c.chatBg}` }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><InlineText value={it.name} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.name = v; })} />{it.verified && <Verified size={12} />}</div>
              <div style={{ fontSize: 12.5, opacity: .6, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {!isIG && isTG ? 'You: ' : ''}<InlineText value={it.preview} onChange={(v) => onUpdate((d) => { const x = d.inbox.find((k) => k.id === it.id); if (x) x.preview = v; })} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
              <span style={{ fontSize: 11, opacity: .5 }}>{it.time}</span>
              {!!it.unread && (isIG
                ? <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0095f6' }} />
                : <span style={{ minWidth: 18, height: 18, borderRadius: 99, background: c.accent, color: '#fff', fontSize: 10.5, fontWeight: 700, display: 'grid', placeItems: 'center', padding: '0 5px' }}>{it.unread}</span>)}
            </div>
          </div>
        ))}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '6px 0 22px', borderTop: `1px solid ${c.border}`, color: fg }}>
        {[['home', 'Home'], ['search', 'Search'], ['plus', ''], ['bell', 'Activity'], ['user', 'Profile']].map(([ic, lb], i) => (
          <span key={ic} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 9.5, opacity: i === 0 || i === 3 ? 1 : .5 }}>
            {ic === 'plus'
              ? <span style={{ width: 42, height: 28, borderRadius: 8, background: c.accent, display: 'grid', placeItems: 'center', color: '#fff' }}><Icon name="plus" size={18} strokeWidth={2.4} /></span>
              : <Icon name={ic} size={21} />}
            {lb ? <span>{lb}</span> : null}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Discord — voice/video call 16:9 dengan foto                         */
/* ------------------------------------------------------------------ */

export function DiscordVCScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const vc = s.videoCall;
  const other = s.contact;
  const me = s.me;
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [screenShare, setScreenShare] = useState(false);
  const photo = vc.otherPhoto;
  return (
    <div className="screen" style={{ background: '#0b0d10', color: '#f2f3f5' }}>
      <PhoneStatusBar c={ctxOf(s)} iconColor="#f2f3f5" />
      {/* header call Discord: nama channel + durasi + ikon sinyal */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px 10px' }}>
        <span style={{ width: 30, height: 30, borderRadius: '50%', background: '#313338', display: 'grid', placeItems: 'center' }}><Icon name="back" size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
            <InlineText value={other.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="Nama" />
            <span style={{ fontSize: 10.5, fontWeight: 700, background: '#23a55a', borderRadius: 4, padding: '1px 5px' }}>VC</span>
          </div>
          <div style={{ fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 4, color: '#b5bac1' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#23a55a', display: 'inline-block' }} />
            <InlineText value={vc.duration || '00:42'} onChange={(v) => onUpdate((d) => { d.videoCall.duration = v; })} />
            <span>· Voice connected</span>
          </div>
        </div>
        <Icon name="signal" size={0} />
        <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
          {[6, 10, 13, 16].map((h, i) => <i key={i} style={{ display: 'block', width: 3, height: h, borderRadius: 1, background: i < 3 ? '#23a55a' : '#4e5058' }} />)}
        </span>
      </div>
      {/* video utama 16:9 */}
      <div style={{ flex: 'none', padding: '0 12px' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 10, overflow: 'hidden', background: '#111214', boxShadow: '0 8px 24px rgba(0,0,0,.45)' }}>
          {photo && !camOff ? (
            <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          ) : (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'linear-gradient(160deg,#1c2430 0%,#2b3444 55%,#151a22 100%)' }}>
              <Avatar src={other.avatar} name={other.name} size={84} bg="#5865f2" />
            </div>
          )}
          <span style={{ position: 'absolute', left: 8, bottom: 8, display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(0,0,0,.58)', borderRadius: 6, padding: '3px 8px', fontSize: 11, fontWeight: 600 }}>
            <Icon name="mic" size={12} /> {other.name}
          </span>
        </div>
        {/* strip peserta kecil */}
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <div style={{ position: 'relative', flex: 1, aspectRatio: '16 / 9', borderRadius: 8, overflow: 'hidden', background: '#1e1f22', border: '1px solid #2b2d31' }}>
            {vc.myPhoto ? <img src={vc.myPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}><Avatar src={me.avatar} name={me.name} size={40} bg="#4e5058" /></div>}
            <span style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9.5, background: 'rgba(0,0,0,.55)', borderRadius: 5, padding: '2px 6px' }}>{me.name || 'You'}</span>
          </div>
          <div style={{ position: 'relative', flex: 1, aspectRatio: '16 / 9', borderRadius: 8, overflow: 'hidden', background: '#1e1f22', border: '1px solid #2b2d31', display: 'grid', placeItems: 'center' }}>
            <Avatar src="" name="JK" size={40} bg="#5865f2" />
            <span style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9.5, background: 'rgba(0,0,0,.55)', borderRadius: 5, padding: '2px 6px' }}>{screenShare ? 'Sharing screen' : 'Jonas'}</span>
          </div>
        </div>
      </div>
      {/* tombol kontrol Discord: Video · Mute · Share Screen · Leave */}
      <div style={{ flex: 1 }} />
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '10px 14px 26px' }}>
        {[
          { ic: 'video', on: !camOff, label: 'Camera', click: () => setCamOff((v) => !v) },
          { ic: 'mic', on: !muted, label: 'Mute', click: () => setMuted((v) => !v) },
          { ic: 'upload', on: screenShare, label: 'Screen', click: () => setScreenShare((v) => !v) },
        ].map((b) => (
          <span key={b.label} onClick={b.click} style={{ width: 54, height: 54, borderRadius: '50%', background: '#313338', display: 'grid', placeItems: 'center', color: b.on ? '#f2f3f5' : '#f23f43', border: '1px solid #3f4147' }}>
            <Icon name={b.ic} size={22} />
          </span>
        ))}
        <span style={{ width: 70, height: 54, borderRadius: 27, background: '#da373c', display: 'grid', placeItems: 'center' }}>
          <Icon name="phoneOff" size={24} style={{ color: '#fff' }} />
        </span>
      </div>
    </div>
  );
}
