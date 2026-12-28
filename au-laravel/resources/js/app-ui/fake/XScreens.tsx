import { useContext, useState } from 'react';
import type { Scene, Cmt } from './data';
import { uid } from './data';
import { ctxOf, Avatar, Verified, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx, useGo } from './Inline';

/* ------------------------------------------------------------------ */
/* Layar khusus X — DM, balasan, thread, notifikasi, block             */
/* ------------------------------------------------------------------ */

const X_BLUE = '#1d9bf0';
const X_PINK = '#f91880';

/** DM X: header back + avatar + nama/@handle, gelembung biru keluar, komposer pill "Message…" + foto + kirim biru. */
export function XChatScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const { dark } = c;
  const fg = c.headerText;
  const inBubble = dark ? '#2f3336' : '#eff3f4';
  const inFg = dark ? '#e7e9ea' : '#0f1419';
  const lastOut = [...s.messages].reverse().find((m) => m.side === 'out');
  const sendX = () => {
    const text = (s.composerText ?? '').trim();
    if (!text) return;
    onUpdate((d) => {
      d.messages.push({ id: uid(), side: 'out', kind: 'text', text, time: d.status.clock, status: 'sent' });
      d.composerText = '';
    });
  };
  return (
    <div className="screen" style={{ background: c.chatBg, color: fg }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      {/* header DM X */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px 10px', borderBottom: `1px solid ${c.border}` }}>
        <Icon name="back" size={22} onClick={() => go?.('activity')} style={{ cursor: go ? 'pointer' : undefined }} />
        <Avatar src={s.contact.avatar} name={s.contact.name} size={32} bg="#536471" />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="name" />
            {s.contact.verified && <Verified size={13} />}
          </div>
          <div style={{ fontSize: 12, color: dark ? '#71767b' : '#536471', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <InlineText value={s.contact.handle || '@handle'} onChange={(v) => onUpdate((d) => { d.contact.handle = v; })} placeholder="@handle" />
          </div>
        </div>
        <Icon name="more" size={20} />
      </div>
      {/* pesan */}
      <div className="ch-body" style={{ gap: 8, padding: '12px 16px 8px' }}>
        <div style={{ textAlign: 'center', fontSize: 11.5, color: dark ? '#71767b' : '#536471', paddingBottom: 4 }}>
          {s.contact.name} · {s.contact.sub || 'X'}
        </div>
        {s.messages.map((m, i) => {
          const mine = m.side === 'out';
          const isLast = mine && m.id === lastOut?.id;
          return (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start', gap: 3 }}>
              <div style={{ maxWidth: '78%', background: mine ? X_BLUE : inBubble, color: mine ? '#fff' : inFg, borderRadius: 18, padding: m.kind === 'photo' ? 3 : '9px 14px', fontSize: s.display.fontSize || 15, lineHeight: 1.35 }}>
                {m.kind === 'photo' ? (
                  m.image
                    ? <img src={m.image} alt="" style={{ display: 'block', width: 180, borderRadius: 15 }} />
                    : <div style={{ width: 180, height: 120, borderRadius: 15, background: mine ? 'rgba(255,255,255,.2)' : 'rgba(120,120,128,.25)', display: 'grid', placeItems: 'center' }}><Icon name="image" size={26} /></div>
                ) : (
                  <InlineText value={m.text} onChange={(v) => onUpdate((d) => { const mm = d.messages.find((x) => x.id === m.id); if (mm) mm.text = v; })} multiline placeholder="message" />
                )}
              </div>
              {isLast && <span style={{ fontSize: 11, color: dark ? '#71767b' : '#536471', paddingRight: 4 }}>Seen</span>}
              {!mine && i === s.messages.length - 1 && <span style={{ fontSize: 11, color: dark ? '#71767b' : '#536471', paddingLeft: 4 }}>{m.time}</span>}
            </div>
          );
        })}
      </div>
      {/* komposer DM X */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px 22px', borderTop: `1px solid ${c.border}` }}>
        <span style={{ width: 32, height: 32, borderRadius: '50%', display: 'grid', placeItems: 'center', color: dark ? '#8b98a5' : '#536471' }}><Icon name="plus" size={20} /></span>
        <div style={{ flex: 1, height: 40, borderRadius: 20, background: dark ? '#16181c' : '#eff3f4', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', fontSize: 14, color: dark ? '#71767b' : '#536471' }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center' }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} onEnter={sendX} placeholder="Message…" /></span>
          <Icon name="image" size={18} />
          <Icon name="camera" size={18} />
        </div>
        <span onClick={sendX} style={{ width: 36, height: 36, borderRadius: '50%', background: X_BLUE, color: '#fff', display: 'grid', placeItems: 'center', flex: 'none', cursor: 'pointer' }}><Icon name="send" size={17} /></span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function XActionRow({ likes, replies, reposts, views, liked, onLike }: { likes: number; replies?: number; reposts?: number; views?: number; liked?: boolean; onLike?: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, fontSize: 12.5, opacity: .75, marginTop: 8 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="comment" size={17} />{replies ? replies : ''}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="repost" size={17} />{reposts ? reposts : ''}</span>
      <span onClick={onLike} style={{ display: 'flex', alignItems: 'center', gap: 4, color: liked ? X_PINK : undefined, cursor: onLike ? 'pointer' : undefined }}><Icon name="heart" size={17} style={liked ? { fill: X_PINK } : undefined} />{likes ? likes : ''}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="eye" size={17} />{views ? views : ''}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 14, marginLeft: 'auto' }}><Icon name="bookmark" size={17} /><Icon name="share" size={17} /></span>
    </div>
  );
}

/** Balasan X: post induk dibuka → daftar reply dengan aksi ala X (reply, repost, like, views, bookmark/share). */
export function XRepliesScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const p = s.post;
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="ch-head" style={{ borderBottom: 'none', padding: '2px 12px 6px', gap: 18, position: 'relative' }}>
        <Icon name="back" size={22} />
        <div className="nm" style={{ fontSize: 16.5, fontWeight: 800, position: 'absolute', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>Post</div>
        <div style={{ flex: 1 }} />
        <Icon name="search" size={19} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 0' }}>
        {/* post induk ringkas */}
        <div style={{ display: 'flex', gap: 11 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar src={s.contact.avatar} name={s.contact.name} size={40} bg="#536471" />
            <div style={{ width: 2, flex: 1, background: c.border, marginTop: 4, minHeight: 22 }} />
          </div>
          <div style={{ flex: 1, minWidth: 0, paddingBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15 }}>
              <b style={{ fontWeight: 800 }}>{s.contact.name}</b>
              {s.contact.verified && <Verified size={15} />}
              <span style={{ opacity: .55 }}>{s.contact.handle || '@handle'} · {p.time}</span>
            </div>
            <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 2, whiteSpace: 'pre-wrap' }}>{p.text}</div>
            <div style={{ fontSize: 12.5, opacity: .55, marginTop: 8 }}>{p.views.toLocaleString()} Views</div>
          </div>
        </div>
        {/* urutan balasan */}
        <div style={{ display: 'flex', gap: 18, padding: '8px 0', borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, fontSize: 13 }}>
          <span style={{ fontWeight: 700, position: 'relative', paddingBottom: 6 }}>
            Most relevant
            <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: -1, width: 30, height: 3, borderRadius: 2, background: X_BLUE }} />
          </span>
          <span style={{ opacity: .55 }}>Recent</span>
          <span style={{ opacity: .55 }}>Liked</span>
        </div>
        {/* daftar balasan */}
        {s.comments.map((cm: Cmt) => (
          <div key={cm.id} style={{ display: 'flex', gap: 10, padding: '12px 0', borderBottom: `1px solid ${c.border}` }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
              <Avatar src={cm.avatar} name={cm.name} size={36} bg="#7c8cf8" />
              <div style={{ width: 2, flex: 1, background: c.border, marginTop: 4 }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14 }}>
                <b style={{ fontWeight: 700 }}><InlineText value={cm.name} onChange={(v) => onUpdate((d) => { const k = d.comments.find((x) => x.id === cm.id); if (k) k.name = v; })} /></b>
                {cm.verified && <Verified size={13} />}
                <span style={{ opacity: .55, fontSize: 13 }}>@{cm.name.toLowerCase().replace(/\s+/g, '')} · {cm.time}</span>
                <span style={{ marginLeft: 'auto', opacity: .5 }}><Icon name="more" size={15} /></span>
              </div>
              <div style={{ fontSize: 14.5, lineHeight: 1.4, marginTop: 2, whiteSpace: 'pre-wrap' }}>
                <InlineText value={cm.text} onChange={(v) => onUpdate((d) => { const k = d.comments.find((x) => x.id === cm.id); if (k) k.text = v; })} multiline placeholder="reply" />
              </div>
              <XActionRow likes={cm.likes} liked={!!likes[cm.id]} onLike={() => setLikes((l) => ({ ...l, [cm.id]: !l[cm.id] }))} />
            </div>
          </div>
        ))}
      </div>
      {/* komposer balasan */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 22px', borderTop: `1px solid ${c.border}` }}>
        <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={32} bg="#7c8cf8" />
        <div style={{ flex: 1, height: 36, borderRadius: 18, background: c.dark ? '#16181c' : '#eff3f4', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 13.5, color: c.dark ? '#71767b' : '#536471' }}>
          <InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} placeholder="Post your reply" />
        </div>
        <span style={{ height: 32, padding: '0 14px', borderRadius: 99, background: X_BLUE, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800, flex: 'none' }}>Reply</span>
      </div>
    </div>
  );
}

/** Thread X: rantai utasan dengan garis penghubung + "Show this thread". */
export function XThreadScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const p = s.post;
  const entries: { id: string; name: string; handle: string; text: string; time: string; likes: number; verified?: boolean; avatar?: string }[] = [
    { id: 'root', name: s.contact.name, handle: s.contact.handle || '@handle', text: p.text, time: p.time, likes: p.likes, verified: s.contact.verified, avatar: s.contact.avatar },
    ...s.comments.map((cm) => ({ id: cm.id, name: cm.name, handle: '@' + cm.name.toLowerCase().replace(/\s+/g, ''), text: cm.text, time: cm.time, likes: cm.likes, verified: cm.verified, avatar: cm.avatar })),
  ];
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="ch-head" style={{ borderBottom: 'none', padding: '2px 12px 6px', gap: 18, position: 'relative' }}>
        <Icon name="back" size={22} />
        <div className="nm" style={{ fontSize: 16.5, fontWeight: 800, position: 'absolute', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>Post</div>
        <div style={{ flex: 1 }} />
        <Icon name="more" size={20} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 0' }}>
        {entries.map((e, i) => {
          const last = i === entries.length - 1;
          return (
            <div key={e.id} style={{ display: 'flex', gap: 11 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
                <Avatar src={e.avatar} name={e.name} size={40} bg="#536471" />
                {!last && <div style={{ width: 2, flex: 1, background: c.border, marginTop: 4, marginBottom: -2 }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0, paddingBottom: last ? 8 : 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15 }}>
                  <b style={{ fontWeight: 800 }}>{e.name}</b>
                  {e.verified && <Verified size={15} />}
                  <span style={{ opacity: .55 }}>{e.handle} · {e.time}</span>
                  <span style={{ marginLeft: 'auto', opacity: .5 }}><Icon name="more" size={15} /></span>
                </div>
                <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 2, whiteSpace: 'pre-wrap' }}>
                  {e.id === 'root'
                    ? <InlineText value={e.text} onChange={(v) => onUpdate((d) => { d.post.text = v; })} multiline placeholder="post" />
                    : <InlineText value={e.text} onChange={(v) => onUpdate((d) => { const k = d.comments.find((x) => x.id === e.id); if (k) k.text = v; })} multiline placeholder="post" />}
                </div>
                {e.id === 'root' && p.image && (
                  <img src={p.image} alt="" style={{ width: '100%', borderRadius: 16, marginTop: 10, display: 'block', border: `1px solid ${c.border}` }} />
                )}
                <XActionRow likes={e.likes + (likes[e.id] ? 1 : 0)} liked={!!likes[e.id]} onLike={() => setLikes((l) => ({ ...l, [e.id]: !l[e.id] }))} replies={e.id === 'root' ? p.comments : undefined} reposts={e.id === 'root' ? p.shares : undefined} views={e.id === 'root' ? p.views : undefined} />
              </div>
            </div>
          );
        })}
        <div style={{ padding: '10px 0 4px', fontSize: 14, color: X_BLUE, fontWeight: 600, borderTop: `1px solid ${c.border}` }}>Show this thread</div>
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 22px', borderTop: `1px solid ${c.border}` }}>
        <Avatar src={s.me.avatar} name={s.me.name || 'Me'} size={32} bg="#7c8cf8" />
        <div style={{ flex: 1, fontSize: 14, opacity: .5 }}>Post your reply</div>
        <span style={{ height: 30, padding: '0 14px', borderRadius: 99, background: X_BLUE, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800 }}>Reply</span>
      </div>
    </div>
  );
}

/** Notifikasi X: tab All/Verified/Mentions, baris notifikasi dengan ikon berwarna (like pink, repost hijau, follow biru). */
export function XActivityScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const accentOf: Record<string, string> = { like: X_PINK, comment: X_BLUE, follow: X_BLUE, mention: X_BLUE, repost: '#00ba7c', gift: X_PINK };
  const iconOf: Record<string, string> = { like: 'heart', comment: 'comment', follow: 'user', mention: 'external', repost: 'repost', gift: 'gift' };
  const label: Record<string, string> = { like: 'liked your post', comment: 'replied to your post', follow: 'followed you', mention: 'mentioned you', repost: 'reposted your post', gift: 'sent you a gift' };
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="topbar" style={{ paddingBottom: 6 }}>
        <div className="ttl">Notifications</div>
        <Icon name="settings" size={19} />
      </div>
      <div style={{ display: 'flex', borderBottom: `1px solid ${c.border}`, fontSize: 14 }}>
        {['All', 'Verified', 'Mentions'].map((t, i) => (
          <div key={t} style={{ flex: 1, textAlign: 'center', padding: '10px 0 9px', fontWeight: i === 0 ? 700 : 500, opacity: i === 0 ? 1 : .55, position: 'relative' }}>
            {t}
            {i === 0 && <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: -1, width: 46, height: 3, borderRadius: 2, background: X_BLUE }} />}
          </div>
        ))}
      </div>
      <div className="scroll">
        {s.notifications.map((n) => {
          const col = accentOf[n.type] || X_BLUE;
          return (
            <div key={n.id} style={{ display: 'flex', gap: 10, padding: '12px 16px', borderBottom: `1px solid ${c.border}`, background: n.unread ? (c.dark ? 'rgba(29,155,240,.07)' : 'rgba(29,155,240,.05)') : undefined }}>
              <span style={{ width: 28, display: 'flex', justifyContent: 'flex-end', paddingTop: 8, color: col, flex: 'none' }}>
                <Icon name={iconOf[n.type] || 'bell'} size={19} style={n.type === 'like' ? { fill: col } : undefined} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Avatar src={n.avatar} name={n.name} size={32} bg="#536471" />
                <div style={{ fontSize: 14, lineHeight: 1.4, marginTop: 6 }}>
                  <b><InlineText value={n.name} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.name = v; })} /></b>{' '}
                  <span><InlineText value={n.text || label[n.type]} onChange={(v) => onUpdate((d) => { const x = d.notifications.find((k) => k.id === n.id); if (x) x.text = v; })} multiline /></span>
                </div>
                <div style={{ fontSize: 12.5, color: c.dark ? '#71767b' : '#536471', marginTop: 3 }}>{n.time} ago</div>
              </div>
              {n.unread && <span style={{ width: 7, height: 7, borderRadius: '50%', background: X_BLUE, marginTop: 8, flex: 'none' }} />}
            </div>
          );
        })}
      </div>
      <div className="tabbar" style={{ color: c.headerText, borderColor: c.border }}>
        {[['home', 'Home'], ['search', 'Search'], ['grok', 'Grok'], ['bell', 'Notifications'], ['send', 'Messages']].map(([ic, lb], i) => (
          <span key={lb} className={`tab ${i === 3 ? 'on' : ''}`}><Icon name={ic} size={21} style={i === 3 ? { fill: c.headerText } : undefined} /><span>{lb}</span></span>
        ))}
      </div>
    </div>
  );
}

/** Block X: layar konfirmasi block akun (avatar, nama, @handle, penjelasan, tombol Block/Cancel). */
export function XBlockScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const c = ctxOf(s);
  return (
    <div className="screen" style={{ background: c.chatBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      <div className="ch-head" style={{ borderBottom: 'none', padding: '2px 12px 6px', gap: 18 }}>
        <Icon name="back" size={22} />
        <div className="nm" style={{ fontSize: 17, fontWeight: 800 }}>Block</div>
        <div style={{ flex: 1 }} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 28px', textAlign: 'center' }}>
        <Avatar src={s.contact.avatar} name={s.contact.name} size={72} bg="#536471" />
        <div style={{ fontSize: 17, fontWeight: 800, marginTop: 12 }}><InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="Name" /></div>
        <div style={{ fontSize: 13.5, color: c.dark ? '#71767b' : '#536471', marginTop: 2 }}><InlineText value={s.contact.handle} onChange={(v) => onUpdate((d) => { d.contact.handle = v; })} placeholder="@handle" /></div>
        <div style={{ fontSize: 14.5, lineHeight: 1.45, marginTop: 16, color: c.dark ? '#e7e9ea' : '#0f1419' }}>
          When you block @{(s.contact.handle || 'user').replace(/^@/, '')}, they can't view or interact with your profile or posts, and you won't see their posts.
        </div>
      </div>
      <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 10, padding: '0 28px 36px' }}>
        <span style={{ height: 44, borderRadius: 99, background: X_BLUE, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 800 }}>
          <InlineText value={s.notice.button || 'Block'} onChange={(v) => onUpdate((d) => { d.notice.button = v; })} placeholder="Block" />
        </span>
        <span style={{ height: 44, borderRadius: 99, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700 }}>Cancel</span>
      </div>
    </div>
  );
}
