import { useContext } from 'react';
import type { Scene } from './data';
import { THEMES } from './data';
import { ctxOf, Avatar, Verified, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx } from './Inline';

/* ------------------------------------------------------------------ */
/* Incoming Call (format "Call") — tampilan penuh panggilan masuk      */
/* ------------------------------------------------------------------ */

export function IncomingCallScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const t = THEMES[s.platform];
  const isWA = s.platform === 'whatsapp';
  const isIG = s.platform === 'instagram';
  const isFaceTime = s.platform === 'imessage';
  const isTG = s.platform === 'telegram';
  const isDiscord = s.platform === 'discord';
  const name = s.contact.name || 'Unknown';
  const c = ctxOf(s);

  const bg = isWA
    ? 'linear-gradient(165deg,#0b141a 0%,#12262c 45%,#0d3b30 100%)'
    : isIG
      ? 'linear-gradient(165deg,#1a0f22 0%,#3b1d43 45%,#7a2a5a 100%)'
      : isFaceTime
        ? 'linear-gradient(165deg,#1c1c1e 0%,#3a3a3c 50%,#1c1c1e 100%)'
        : isTG
          ? 'linear-gradient(165deg,#0e1621 0%,#1c3b4a 55%,#2b6b7a 100%)'
          : isDiscord
            ? 'linear-gradient(165deg,#1e1f22 0%,#2b2d31 55%,#313338 100%)'
            : 'linear-gradient(165deg,#16171d 0%,#2a2f45 55%,#3d4661 100%)';

  const accent = isWA ? '#25d366' : isIG ? '#3797f0' : isFaceTime ? '#34c759' : isTG ? '#3390ec' : isDiscord ? '#23a55a' : c.accent;
  const label = isWA ? 'WhatsApp call' : isIG ? 'Instagram call' : isFaceTime ? 'FaceTime Video' : isTG ? 'Telegram call' : isDiscord ? 'Voice call' : 'Incoming call';
  const sub = isFaceTime ? 'iPhone' : '';

  return (
    <div className="screen" style={{ background: bg, color: '#fff' }}>
      {/* blob cahaya ala panggilan iOS */}
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: accent, opacity: .16, filter: 'blur(70px)', top: -60, left: -70 }} />
      <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: accent, opacity: .12, filter: 'blur(80px)', bottom: 40, right: -80 }} />
      <PhoneStatusBar c={{ ...c, dark: true }} iconColor="#fff" />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minHeight: 0, paddingTop: 46 }}>
        <div style={{ fontSize: 15, opacity: .72, fontWeight: 500 }}>{label}</div>
        <div style={{ width: 120, height: 120, borderRadius: '50%', marginTop: 14, padding: 3, background: isIG ? 'linear-gradient(45deg,#f58529,#dd2a7b,#8134af,#515bd4)' : 'transparent' }}>
          <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: isIG ? '3px solid #1a0f22' : 'none' }}>
            <Avatar src={s.contact.avatar} name={name} size={isIG ? 108 : 120} bg={t.brand} />
          </div>
        </div>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-.02em', marginTop: 16, textAlign: 'center', padding: '0 24px' }}>
          <InlineText value={name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="Contact name" />
        </div>
        {sub && <div style={{ fontSize: 14, opacity: .55, marginTop: 4 }}>{sub}</div>}
        {isWA && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 10, fontSize: 11.5, background: 'rgba(255,255,255,.1)', padding: '4px 11px', borderRadius: 99 }}>
            <Icon name="lock" size={11} /> End-to-end encrypted
          </div>
        )}
        {isFaceTime && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <span style={{ fontSize: 11.5, background: 'rgba(255,255,255,.14)', padding: '5px 11px', borderRadius: 99 }}>FaceTime</span>
            <span style={{ fontSize: 11.5, background: 'rgba(255,255,255,.14)', padding: '5px 11px', borderRadius: 99 }}>Audio</span>
          </div>
        )}
      </div>
      {/* tombol aksi bawah: decline kiri, accept kanan (gaya iOS panggilan masuk) */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 54px 46px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 70, height: 70, borderRadius: '50%', background: '#ff3b30', display: 'grid', placeItems: 'center', boxShadow: '0 10px 26px rgba(255,59,48,.35)' }}>
            <Icon name="phoneOff" size={30} />
          </span>
          <span style={{ fontSize: 12.5, opacity: .85 }}>Decline</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 70, height: 70, borderRadius: '50%', background: accent, display: 'grid', placeItems: 'center', boxShadow: `0 10px 26px ${accent}55` }}>
            <Icon name={isIG || isFaceTime ? 'video' : 'phone'} size={30} />
          </span>
          <span style={{ fontSize: 12.5, opacity: .85 }}>Accept</span>
        </div>
      </div>
      <div className="fk-row" style={{ justifyContent: 'center', gap: 16, paddingBottom: 26, opacity: .7, fontSize: 12 }}>
        <span>Remind Me</span><span>·</span><span>Message</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Block / Suspension — halaman pemberitahuan akun (X / generic)       */
/* ------------------------------------------------------------------ */

export function NoticeScreen({ s, kind }: { s: Scene; kind: 'block' | 'suspension' }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const isX = s.platform === 'x';
  const n = s.notice;
  const title = kind === 'block' ? (isX ? 'Block' : 'Blocked') : n.title;
  const body = kind === 'block'
    ? `@${(s.contact.handle || 'user').replace(/^@/, '')} is blocked. You can't view or interact with this account.`
    : n.body;
  const bg = isX ? '#000' : '#111';
  return (
    <div className="screen" style={{ background: bg, color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 16px 10px' }}>
        <Icon name="back" size={24} />
        <span style={{ fontSize: 17, fontWeight: 700, flex: 1 }}>{title}</span>
        <Icon name="more" size={21} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 34px', textAlign: 'center', gap: 14 }}>
        <Avatar src={s.contact.avatar} name={s.contact.name} size={84} bg="#2a2a2e" />
        <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.25 }}>
          <InlineText value={title} onChange={(v) => onUpdate((d) => { d.notice.title = v; })} placeholder="Account suspended" />
        </div>
        <div style={{ fontSize: 14, opacity: .65, lineHeight: 1.45 }}>
          <InlineText as="div" multiline value={body} onChange={(v) => onUpdate((d) => { d.notice.body = v; })} placeholder="Detail" />
        </div>
        <div style={{ marginTop: 8, height: 42, padding: '0 26px', borderRadius: 99, background: '#fff', color: '#000', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700 }}>
          <InlineText value={n.button} onChange={(v) => onUpdate((d) => { d.notice.button = v; })} placeholder="Learn more" />
        </div>
        {!isX && <div style={{ fontSize: 12, opacity: .45, marginTop: 4 }}>{THEMES[s.platform]?.name}</div>}
      </div>
      <div style={{ padding: '0 16px 26px', fontSize: 11.5, opacity: .4, textAlign: 'center' }}>
        {kind === 'suspension' ? 'Case #' : 'ID: '}{isX ? '2026-0114' : '—'}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Match — layar "It's a Match!" Tinder                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Reply Chain — komentar TikTok dengan balasan bersarang              */
/* ------------------------------------------------------------------ */

export function ReplyChainScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const first = s.comments[0];
  const replies = [first?.replies || [], s.comments.slice(1)].flat();
  return (
    <div className="screen" style={{ background: '#121212', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 14px 10px', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
        <Icon name="back" size={22} />
        <span style={{ fontSize: 15, fontWeight: 700, flex: 1, textAlign: 'center' }}>{s.commentsCount || 204} comments</span>
        <Icon name="close" size={20} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '12px 14px 0' }}>
        {first && (
          <>
            <div style={{ display: 'flex', gap: 10 }}>
              <Avatar src={first.avatar} name={first.name} size={40} bg="#fe2c55" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, color: '#8a8a8e' }}>
                  {first.name} {first.verified && <Verified color="#fe2c55" size={11} />} · {first.time}
                </div>
                <div style={{ fontSize: 14.5, lineHeight: 1.38, marginTop: 2 }}>{first.text}</div>
                <div style={{ display: 'flex', gap: 14, fontSize: 11.5, color: '#8a8a8e', marginTop: 6 }}>
                  <span>Reply</span><span>View replies ({first.replies?.length || 0})</span>
                </div>
              </div>
              <div style={{ textAlign: 'center', fontSize: 11, color: '#8a8a8e', width: 24 }}>
                <Icon name="heart" size={17} /><div>{first.likes}</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14, paddingLeft: 22, borderLeft: '2px solid rgba(255,255,255,.1)' }}>
              {replies.slice(0, 4).map((r) => (
                <div key={r.id} style={{ display: 'flex', gap: 9 }}>
                  <Avatar src={r.avatar} name={r.name} size={32} bg="#7c8cf8" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: '#8a8a8e' }}>{r.name} · {r.time}</div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.36, marginTop: 1 }}>{r.text}</div>
                    <div style={{ display: 'flex', gap: 14, fontSize: 11, color: '#8a8a8e', marginTop: 5 }}><span>Reply</span></div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: 11, color: '#8a8a8e', width: 24 }}>
                    <Icon name="heart" size={16} /><div>{r.likes}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px 24px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
        <Avatar src={s.me.avatar} name={s.me.name} size={34} bg="#7c8cf8" />
        <div style={{ flex: 1, height: 36, borderRadius: 18, background: '#2a2a2e', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 13.5, color: '#98989f' }}>
          <InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Add comment…" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Email — Gmail / Apple Mail / Outlook / Redacted Email               */
/* ------------------------------------------------------------------ */

export function EmailScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const e = s.email;
  const isGmail = s.platform === 'gmail';
  const isApple = s.platform === 'apple_mail';
  const isOutlook = s.platform === 'outlook';

  return (
    <div className="screen" style={{ background: '#fff', color: '#111', display: 'flex', flexDirection: 'column' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: false }} iconColor="#111" />
      {isGmail && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 14px 10px' }}>
          <Icon name="back" size={22} />
          <div style={{ flex: 1, height: 36, borderRadius: 18, background: '#f1f3f4', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 13, color: '#5f6368' }}>
            <Icon name="search" size={16} /> Search in mail
          </div>
          <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={28} bg="#1a73e8" />
        </div>
      )}
      {isOutlook && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 14px 10px', background: '#0f6cbd', color: '#fff' }}>
          <Icon name="back" size={22} style={{ color: '#fff' }} />
          <div style={{ flex: 1, height: 34, borderRadius: 6, background: 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', fontSize: 13 }}>
            <Icon name="search" size={16} /> Search
          </div>
          <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={28} bg="#28a8ea" />
        </div>
      )}
      {isApple && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 16px 8px' }}>
          <span style={{ fontSize: 15, color: '#007aff', display: 'inline-flex', alignItems: 'center', gap: 3 }}><Icon name="back" size={20} style={{ color: '#007aff' }} /> Mailboxes</span>
          <span style={{ display: 'flex', gap: 16 }}><Icon name="archive" size={20} /><Icon name="trash" size={20} /><Icon name="edit" size={20} /></span>
        </div>
      )}
      <div style={{ padding: '6px 16px 0', borderBottom: '1px solid #ececec', paddingBottom: 12 }}>
        <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-.01em' }}>
          <InlineText value={e.subject} onChange={(v) => onUpdate((d) => { d.email.subject = v; })} placeholder="Subject" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <Avatar src={s.contact.avatar} name={e.from || s.contact.name} size={36} bg={isGmail ? '#1a73e8' : isOutlook ? '#0f6cbd' : '#8e8e93'} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              <InlineText value={e.from} onChange={(v) => onUpdate((d) => { d.email.from = v; })} placeholder="Sender" />
              {s.contact.verified && <Verified size={12} color="#1a73e8" />}
            </div>
            <div style={{ fontSize: 12.5, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <InlineText value={e.fromHandle} onChange={(v) => onUpdate((d) => { d.email.fromHandle = v; })} placeholder="email@domain" />
            </div>
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', flex: 'none' }}>
            <InlineText value={e.time} onChange={(v) => onUpdate((d) => { d.email.time = v; })} placeholder="9:41 AM" />
          </div>
        </div>
        {!isApple && !isOutlook && (
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>
            to <InlineText value={e.to} onChange={(v) => onUpdate((d) => { d.email.to = v; })} placeholder="me@domain" />
          </div>
        )}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '14px 16px 0', fontSize: 14.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
        <InlineText as="div" multiline value={e.body} onChange={(v) => onUpdate((d) => { d.email.body = v; })} placeholder="Write the email…" />
      </div>
      {!isApple && !isOutlook && (
        <div style={{ flex: 'none', display: 'flex', gap: 10, padding: '10px 16px 24px' }}>
          <div style={{ flex: 1, height: 38, borderRadius: 99, border: '1px solid #dadce0', display: 'grid', placeItems: 'center', fontSize: 13.5, fontWeight: 600, color: '#3c4043' }}>Reply</div>
          <div style={{ flex: 1, height: 38, borderRadius: 99, border: '1px solid #dadce0', display: 'grid', placeItems: 'center', fontSize: 13.5, fontWeight: 600, color: '#3c4043' }}>Forward</div>
        </div>
      )}
    </div>
  );
}
