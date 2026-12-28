import { useContext } from 'react';
import type { Scene } from './data';
import { uid } from './data';
import { ctxOf, Avatar, Verified, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx, useGo } from './Inline';

/* ------------------------------------------------------------------ */
/* Layar khusus Telegram & Snapchat — mengikuti aplikasi aslinya       */
/* ------------------------------------------------------------------ */

const TG_BLUE = '#3390ec';

/** Chat Telegram: header avatar + "last seen recently", bubble putih/hijau dengan ekor, jam + centang dua, komposer emoji + "Message" + kamera. */
export function TelegramChatScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const { dark } = c;
  const tgBg = dark ? '#0e1621' : '#8dbfd1';
  const hdrBg = dark ? '#17212b' : '#ffffff';
  const inBg = dark ? '#182533' : '#ffffff';
  const inFg = dark ? '#ffffff' : '#111111';
  const outBg = dark ? '#2b5278' : '#effdde';
  const outFg = dark ? '#ffffff' : '#111111';
  const sub = dark ? '#7d8e9b' : '#707579';
  const sendTg = () => {
    const text = (s.composerText ?? '').trim();
    if (!text) return;
    onUpdate((d) => {
      d.messages.push({ id: uid(), side: 'out', kind: 'text', text, time: d.status.clock, status: 'read' });
      d.composerText = '';
    });
  };
  const accent = dark ? '#64b5ef' : TG_BLUE;
  const time = (m: { time: string; status?: string }) => (
    <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10.5, color: dark ? '#7d8e9b' : '#a0acb6', flex: 'none', alignSelf: 'flex-end', paddingLeft: 8 }}>
      {m.time}
      {m.status === 'read' ? <Icon name="checks" size={13} style={{ color: accent }} /> : m.status === 'sent' ? <Icon name="check" size={12} /> : null}
    </span>
  );
  return (
    <div className="screen" style={{ background: tgBg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor="#fff" />
      {/* header Telegram */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '4px 10px 9px', background: hdrBg, boxShadow: '0 1px 0 rgba(0,0,0,.08)' }}>
        <Icon name="back" size={24} onClick={() => go?.('inbox')} style={{ color: accent, cursor: go ? 'pointer' : undefined }} />
        <Avatar src={s.contact.avatar} name={s.contact.name} size={36} bg={c.t.brand} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 15.5, fontWeight: 700, color: dark ? '#fff' : '#111', display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="name" />
            {s.contact.verified && <Verified size={13} color={accent} />}
          </div>
          <div style={{ fontSize: 12, color: sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <InlineText value={s.contact.sub || 'last seen recently'} onChange={(v) => onUpdate((d) => { d.contact.sub = v; })} placeholder="last seen recently" />
          </div>
        </div>
        <Icon name="search" size={21} style={{ color: accent }} />
        <Icon name="more" size={22} style={{ color: accent, marginLeft: 6 }} />
      </div>
      {/* pesan */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '10px 10px 6px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ alignSelf: 'center', margin: '2px 0 6px', padding: '2px 10px', borderRadius: 12, background: dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.16)', color: '#fff', fontSize: 11.5, fontWeight: 600 }}>Today</div>
        {s.messages.map((m) => {
          const mine = m.side === 'out';
          return (
            <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth: '80%', background: mine ? outBg : inBg, color: mine ? outFg : inFg, borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', padding: m.kind === 'photo' ? '3px 3px 6px' : '7px 11px', fontSize: s.display.fontSize || 14.5, lineHeight: 1.35, boxShadow: '0 1px 1px rgba(0,0,0,.1)', display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2 }}>
                {m.kind === 'photo' ? (
                  m.image
                    ? <img src={m.image} alt="" style={{ display: 'block', width: 190, borderRadius: 13 }} />
                    : <div style={{ width: 190, height: 130, borderRadius: 13, background: dark ? '#243442' : '#dfe8ec', display: 'grid', placeItems: 'center', color: sub }}><Icon name="image" size={26} /></div>
                ) : (
                  <span style={{ whiteSpace: 'pre-wrap' }}>
                    <InlineText value={m.text} onChange={(v) => onUpdate((d) => { const mm = d.messages.find((x) => x.id === m.id); if (mm) mm.text = v; })} placeholder="message" />
                  </span>
                )}
                {time(m)}
              </div>
            </div>
          );
        })}
      </div>
      {/* komposer Telegram: ikon emoji kiri, pill "Message"+kamera, tombol mic bulat */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px 20px' }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', color: dark ? '#7d8e9b' : '#707579', flex: 'none' }}>
          <Icon name="smile" size={22} />
        </span>
        <div style={{ flex: 1, height: 40, borderRadius: 20, background: dark ? '#17212b' : '#fff', display: 'flex', alignItems: 'center', gap: 8, padding: '0 6px 0 14px', fontSize: 14.5, color: dark ? '#fff' : '#111', boxShadow: '0 1px 2px rgba(0,0,0,.12)' }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center' }}><InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} onEnter={sendTg} placeholder="Message" /></span>
          <span style={{ display: 'grid', placeItems: 'center', color: sub }}><Icon name="camera" size={20} /></span>
          <span style={{ display: 'grid', placeItems: 'center', color: sub, marginRight: 4 }}><Icon name="send" size={19} strokeWidth={1.6} /></span>
        </div>
        <span onClick={sendTg} style={{ width: 40, height: 40, borderRadius: '50%', background: accent, color: '#fff', display: 'grid', placeItems: 'center', flex: 'none', cursor: 'pointer' }}>
          <Icon name={(s.composerText ?? '').trim() ? 'send' : 'mic'} size={19} />
        </span>
      </div>
    </div>
  );
}

/** Chat Snapchat: header avatar + nama + streak, bubble keluar biru #0fadff / masuk abu #f4f4f4, komposer kamera kuning + "Send a chat". */
export function SnapChatScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const go = useGo();
  const { dark } = c;
  const bg = dark ? '#000000' : '#ffffff';
  const inBg = dark ? '#262626' : '#f4f4f4';
  const inFg = dark ? '#ffffff' : '#1c1c1e';
  const snapBlue = '#0fadff';
  const snapYellow = '#fffc00';
  const sendSnap = () => {
    const text = (s.composerText ?? '').trim();
    if (!text) return;
    onUpdate((d) => {
      d.messages.push({ id: uid(), side: 'out', kind: 'text', text, time: d.status.clock, status: 'delivered' });
      d.composerText = '';
    });
  };
  const sub = dark ? '#8e8e93' : '#6e6e73';
  return (
    <div className="screen" style={{ background: bg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={dark ? '#fff' : '#111'} />
      {/* header Snapchat: back, avatar dengan cincin kuning, nama + skor, ikon telepon/video */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '4px 12px 10px' }}>
        <Icon name="back" size={24} onClick={() => go?.('profile')} style={{ color: dark ? '#fff' : '#111', cursor: go ? 'pointer' : undefined }} />
        <span style={{ width: 38, height: 38, borderRadius: '50%', padding: 2, background: snapYellow, flex: 'none' }}>
          <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: `1.5px solid ${bg}` }}>
            <Avatar src={s.contact.avatar} name={s.contact.name} size={30} bg="#c4c4c4" />
          </span>
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 15.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} placeholder="name" />
          </div>
          <div style={{ fontSize: 11.5, color: sub, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#ff7a00' }}><Icon name="heartFill" size={11} style={{ color: '#ff7a00' }} /></span>
            <InlineText value={s.contact.sub || 'Best Friends'} onChange={(v) => onUpdate((d) => { d.contact.sub = v; })} placeholder="Best Friends" />
          </div>
        </div>
        <Icon name="phone" size={20} />
        <Icon name="video" size={22} style={{ marginLeft: 6 }} />
      </div>
      {/* pesan Snapchat */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '12px 12px 6px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {s.messages.map((m) => {
          const mine = m.side === 'out';
          return (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth: '78%', background: mine ? snapBlue : inBg, color: mine ? '#ffffff' : inFg, borderRadius: 22, padding: m.kind === 'photo' ? 3 : '10px 15px', fontSize: s.display.fontSize || 15, lineHeight: 1.35 }}>
                {m.kind === 'photo' ? (
                  m.image
                    ? <img src={m.image} alt="" style={{ display: 'block', width: 180, borderRadius: 19 }} />
                    : <div style={{ width: 180, height: 120, borderRadius: 19, background: mine ? 'rgba(255,255,255,.25)' : 'rgba(120,120,128,.2)', display: 'grid', placeItems: 'center' }}><Icon name="image" size={26} /></div>
                ) : (
                  <InlineText value={m.text} onChange={(v) => onUpdate((d) => { const mm = d.messages.find((x) => x.id === m.id); if (mm) mm.text = v; })} multiline placeholder="chat" />
                )}
              </div>
              {mine && <span style={{ fontSize: 10.5, color: sub, marginTop: 3, paddingRight: 6 }}>Delivered</span>}
            </div>
          );
        })}
      </div>
      {/* komposer Snapchat: kamera kuning kiri, pill "Send a chat", stiker & plus kanan */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '6px 12px 22px' }}>
        <span style={{ width: 40, height: 40, borderRadius: '50%', background: snapYellow, color: '#111', display: 'grid', placeItems: 'center', flex: 'none' }}>
          <Icon name="camera" size={21} />
        </span>
        <div style={{ flex: 1, height: 40, borderRadius: 20, background: dark ? '#1c1c1e' : '#f4f4f4', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 14, color: sub }}>
          <InlineText value={s.composerText ?? ''} onChange={(v) => onUpdate((d) => { d.composerText = v; })} onEnter={sendSnap} placeholder="Send a chat" />
        </div>
        <span style={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', color: dark ? '#8e8e93' : '#6e6e73' }}><Icon name="sticker" size={21} /></span>
        <span onClick={sendSnap} style={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', color: (s.composerText ?? '').trim() ? snapBlue : (dark ? '#8e8e93' : '#6e6e73'), cursor: 'pointer' }}><Icon name={(s.composerText ?? '').trim() ? 'send' : 'plus'} size={21} /></span>
      </div>
    </div>
  );
}

/** Story Snapchat (Snap viewer): foto penuh, caption di atas kiri, footer "Send Chat" + "My Story". */
export function SnapStoryScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const st = s.story;
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        {st.photo ? <img src={st.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#1f1f24 0%,#4a3b2a 55%,#8a6a3a 100%)', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.2)' }}><Icon name="image" size={54} /></div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,.45),transparent 22%,transparent 70%,rgba(0,0,0,.55))' }} />
      </div>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      {/* progress bar */}
      <div style={{ position: 'relative', margin: '0 10px', height: 2.5, borderRadius: 3, background: 'rgba(255,255,255,.3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min(100, Math.max(0, (st.progress + 1) * 34))}%`, background: '#fff', borderRadius: 3 }} />
      </div>
      {/* header snap: avatar, nama, waktu, ikon */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 9, padding: '10px 12px 0' }}>
        <Avatar src={s.contact.avatar} name={s.contact.name} size={36} bg="#c4c4c4" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14.5, fontWeight: 800 }}><InlineText value={s.contact.name} onChange={(v) => onUpdate((d) => { d.contact.name = v; })} /></div>
          <div style={{ fontSize: 11.5, opacity: .75 }}><InlineText value={st.time || 'Just now'} onChange={(v) => onUpdate((d) => { d.story.time = v; })} /></div>
        </div>
        <Icon name="more" size={21} />
      </div>
      {/* caption */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 26px' }}>
        <div style={{ fontSize: 20, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, textShadow: '0 1px 6px rgba(0,0,0,.6)', background: 'rgba(0,0,0,.28)', borderRadius: 8, padding: '6px 12px' }}>
          <InlineText value={st.caption} onChange={(v) => onUpdate((d) => { d.story.caption = v; })} multiline placeholder="Caption" />
        </div>
      </div>
      {/* footer: Send Chat + My Story */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '0 14px' }}>
          <div style={{ flex: 1, height: 42, borderRadius: 21, background: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontSize: 14, fontWeight: 700 }}>
            <Icon name="comment" size={17} /> Send Chat
          </div>
          <span style={{ width: 42, height: 42, borderRadius: '50%', background: '#fffc00', color: '#111', display: 'grid', placeItems: 'center' }}><Icon name="camera" size={20} /></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, opacity: .85 }}>
          <Icon name="eye" size={14} /> <span>My Story</span>
        </div>
      </div>
    </div>
  );
}

/** Profile Snapchat: header Profile, avatar besar dengan cincin kuning, nama + username, statistik Snap Score / streak, tombol. */
export function SnapProfileScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const p = s.profile;
  const setProfile = (k: keyof Scene['profile'], v: string | number | boolean) => onUpdate((d) => { (d.profile as Record<string, unknown>)[k] = v; });
  const { dark } = c;
  const fg = dark ? '#ffffff' : '#111111';
  const sub = dark ? '#8e8e93' : '#6e6e73';
  const bg = dark ? '#000000' : '#ffffff';
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      {/* header Snapchat Profile */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '2px 16px 8px' }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: dark ? '#1c1c1e' : '#f4f4f4', display: 'grid', placeItems: 'center' }}><Icon name="settings" size={18} /></span>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 16.5, fontWeight: 800 }}>Profile</div>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(15,173,255,.14)', color: '#0fadff', display: 'grid', placeItems: 'center' }}><Icon name="user" size={18} /></span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* avatar besar dengan cincin kuning + tombol tambah */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 10 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ display: 'block', width: 148, height: 148, borderRadius: '50%', padding: 4, background: '#fffc00' }}>
              <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: `3px solid ${bg}` }}>
                <Avatar src={p.avatar} name={p.name} size={134} bg="#c4c4c4" />
              </span>
            </span>
            <span style={{ position: 'absolute', bottom: 4, right: 2, width: 38, height: 38, borderRadius: '50%', background: '#fffc00', color: '#111', display: 'grid', placeItems: 'center', border: `3px solid ${bg}` }}>
              <Icon name="plus" size={19} strokeWidth={2.6} />
            </span>
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, marginTop: 12 }}><InlineText value={p.name} onChange={(v) => setProfile('name', v)} /></div>
          <div style={{ fontSize: 14, color: sub, marginTop: 1 }}><InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} placeholder="username" /></div>
          {/* statistik: Snap Score + streak */}
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            {[['Snap Score', String(p.posts || 12480)], ['Best Friends', '12'], ['Streak', '64']].map(([lb, val]) => (
              <div key={lb} style={{ minWidth: 100, padding: '8px 12px', borderRadius: 16, background: dark ? '#1c1c1e' : '#f4f4f4', textAlign: 'center' }}>
                <div style={{ fontSize: 15, fontWeight: 800 }}>{val}</div>
                <div style={{ fontSize: 11, color: sub }}>{lb}</div>
              </div>
            ))}
          </div>
          {/* bio */}
          <div style={{ padding: '14px 26px 0', fontSize: 13.5, textAlign: 'center', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
            <InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />
          </div>
        </div>
        {/* baris aksi Snapchat */}
        <div style={{ margin: '16px 0 0', borderTop: `1px solid ${c.border}` }}>
          {[['grid', 'My Snaps'], ['users', 'My Friends'], ['bookmark', 'Saved in Chat'], ['heart', 'Shared Stories']].map(([ic, lb], i) => (
            <div key={lb} className="fk-row" style={{ justifyContent: 'space-between', padding: '13px 18px', borderBottom: `1px solid ${c.border}`, fontSize: 14.5, fontWeight: 600 }}>
              <span className="fk-row" style={{ gap: 12 }}><Icon name={ic} size={19} />{lb}</span>
              {i === 3 && s.contacts.slice(0, 3).map((ct, j) => (
                <span key={ct.id} style={{ width: 26, height: 26, borderRadius: '50%', overflow: 'hidden', marginLeft: j ? -10 : 0, border: `2px solid ${bg}` }}>
                  <Avatar src={ct.avatar} name={ct.name} size={22} bg="#c4c4c4" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* tab bar Snapchat: Map, Chat, Camera, Spotlight, Profile */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '6px 0 22px', borderTop: `1px solid ${c.border}` }}>
        {[['pin', 'Map'], ['comment', 'Chat'], ['camera', ''], ['play', 'Spotlight'], ['user', 'Profile']].map(([ic, lb], i) => (
          <span key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 9.5, fontWeight: 600, color: i === 4 ? fg : sub, opacity: i === 4 ? 1 : .8 }}>
            {i === 2 ? (
              <span style={{ width: 50, height: 34, borderRadius: 17, background: '#fffc00', color: '#111', display: 'grid', placeItems: 'center', border: `2px solid ${fg}` }}><Icon name="camera" size={21} /></span>
            ) : (
              <>
                {i === 4 ? (
                  <span style={{ width: 30, height: 30, borderRadius: '50%', overflow: 'hidden', border: '2px solid #fffc00', display: 'block' }}>
                    <Avatar src={p.avatar} name={p.name} size={26} bg="#c4c4c4" />
                  </span>
                ) : (
                  <Icon name={ic} size={22} />
                )}
                <span>{lb}</span>
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Profile Telegram (Info kontak): avatar tengah, nama + status, @username, nomor telepon, Bio, baris aksi Telegram. */
export function TelegramProfileScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const go = useGo();
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const p = s.profile;
  const setProfile = (k: keyof Scene['profile'], v: string | number | boolean) => onUpdate((d) => { (d.profile as Record<string, unknown>)[k] = v; });
  const { dark } = c;
  const fg = dark ? '#ffffff' : '#111111';
  const sub = dark ? '#7d8e9b' : '#707579';
  const accent = dark ? '#64b5ef' : TG_BLUE;
  const bg = dark ? '#17212b' : '#ffffff';
  const page = dark ? '#0e1621' : '#8dbfd1';
  const card = dark ? '#17212b' : '#ffffff';
  return (
    <div className="screen" style={{ background: page, color: fg }}>
      <div style={{ background: bg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        {/* header Telegram: back + judul "Info" + ikon edit */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 14px 10px' }}>
          <Icon name="back" size={24} onClick={() => go?.('inbox')} style={{ color: accent, cursor: go ? 'pointer' : undefined }} />
          <div style={{ flex: 1, fontSize: 17, fontWeight: 700 }}>Info</div>
          <Icon name="edit" size={20} style={{ color: accent }} />
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* kartu avatar + nama */}
        <div style={{ background: card, textAlign: 'center', padding: '18px 20px 14px' }}>
          <div style={{ width: 110, height: 110, margin: '0 auto', borderRadius: '50%', overflow: 'hidden', background: c.t.brand, display: 'grid', placeItems: 'center' }}>
            {p.avatar ? <img src={p.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40, color: '#fff' }}>{(p.name || '?').slice(0, 1)}</span>}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <InlineText value={p.name} onChange={(v) => setProfile('name', v)} /> {p.verified && <Verified size={15} color={accent} />}
          </div>
          <div style={{ fontSize: 13, color: sub, marginTop: 2 }}>last seen recently</div>
        </div>
        {/* kartu info kontak Telegram */}
        <div style={{ background: card, marginTop: 8, padding: '4px 16px' }}>
          {[
            ['Name', p.name],
            ['Username', p.handle],
            ['Phone', s.contact.handle && s.contact.handle.trim().startsWith('+') ? s.contact.handle : '+62 812 3456 7890'],
            ['Bio', p.bio],
          ].map(([lb, val], i) => (
            <div key={lb} style={{ padding: '10px 0', borderTop: i === 0 ? 'none' : `1px solid ${c.border}` }}>
              <div style={{ fontSize: 12, color: accent, fontWeight: 600 }}>{lb}</div>
              <div style={{ fontSize: 14.5, marginTop: 1, color: fg, whiteSpace: 'pre-wrap' }}>{lb === 'Name' ? <InlineText value={String(val)} onChange={(v) => setProfile('name', v)} /> : lb === 'Username' ? <InlineText value={String(val)} onChange={(v) => setProfile('handle', v)} /> : lb === 'Bio' ? <InlineText value={String(val)} onChange={(v) => setProfile('bio', v)} multiline /> : val}</div>
            </div>
          ))}
        </div>
        {/* baris pengaturan Telegram */}
        <div style={{ background: card, marginTop: 8 }}>
          {[['bell', 'Notifications', 'On'], ['lock', 'Privacy and Security', ''], ['folder', 'Shared Media', '128']].map(([ic, lb, val], i) => (
            <div key={lb} className="fk-row" style={{ gap: 14, padding: '13px 16px', borderTop: i === 0 ? 'none' : `1px solid ${c.border}`, fontSize: 14.5 }}>
              <Icon name={ic} size={20} style={{ color: sub }} />
              <span style={{ flex: 1 }}>{lb}</span>
              <span style={{ color: sub, fontSize: 13 }}>{val}</span>
            </div>
          ))}
        </div>
        {/* tombol aksi Telegram */}
        <div style={{ background: card, marginTop: 8 }}>
          {[['comment', 'Send Message', accent], ['phone', 'Call', accent], ['lock', 'Block User', dark ? '#f15c6d' : '#d9453d']].map(([ic, lb, col], i) => (
            <div key={lb} className="fk-row" style={{ gap: 14, padding: '13px 16px', borderTop: i === 0 ? 'none' : `1px solid ${c.border}`, fontSize: 14.5, color: col, fontWeight: 600 }}>
              <Icon name={ic} size={19} style={{ color: col }} />
              <span>{lb}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Inbox Telegram: daftar Chats dengan pencarian, folder (All/Unread/Channels), badge unread biru, tab bar bawah. */
export function TelegramChatsScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const { dark } = c;
  const accent = dark ? '#64b5ef' : TG_BLUE;
  const bg = dark ? '#0e1621' : '#ffffff';
  const sub = dark ? '#7d8e9b' : '#707579';
  const unreadBg = dark ? '#3390ec' : '#3390ec';
  return (
    <div className="screen" style={{ background: bg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={c.headerText} />
      {/* header Telegram: hamburger + judul Chats + ikon pencarian */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 12, padding: '4px 14px 10px', background: bg }}>
        <Icon name="menu" size={22} style={{ color: sub }} />
        <div style={{ flex: 1, fontSize: 19, fontWeight: 800 }}>Chats</div>
        <Icon name="search" size={21} style={{ color: sub }} />
      </div>
      {/* folder Telegram */}
      <div style={{ flex: 'none', display: 'flex', gap: 18, padding: '0 14px 8px', fontSize: 13.5, color: sub, borderBottom: `1px solid ${c.border}` }}>
        {['All chats', 'Personal', 'Channels', 'Archive'].map((f, i) => (
          <span key={f} style={i === 0 ? { color: accent, fontWeight: 800, borderBottom: `2px solid ${accent}`, paddingBottom: 5, marginBottom: -9 } : { fontWeight: 600 }}>{f}</span>
        ))}
      </div>
      {/* daftar chat */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {s.inbox.map((it) => (
          <div key={it.id} className="fk-row" style={{ gap: 11, padding: '8px 12px' }}>
            <span style={{ position: 'relative', flex: 'none' }}>
              <Avatar src={it.avatar} name={it.name} size={50} bg="#a9b8c0" />
              {it.online && <span style={{ position: 'absolute', right: 0, bottom: 0, width: 13, height: 13, borderRadius: '50%', background: '#4dcd5e', border: `2px solid ${bg}` }} />}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.name}</span>
                {it.verified && <Verified size={13} color={accent} />}
                {it.muted && <Icon name="mute" size={13} style={{ color: sub }} />}
              </div>
              <div style={{ fontSize: 13.5, color: sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>{it.preview}</div>
            </div>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <span style={{ fontSize: 11.5, color: sub }}>{it.time}</span>
              {it.unread ? <span style={{ minWidth: 20, height: 20, borderRadius: 10, background: unreadBg, color: '#fff', fontSize: 11.5, fontWeight: 700, display: 'grid', placeItems: 'center', padding: '0 5px' }}>{it.unread}</span> : it.muted ? <Icon name="mute" size={14} style={{ color: sub }} /> : null}
            </div>
          </div>
        ))}
      </div>
      {/* tab bar Telegram: Contacts, Calls, Chats, Settings */}
      <div style={{ flex: 'none', position: 'relative', display: 'flex', justifyContent: 'space-around', padding: '7px 0 20px', borderTop: `1px solid ${c.border}` }}>
        {[['user', 'Contacts'], ['phone', 'Calls'], ['comment', 'Chats'], ['settings', 'Settings']].map(([ic, lb], i) => (
          <span key={lb} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 9.5, fontWeight: 600, color: i === 2 ? accent : sub }}>
            <Icon name={ic} size={21} />
            {lb}
          </span>
        ))}
        <span style={{ position: 'absolute', right: 14, bottom: 44, width: 50, height: 50, borderRadius: '50%', background: accent, color: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 4px 10px rgba(0,0,0,.25)' }}>
          <Icon name="compose" size={22} />
        </span>
      </div>
    </div>
  );
}

/** Channel Telegram: header channel + jumlah subscriber, postingan dengan views + reactions, footer Unmute. */
export function TelegramChannelScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const go = useGo();
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const ch = s.channel;
  const { dark } = c;
  const accent = dark ? '#64b5ef' : TG_BLUE;
  const bg = dark ? '#0e1621' : '#c7d6e0';
  const card = dark ? '#17212b' : '#ffffff';
  const sub = dark ? '#7d8e9b' : '#707579';
  const meta = dark ? '#6d7f8c' : '#a0acb6';
  return (
    <div className="screen" style={{ background: bg, color: c.headerText }}>
      <PhoneStatusBar c={c} iconColor={dark ? '#fff' : '#111'} />
      {/* header channel: back, avatar, nama + subscriber, search & menu */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 9, padding: '4px 10px 9px', background: card, boxShadow: '0 1px 0 rgba(0,0,0,.08)' }}>
        <Icon name="back" size={24} onClick={() => go?.('inbox')} style={{ color: accent, cursor: go ? 'pointer' : undefined }} />
        <Avatar src={s.contact.avatar} name={ch.name} size={38} bg={c.t.brand} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <InlineText value={ch.name} onChange={(v) => onUpdate((d) => { d.channel.name = v; })} placeholder="channel" />
            {s.contact.verified && <Verified size={13} color={accent} />}
          </div>
          <div style={{ fontSize: 12, color: sub }}><InlineText value={ch.subscribers} onChange={(v) => onUpdate((d) => { d.channel.subscribers = v; })} placeholder="12.4K subscribers" /></div>
        </div>
        <Icon name="search" size={21} style={{ color: accent }} />
        <Icon name="more" size={22} style={{ color: accent, marginLeft: 6 }} />
      </div>
      {/* bar pesan tersemat (pinned) seperti Telegram asli */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px', background: card, borderBottom: '1px solid rgba(0,0,0,.06)' }}>
        <span style={{ width: 2.5, height: 26, borderRadius: 2, background: accent, flex: 'none' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: accent }}>Pinned Message</div>
          <div style={{ fontSize: 11.5, color: sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch.bio}</div>
        </div>
      </div>
      {/* postingan channel */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '10px 10px 6px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ch.posts.map((p) => (
          <div key={p.id} style={{ background: card, borderRadius: 14, padding: '10px 12px 8px', boxShadow: '0 1px 2px rgba(0,0,0,.1)' }}>
            {p.image && <img src={p.image} alt="" style={{ display: 'block', width: '100%', borderRadius: 10, marginBottom: 8 }} />}
            <div style={{ fontSize: 14.5, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
              <InlineText value={p.text} onChange={(v) => onUpdate((d) => { const pp = d.channel.posts.find((x) => x.id === p.id); if (pp) pp.text = v; })} multiline placeholder="post" />
            </div>
            {/* chip reaksi biru khas channel Telegram */}
            {p.reactions && (
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 24, padding: '0 9px', borderRadius: 99, background: dark ? 'rgba(100,181,239,.16)' : 'rgba(51,144,236,.12)', color: accent, fontSize: 12.5, fontWeight: 600 }}>
                  <InlineText value={p.reactions} onChange={(v) => onUpdate((d) => { const pp = d.channel.posts.find((x) => x.id === p.id); if (pp) pp.reactions = v; })} />
                </span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 11.5, color: meta }}>
              <InlineText value={p.views} onChange={(v) => onUpdate((d) => { const pp = d.channel.posts.find((x) => x.id === p.id); if (pp) pp.views = v; })} />
              <Icon name="eye" size={13} />
              <span style={{ marginLeft: 4 }}>{p.time}</span>
            </div>
          </div>
        ))}
      </div>
      {/* footer channel Telegram asli: bilah Mute/Unmute dengan ikon speaker */}
      <div style={{ flex: 'none', padding: '8px 12px 22px' }}>
        <div style={{ height: 44, borderRadius: 12, background: card, boxShadow: '0 1px 2px rgba(0,0,0,.12)', color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 14.5, fontWeight: 700 }}>
          <Icon name="mute" size={19} /> Unmute
        </div>
      </div>
    </div>
  );
}
