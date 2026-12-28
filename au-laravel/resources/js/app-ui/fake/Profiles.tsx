import { useContext, useRef } from 'react';
import type { Scene } from './data';
import { ctxOf, Avatar, Verified, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx, useEditable } from './Inline';

/* ------------------------------------------------------------------ */
/* Profile screen — tampilan berbeda per platform                      */
/* ------------------------------------------------------------------ */

function Stat({ n, label, color, size = 15, onEdit }: { n: string | number; label: string; color?: string; size?: number; onEdit?: (v: string) => void }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 54 }}>
      <div style={{ fontSize: size, fontWeight: 700, color, lineHeight: 1.15 }}>
        {onEdit ? <InlineText value={String(n)} onChange={onEdit} style={{ display: 'inline-block' }} placeholder="0" /> : n}
      </div>
      <div style={{ fontSize: 11, opacity: .6, marginTop: 1 }}>{label}</div>
    </div>
  );
}

function Grid({ n = 12, cols = 3, radius = 0, images }: { n?: number; cols?: number; radius?: number; images?: string[] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 2, marginTop: 6 }}>
      {Array.from({ length: n }).map((_, i) => {
        const img = images?.[i];
        return (
          <i key={i} style={{
            display: 'block', aspectRatio: '1/1', borderRadius: radius, overflow: 'hidden',
            background: `linear-gradient(${120 + i * 24}deg, hsl(${(i * 37 + 20) % 360} 34% 70%), hsl(${(i * 37 + 60) % 360} 34% 46%))`,
          }}>
            {img ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
          </i>
        );
      })}
    </div>
  );
}

export function AppProfileScreen({ s }: { s: Scene }) {
  const c = ctxOf(s), p = s.profile, t = c.t;
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const setProfileAvatar = (v?: string) => onUpdate((d) => { d.profile.avatar = v; });
  const setContactAvatar = (v?: string) => onUpdate((d) => { d.contact.avatar = v; });
  const setProfile = (k: 'name' | 'handle' | 'bio' | 'link' | 'followers' | 'following' | 'posts', v: string) => onUpdate((d) => { (d.profile as unknown as Record<string, string>)[k] = v; });
  const fg = c.headerText;
  const bg = c.chatBg;
  const accent = c.accent;

  /* ---------------- Instagram ---------------- */
  if (t.id === 'instagram') {
    return (
      <div className="screen" style={{ background: bg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 4 }}>
          <div style={{ fontSize: 17, fontWeight: 700, flex: 1 }}>{<InlineText value={p.handle.replace(/^@/, '')} onChange={(v) => setProfile('handle', '@' + v.replace(/^@/, ''))} />} {p.verified && <Verified size={13} />}</div>
          <Icon name="plus" size={21} /><Icon name="menu" size={22} style={{ marginLeft: 12 }} />
        </div>
        <div className="scroll">
          <div className="fk-row" style={{ padding: '8px 16px 0', alignItems: 'center', gap: 18 }}>
            <div style={{ position: 'relative' }}>
              <Avatar src={p.avatar} name={p.name} size={78} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} />
              <span style={{ position: 'absolute', right: -2, bottom: -4, width: 22, height: 22, borderRadius: '50%', background: accent, color: '#fff', display: 'grid', placeItems: 'center', border: `2px solid ${bg}` }}><Icon name="plus" size={13} strokeWidth={2.4} /></span>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-around' }}>
              <Stat n={p.posts} label="posts" color={fg} onEdit={(v) => setProfile('posts', v)} />
              <Stat n={p.followers} label="followers" color={fg} onEdit={(v) => setProfile('followers', v)} />
              <Stat n={p.following} label="following" color={fg} onEdit={(v) => setProfile('following', v)} />
            </div>
          </div>
          <div style={{ padding: '12px 16px 0', fontSize: 13, lineHeight: 1.4 }}>
            <b style={{ fontSize: 13.5 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />}</b>
            <div style={{ whiteSpace: 'pre-wrap', opacity: .92 }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
            {p.link && <div style={{ color: accent, fontWeight: 600, marginTop: 3 }}>{<InlineText value={p.link} onChange={(v) => setProfile('link', v)} />}</div>}
          </div>
          <div className="fk-row" style={{ gap: 6, padding: '12px 16px 0' }}>
            <div style={{ flex: 1, height: 32, borderRadius: 9, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Following</div>
            <div style={{ flex: 1, height: 32, borderRadius: 9, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Message</div>
            <div style={{ width: 34, height: 32, borderRadius: 9, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center' }}><Icon name="user" size={15} /></div>
          </div>
          <div style={{ display: 'flex', padding: '14px 16px 0', gap: 12, overflow: 'hidden' }}>
            {(p.highlights || []).slice(0, 5).map((h, i) => (
              <div key={h.id} style={{ textAlign: 'center', fontSize: 10.5, flex: 'none' }}>
                <div style={{ width: 58, height: 58, borderRadius: '50%', border: `1px solid ${c.border}`, padding: 2, background: bg }}>
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: `linear-gradient(140deg, hsl(${i * 90 + 20} 40% 70%), hsl(${i * 90 + 50} 40% 50%))`, display: 'grid', placeItems: 'center', color: '#fff' }}>
                    {h.image ? <img src={h.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Icon name={i === 0 ? 'plus' : 'image'} size={i === 0 ? 18 : 20} />}
                  </div>
                </div>
                <div style={{ marginTop: 4, opacity: .85, maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 14, borderTop: `1px solid ${c.border}`, fontSize: 12.5, fontWeight: 600 }}>
            {['home', 'grid', 'video', 'user'].map((ic, i) => (
              <div key={ic} style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '9px 0 7px', borderBottom: i === 1 ? `2px solid ${fg}` : '2px solid transparent', opacity: i === 1 ? 1 : .45 }}>
                <Icon name={ic} size={20} />
              </div>
            ))}
          </div>
          <Grid n={12} cols={3} images={p.grid} />
        </div>
        <div className="tabbar" style={{ color: fg, borderColor: c.border }}>
          {['home', 'search', 'video', 'heart', 'user'].map((n, i) => (
            <span key={n} className={`tab ${i === 4 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- TikTok ---------------- */
  if (t.id === 'tiktok') {
    return (
      <div className="screen" style={{ background: bg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
          <Icon name="back" size={22} />
          <div style={{ flex: 1 }} />
          <Icon name="search" size={20} /><Icon name="more" size={21} style={{ marginLeft: 12 }} />
        </div>
        <div className="scroll">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 16px 0' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={14} color={accent} />}</div>
              <div style={{ fontSize: 12, opacity: .65 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />}</div>
              <div className="fk-row" style={{ gap: 18, marginTop: 10 }}>
                <Stat n={p.following} label="Following" size={15} onEdit={(v) => setProfile('following', v)} />
                <Stat n={p.followers} label="Followers" size={15} onEdit={(v) => setProfile('followers', v)} />
                <Stat n={p.posts} label="Likes" size={15} onEdit={(v) => setProfile('posts', v)} />
              </div>
            </div>
            <Avatar src={p.avatar} name={p.name} size={78} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} />
          </div>
          <div className="fk-row" style={{ gap: 6, padding: '12px 16px 0' }}>
            <div style={{ flex: 1, height: 34, borderRadius: 8, background: accent, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>Follow</div>
            <div style={{ flex: 1, height: 34, borderRadius: 8, background: 'rgba(120,120,128,.18)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 600 }}>Message</div>
            <div style={{ width: 36, height: 34, borderRadius: 8, background: 'rgba(120,120,128,.18)', display: 'grid', placeItems: 'center' }}><Icon name="down" size={15} /></div>
          </div>
          <div style={{ padding: '12px 16px 0', fontSize: 12.5, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
            {<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}
            <div style={{ marginTop: 5, fontSize: 12, opacity: .75, display: 'flex', alignItems: 'center', gap: 5 }}><Icon name="music" size={12} /> {<InlineText value={p.link || ''} onChange={(v) => setProfile('link', v)} placeholder="original sound" />}</div>
          </div>
          <div style={{ display: 'flex', marginTop: 12, borderBottom: `1px solid ${c.border}` }}>
            {['grid', 'repost', 'bookmark'].map((ic, i) => (
              <div key={ic} style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '9px 0 8px', borderBottom: i === 0 ? `2px solid ${fg}` : '2px solid transparent', opacity: i === 0 ? 1 : .4 }}><Icon name={ic} size={19} /></div>
            ))}
          </div>
          <Grid n={12} cols={3} images={p.grid} />
        </div>
        <div className="tabbar" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.12)', background: '#121212' }}>
          {[['home', 'Home'], ['users', 'Friends'], ['plus', ''], ['bell', 'Inbox'], ['user', 'Profile']].map(([ic, lb], i) => (
            <span key={ic} className={`tab ${i === 4 ? 'on' : ''}`}>
              {ic === 'plus'
                ? <span style={{ width: 42, height: 28, borderRadius: 8, background: '#fe2c55', display: 'grid', placeItems: 'center', color: '#fff' }}><Icon name="plus" size={18} strokeWidth={2.4} /></span>
                : <><Icon name={ic} size={21} /><span style={{ color: '#fff' }}>{lb}</span></>}
            </span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- X ---------------- */
  if (t.id === 'x') {
    return (
      <div className="screen" style={{ background: bg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        {/* header X: back + handle + ikon pencarian & titik tiga */}
        <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
          <Icon name="back" size={22} />
          <div style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
            <div style={{ fontSize: 15.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {p.name}
              {p.verified && <Verified size={14} />}
              {p.isPrivate && <Icon name="lock" size={13} />}
            </div>
            <div style={{ fontSize: 11.5, opacity: .55, marginTop: -1 }}>{p.posts} posts</div>
          </div>
          <Icon name="search" size={20} /><Icon name="more" size={21} style={{ marginLeft: 12 }} />
        </div>
        <div className="scroll">
          {/* banner */}
          <div style={{ height: 100, background: p.banner ? `url(${p.banner}) center/cover` : 'linear-gradient(120deg,#2f3542,#5b6474 60%,#c3a37a)' }} />
          {/* avatar, tombol Edit profile / Follow, ikon notif */}
          <div style={{ padding: '0 16px', marginTop: -40, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ border: `4px solid ${bg}`, borderRadius: '50%', boxSizing: 'content-box' }}>
              <Avatar src={p.avatar} name={p.name} size={72} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center' }}><Icon name="bell" size={16} /></span>
              <span style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center' }}><Icon name="more" size={16} /></span>
              <div style={{ height: 32, padding: '0 14px', borderRadius: 99, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>Edit profile</div>
            </div>
          </div>
          <div style={{ padding: '10px 16px 0' }}>
            <div style={{ fontSize: 16.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
              {<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={15} />}
              {p.isPrivate && <Icon name="lock" size={14} />}
            </div>
            <div style={{ fontSize: 13, opacity: .55 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />}</div>
            <div style={{ fontSize: 13.5, lineHeight: 1.42, marginTop: 8, whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
            {p.link && <div className="fk-row" style={{ gap: 6, fontSize: 12.5, marginTop: 8 }}><Icon name="external" size={14} style={{ color: accent }} /> <span style={{ color: accent }}>{<InlineText value={p.link} onChange={(v) => setProfile('link', v)} />}</span></div>}
            <div className="fk-row" style={{ gap: 6, fontSize: 12, marginTop: 8, opacity: .6 }}><Icon name="file" size={13} /> Joined December 2021</div>
            <div className="fk-row" style={{ gap: 18, marginTop: 10, fontSize: 13 }}>
              <span><b>{<InlineText value={p.following} onChange={(v) => setProfile('following', v)} />}</b> <span style={{ opacity: .55 }}>Following</span></span>
              <span><b>{<InlineText value={p.followers} onChange={(v) => setProfile('followers', v)} />}</b> <span style={{ opacity: .55 }}>Followers</span></span>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 12, borderBottom: `1px solid ${c.border}`, fontSize: 13 }}>
            {['Posts', 'Replies', 'Highlights', 'Media', 'Likes'].map((x, i) => (
              <div key={x} style={{ flex: 1, textAlign: 'center', padding: '9px 0 8px', fontWeight: i === 0 ? 700 : 500, opacity: i === 0 ? 1 : .55, borderBottom: i === 0 ? `2px solid ${accent}` : '2px solid transparent', whiteSpace: 'nowrap' }}>{x}</div>
            ))}
          </div>
          {p.isPrivate ? (
            /* akun X private: postingan dilindungi */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '42px 34px 0', gap: 8 }}>
              <Icon name="lock" size={34} />
              <div style={{ fontSize: 15, fontWeight: 800 }}>These posts are protected</div>
              <div style={{ fontSize: 13, opacity: .6, lineHeight: 1.42 }}>
                Only approved followers can see {p.handle || '@user'}'s posts. To view them, follow {p.name}.
              </div>
            </div>
          ) : (
            s.feed.slice(0, 2).map((it) => (
              <div key={it.id} style={{ padding: '12px 16px', borderBottom: `1px solid ${c.border}` }}>
                <div className="fk-row" style={{ alignItems: 'flex-start', gap: 10 }}>
                  <Avatar src={it.avatar || p.avatar} name={it.name} size={36} bg={c.t.brand} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <b>{it.name}</b> {p.verified && <Verified size={12} />}
                      <span style={{ opacity: .5 }}>{it.handle} · {it.time}</span>
                      <span style={{ marginLeft: 'auto', opacity: .5 }}><Icon name="more" size={15} /></span>
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.42, marginTop: 2 }}>{it.text}</div>
                    <div className="fk-row" style={{ gap: 26, marginTop: 8, fontSize: 11.5, opacity: .55 }}>
                      <span className="fk-row" style={{ gap: 5 }}><Icon name="comment" size={15} /> {it.comments}</span>
                      <span className="fk-row" style={{ gap: 5 }}><Icon name="repost" size={15} /> 12</span>
                      <span className="fk-row" style={{ gap: 5 }}><Icon name="heart" size={15} /> {it.likes}</span>
                      <span className="fk-row" style={{ gap: 5 }}><Icon name="share" size={15} /></span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="tabbar" style={{ color: fg, borderColor: c.border }}>
          {['home', 'search', 'bell', 'send'].map((n, i) => (
            <span key={n} className={`tab ${i === 3 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- YouTube ---------------- */
  if (t.id === 'youtube') {
    return (
      <div className="screen" style={{ background: bg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ height: 92, background: 'linear-gradient(120deg,#242424,#4a4a4a)' }} />
        <div className="scroll" style={{ marginTop: -30 }}>
          <div style={{ padding: '0 16px', display: 'flex', alignItems: 'flex-end', gap: 12 }}>
            <div style={{ border: `3px solid ${bg}`, borderRadius: '50%' }}><Avatar src={p.avatar} name={p.name} size={66} bg="#ff0000" /></div>
          </div>
          <div style={{ padding: '10px 16px 0' }}>
            <div style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={15} color="#a0a0a0" />}</div>
            <div style={{ fontSize: 12.5, opacity: .6, marginTop: 1 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />} · {<InlineText value={p.followers} onChange={(v) => setProfile('followers', v)} />} subscribers · {<InlineText value={p.posts} onChange={(v) => setProfile('posts', v)} />} videos</div>
            <div style={{ fontSize: 12.5, opacity: .8, marginTop: 6, whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
            <div className="fk-row" style={{ gap: 6, marginTop: 10 }}>
              <div style={{ flex: 1, height: 32, borderRadius: 99, background: fg, color: bg, display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>Subscribe</div>
              <div style={{ flex: 1, height: 32, borderRadius: 99, background: 'rgba(120,120,128,.18)', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Join</div>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 12, borderBottom: `1px solid ${c.border}`, fontSize: 12.5, fontWeight: 600 }}>
            {['Home', 'Videos', 'Shorts', 'Playlists'].map((x, i) => (
              <div key={x} style={{ padding: '8px 14px', borderBottom: i === 1 ? `2px solid ${fg}` : '2px solid transparent', opacity: i === 1 ? 1 : .55 }}>{x}</div>
            ))}
          </div>
          {s.feed.map((it) => (
            <div key={it.id} style={{ padding: '10px 0' }}>
              <div style={{ width: '100%', aspectRatio: '16/9', background: 'linear-gradient(140deg,#1e1e1e,#3b3b3b)', display: 'grid', placeItems: 'center', color: '#fff' }}><Icon name="play" size={30} /></div>
              <div style={{ padding: '8px 16px 0', fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{it.text}</div>
              <div style={{ padding: '3px 16px 0', fontSize: 11.5, opacity: .55 }}>{it.handle} · {it.likes}K views · {it.time} ago</div>
            </div>
          ))}
        </div>
        <div className="tabbar" style={{ color: fg, borderColor: c.border }}>
          {['home', 'video', 'plus', 'send', 'user'].map((n, i) => (
            <span key={n} className={`tab ${i === 4 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- Facebook ---------------- */
  if (t.id === 'facebook') {
    return (
      <div className="screen" style={{ background: c.dark ? '#18191a' : '#f0f2f5', color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div className="scroll">
          <div style={{ background: bg, paddingBottom: 12 }}>
            <div style={{ height: 100, background: p.banner ? `url(${p.banner}) center/cover` : 'linear-gradient(120deg,#3a4a66,#7b8aa6)' }} />
            <div style={{ padding: '0 14px', marginTop: -40, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div style={{ border: `3px solid ${bg}`, borderRadius: '50%' }}><Avatar src={p.avatar} name={p.name} size={84} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} /></div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                <div style={{ height: 30, padding: '0 12px', borderRadius: 8, background: '#1877f2', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>+ Add to story</div>
              </div>
            </div>
            <div style={{ padding: '10px 14px 0' }}>
              <div style={{ fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={15} color="#1877f2" />}</div>
              <div style={{ fontSize: 12.5, opacity: .6 }}>{<InlineText value={p.followers} onChange={(v) => setProfile('followers', v)} />} friends</div>
              <div style={{ fontSize: 12.5, opacity: .8, marginTop: 4, whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
            </div>
            <div className="fk-row" style={{ gap: 6, padding: '10px 14px 0' }}>
              <div style={{ flex: 1, height: 32, borderRadius: 8, background: '#1877f2', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>Add friend</div>
              <div style={{ flex: 1, height: 32, borderRadius: 8, background: c.dark ? '#3a3b3c' : '#e4e6eb', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 600 }}>Message</div>
            </div>
          </div>
          <div style={{ background: bg, marginTop: 8, padding: '0 0 4px' }}>
            <div style={{ display: 'flex', gap: 18, padding: '10px 14px', fontSize: 12.5, fontWeight: 600, borderBottom: `1px solid ${c.border}` }}>
              {['Posts', 'About', 'Friends', 'Photos'].map((x, i) => <span key={x} style={{ opacity: i === 0 ? 1 : .55 }}>{x}</span>)}
            </div>
            <div style={{ padding: '10px 14px 4px', fontSize: 12, fontWeight: 700, opacity: .6 }}>Posts</div>
            {s.feed.slice(0, 2).map((it) => (
              <div key={it.id} style={{ padding: '6px 0 12px', borderBottom: `1px solid ${c.border}` }}>
                <div className="fk-row" style={{ padding: '0 14px', alignItems: 'center' }}>
                  <Avatar src={it.avatar || p.avatar} name={it.name} size={34} bg={c.t.brand} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{it.name} {it.verified && <Verified size={11} />}</div>
                    <div style={{ fontSize: 11, opacity: .55 }}>{it.time} · <Icon name="user" size={10} /></div>
                  </div>
                </div>
                <div style={{ padding: '8px 14px 0', fontSize: 13.5, lineHeight: 1.4 }}>{it.text}</div>
                <div style={{ width: '100%', aspectRatio: '16/10', marginTop: 8, background: 'linear-gradient(140deg,#dfe6f5,#b9c8e8)' }} />
              </div>
            ))}
          </div>
        </div>
        <div className="tabbar" style={{ color: fg, borderColor: c.border, background: bg }}>
          {['home', 'video', 'users', 'bell', 'menu'].map((n, i) => (
            <span key={n} className={`tab ${i === 4 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- LinkedIn ---------------- */
  if (t.id === 'linkedin') {
    return (
      <div className="screen" style={{ background: bg, color: fg }}>
        <PhoneStatusBar c={c} iconColor={fg} />
        <div style={{ background: '#1d2226', color: '#fff', padding: '2px 14px 12px', marginTop: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>Profile</div>
        </div>
        <div className="scroll" style={{ background: c.dark ? '#1b1f23' : '#f4f2ee' }}>
          <div style={{ background: c.dark ? '#1d2226' : '#fff', margin: '0 0 8px' }}>
            <div style={{ height: 78, background: p.banner ? `url(${p.banner}) center/cover` : 'linear-gradient(120deg,#0a66c2,#4a8fd6)' }} />
            <div style={{ padding: '0 16px', marginTop: -34 }}>
              <div style={{ border: '3px solid #fff', borderRadius: '50%', width: 76, height: 76 }}><Avatar src={p.avatar} name={p.name} size={70} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} /></div>
            </div>
            <div style={{ padding: '8px 16px 12px' }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />}</div>
              <div style={{ fontSize: 12.5, opacity: .75, marginTop: 1 }}>{<InlineText value={p.bio.split('\n')[0]} onChange={(v) => setProfile('bio', v)} />}</div>
              <div style={{ fontSize: 12, opacity: .6, marginTop: 3 }}>{<InlineText value={p.link} onChange={(v) => setProfile('link', v)} />} · {<InlineText value={p.followers} onChange={(v) => setProfile('followers', v)} />} connections</div>
              <div className="fk-row" style={{ gap: 6, marginTop: 10 }}>
                <div style={{ flex: 1, height: 30, borderRadius: 99, background: '#0a66c2', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>+ Connect</div>
                <div style={{ flex: 1, height: 30, borderRadius: 99, border: '1px solid #0a66c2', color: '#0a66c2', display: 'grid', placeItems: 'center', fontSize: 12.5, fontWeight: 700 }}>Message</div>
              </div>
            </div>
            <div style={{ borderTop: `1px solid ${c.border}`, padding: '10px 16px', fontSize: 12.5, fontWeight: 600, display: 'flex', gap: 16 }}>
              {['Activity', 'Experience', 'Education', 'Skills'].map((x, i) => <span key={x} style={{ opacity: i === 0 ? 1 : .55 }}>{x}</span>)}
            </div>
          </div>
          <div style={{ background: c.dark ? '#1d2226' : '#fff', padding: '10px 16px 6px' }}>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: .7, marginBottom: 4 }}>Posts</div>
            {s.feed.map((it) => (
              <div key={it.id} style={{ padding: '8px 0', borderTop: `1px solid ${c.border}` }}>
                <div style={{ fontSize: 12.5, lineHeight: 1.42 }}>{it.text}</div>
                <div style={{ fontSize: 11.5, opacity: .55, marginTop: 4 }}>{it.likes} reactions · {it.comments} comments</div>
              </div>
            ))}
          </div>
        </div>
        <div className="tabbar" style={{ color: fg, borderColor: c.border }}>
          {['home', 'users', 'search', 'bell', 'user'].map((n, i) => (
            <span key={n} className={`tab ${i === 4 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- Spotify ---------------- */
  if (t.id === 'spotify') {
    return (
      <div className="screen" style={{ background: 'linear-gradient(180deg,#3b2a4a 0%,#121212 42%)', color: '#fff' }}>
        <PhoneStatusBar c={c} iconColor="#fff" />
        <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
          <Icon name="back" size={22} />
          <div style={{ flex: 1 }} />
          <Icon name="more" size={21} />
        </div>
        <div className="scroll">
          <div style={{ textAlign: 'center', padding: '14px 20px 0' }}>
            <div style={{ width: 140, height: 140, borderRadius: '50%', margin: '0 auto', boxShadow: '0 12px 40px rgba(0,0,0,.55)', background: s.profile.avatar ? `url(${s.profile.avatar}) center/cover` : 'linear-gradient(140deg,#1db954,#0b5c2c)', display: 'grid', placeItems: 'center' }}>
              {!s.profile.avatar && <Icon name="music" size={44} style={{ color: '#0b0b0b' }} />}
              <div style={{ position: 'absolute' }} />
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 16 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />}</div>
            <div style={{ fontSize: 13, opacity: .65, marginTop: 3 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />}</div>
            <div style={{ fontSize: 12, opacity: .55, marginTop: 2 }}>Artist · {<InlineText value={p.followers} onChange={(v) => setProfile('followers', v)} />} monthly listeners</div>
            <div className="fk-row" style={{ gap: 8, marginTop: 14, justifyContent: 'center' }}>
              <div style={{ height: 36, padding: '0 18px', borderRadius: 99, background: '#1ed760', color: '#000', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>Follow</div>
              <div style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid rgba(255,255,255,.45)', display: 'grid', placeItems: 'center' }}><Icon name="more" size={17} /></div>
            </div>
          </div>
          <div style={{ padding: '20px 18px 0', fontSize: 13, fontWeight: 700 }}>Popular</div>
          {s.feed.map((it, i) => (
            <div key={it.id} className="fk-row" style={{ padding: '10px 18px', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 6, overflow: 'hidden', background: `linear-gradient(140deg,hsl(${i * 80 + 20} 55% 58%),hsl(${i * 80 + 60} 55% 36%))`, flex: 'none' }}>
                {it.image && <img src={it.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.text.slice(0, 32)}</div>
                <div style={{ fontSize: 11.5, opacity: .6 }}>{it.likes.toLocaleString()}</div>
              </div>
              <Icon name="more" size={18} style={{ opacity: .55 }} />
            </div>
          ))}
        </div>
        <div style={{ flex: 'none', margin: '0 10px 10px', padding: '8px 10px 20px', borderRadius: 12, background: '#1db954', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 6, background: '#121212' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0b0b0b' }}>Slow Motion</div>
            <div style={{ fontSize: 10.5, color: 'rgba(0,0,0,.65)' }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />}</div>
          </div>
          <Icon name="play" size={20} style={{ color: '#0b0b0b' }} />
        </div>
      </div>
    );
  }


  /* ---------------- Discord ---------------- */
  if (t.id === 'discord') {
    return (
      <div className="screen" style={{ background: '#313338', color: '#f2f3f5' }}>
        <PhoneStatusBar c={c} iconColor="#f2f3f5" />
        <div className="scroll">
          <div style={{ height: 86, background: p.banner ? `url(${p.banner}) center/cover` : 'linear-gradient(120deg,#5865f2,#a05cf5 70%,#2f3136)' }} />
          <div style={{ padding: '0 16px', marginTop: -34, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ border: '4px solid #313338', borderRadius: '50%' }}><Avatar src={p.avatar} name={p.name} size={70} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} /></div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6, fontSize: 12, fontWeight: 600 }}>
              <div style={{ height: 28, padding: '0 10px', borderRadius: 6, background: '#4e5058', display: 'grid', placeItems: 'center' }}>Message</div>
              <div style={{ height: 28, padding: '0 10px', borderRadius: 6, background: '#5865f2', display: 'grid', placeItems: 'center' }}>Add Friend</div>
            </div>
          </div>
          <div style={{ padding: '10px 16px 0' }}>
            <div style={{ fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={14} color="#5865f2" />}</div>
            <div style={{ fontSize: 12.5, opacity: .65 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />}</div>
            <div style={{ fontSize: 13, opacity: .85, marginTop: 8, whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
          </div>
          <div style={{ margin: '14px 16px 0', padding: '10px 12px', borderRadius: 8, background: '#2b2d31', fontSize: 12.5 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Roles</div>
            <div className="fk-row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {['Editor', 'Director', 'Member'].map((r, i) => (
                <span key={r} style={{ padding: '2px 8px', borderRadius: 99, background: ['#5865f2', '#23a55a', '#4e5058'][i], fontSize: 11, fontWeight: 600 }}>● {r}</span>
              ))}
            </div>
          </div>
          <div style={{ padding: '16px 16px 0', fontSize: 13, fontWeight: 700 }}>Messages</div>
          {s.feed.map((it) => (
            <div key={it.id} style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
              <div style={{ fontSize: 13.5, lineHeight: 1.4 }}>{it.text}</div>
              <div style={{ fontSize: 11.5, opacity: .55, marginTop: 3 }}>2 reactions · {it.time}</div>
            </div>
          ))}
        </div>
        <div className="tabbar" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.1)' }}>
          {['home', 'search', 'bell', 'user'].map((n, i) => (
            <span key={n} className={`tab ${i === 0 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- WhatsApp — layar Contact info asli ---------------- */
  if (t.id === 'whatsapp') {
    const waGreen = '#25d366';
    const waText = c.dark ? '#e9edef' : '#111b21';
    const waSub = c.dark ? '#8696a0' : '#667781';
    const waCard = c.dark ? '#111b21' : '#ffffff';
    const waBg = c.dark ? '#0b141a' : '#f0f2f2';
    const waSep = c.dark ? 'rgba(255,255,255,.07)' : 'rgba(11,20,26,.08)';
    const initials = (p.name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const rows: [string, string][] = [
      ['Media, links, and docs', '128'],
      ['Starred messages', '12'],
      ['Chat lock', ''],
      ['Mute notifications', 'Off'],
      ['Custom notifications', ''],
      ['Encryption', ''],
      ['Groups in common', '3'],
    ];
    return (
      <div className="screen" style={{ background: waBg, color: waText }}>
        <PhoneStatusBar c={c} iconColor={waText} />
        {/* header WhatsApp: back + judul Contact info + ikon edit/pencarian */}
        <div className="ch-head" style={{ background: c.dark ? '#1f2c33' : '#ffffff', borderBottom: `1px solid ${waSep}`, paddingBottom: 9, gap: 14 }}>
          <Icon name="back" size={22} />
          <div className="nm" style={{ fontSize: 16.5, fontWeight: 700, flex: 1 }}>Contact info</div>
          <Icon name="search" size={20} />
          <Icon name="edit" size={19} />
        </div>
        <div className="scroll">
          {/* avatar besar + nama + nomor (blok tengah) */}
          <div style={{ background: waCard, textAlign: 'center', padding: '20px 20px 14px', borderBottom: `1px solid ${waSep}` }}>
            <div style={{ width: 110, height: 110, margin: '0 auto', borderRadius: '50%', overflow: 'hidden', background: '#a9b8c0', display: 'grid', placeItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,.18)' }}>
              {p.avatar ? <img src={p.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 36, fontWeight: 600, color: '#fff' }}>{initials}</span>}
            </div>
            <div style={{ fontSize: 21, fontWeight: 700, marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              {<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={15} color={waGreen} />}
            </div>
            <div style={{ fontSize: 14, color: waSub, marginTop: 3 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} placeholder="+62 812-3456-7890" />}</div>
            {/* tombol aksi WhatsApp: Message / Audio / Video call */}
            <div className="fk-row" style={{ justifyContent: 'center', gap: 10, marginTop: 14 }}>
              {[['comment', 'Message'], ['phone', 'Audio'], ['video', 'Video']].map(([ic, lb]) => (
                <span key={lb} style={{ flex: 1, maxWidth: 104, height: 32, borderRadius: 16, background: 'rgba(37,211,102,.12)', color: waGreen, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
                  <Icon name={ic} size={15} />{lb}
                </span>
              ))}
            </div>
          </div>
          {/* About */}
          <div style={{ background: waCard, padding: '12px 16px', borderBottom: `1px solid ${waSep}` }}>
            <div style={{ fontSize: 12.5, color: waGreen, fontWeight: 600, marginBottom: 3 }}>About</div>
            <div style={{ fontSize: 14, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
          </div>
          {/* Media, links, and docs: deretan thumbnail */}
          <div style={{ background: waCard, padding: '12px 16px', borderBottom: `1px solid ${waSep}` }}>
            <div className="fk-row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
              <span>Media, links, and docs</span>
              <span style={{ color: waSub, fontSize: 13 }}>128 <Icon name="chevronRight" size={13} style={{ verticalAlign: '-2px', marginLeft: 2 }} /></span>
            </div>
            <div className="fk-row" style={{ gap: 6, marginTop: 10 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ flex: 1, aspectRatio: '1/1', borderRadius: 8, overflow: 'hidden', background: `hsl(${140 + i * 24} 28% ${c.dark ? 26 : 84}%)`, display: 'grid', placeItems: 'center', color: waSub }}>
                  {p.grid && p.grid[i] ? <img src={p.grid[i]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name={i === 3 ? 'play' : 'image'} size={20} />}
                </div>
              ))}
            </div>
          </div>
          {/* daftar baris pengaturan ala WhatsApp */}
          <div style={{ background: waCard, borderBottom: `1px solid ${waSep}` }}>
            {rows.slice(1).map(([lb, val], i) => (
              <div key={lb} className="fk-row" style={{ justifyContent: 'space-between', padding: '13px 16px', borderTop: i === 0 ? 'none' : `1px solid ${waSep}`, fontSize: 14 }}>
                <span>{lb}</span>
                <span style={{ color: waSub, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13 }}>{val}<Icon name="chevronRight" size={13} /></span>
              </div>
            ))}
          </div>
          {/* tombol aksi merah ala WhatsApp: Block / Report */}
          <div style={{ background: waCard, marginTop: 8, borderTop: `1px solid ${waSep}`, borderBottom: `1px solid ${waSep}` }}>
            <div style={{ padding: '13px 16px', fontSize: 14, color: c.dark ? '#f15c6d' : '#ea0038' }}>Block {p.name}</div>
            <div style={{ padding: '13px 16px', fontSize: 14, color: c.dark ? '#f15c6d' : '#ea0038', borderTop: `1px solid ${waSep}` }}>Report {p.name}</div>
          </div>
          <div style={{ textAlign: 'center', padding: '18px 0 10px', fontSize: 12, color: waSub }}>End-to-end encrypted</div>
        </div>
      </div>
    );
  }

  /* ---------------- Fallback: generic profile ---------------- */
  return (
    <div className="screen" style={{ background: bg, color: fg }}>
      <PhoneStatusBar c={c} iconColor={fg} />
      <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
        <Icon name="back" size={22} />
        <div style={{ flex: 1 }} />
        <Icon name="search" size={20} /><Icon name="more" size={21} style={{ marginLeft: 12 }} />
      </div>
      <div className="scroll">
        <div style={{ textAlign: 'center', padding: '12px 20px 0' }}>
          <Avatar src={p.avatar} name={p.name} size={84} bg={c.t.brand} pick={(v) => setProfileAvatar(v)} />
          <div style={{ fontSize: 17, fontWeight: 700, marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>{<InlineText value={p.name} onChange={(v) => setProfile('name', v)} />} {p.verified && <Verified size={14} />}</div>
          <div style={{ fontSize: 12.5, opacity: .6 }}>{<InlineText value={p.handle} onChange={(v) => setProfile('handle', v)} />}</div>
        </div>
        <div className="fk-row" style={{ justifyContent: 'center', marginTop: 14 }}>
          <Stat n={p.posts} label="posts" onEdit={(v) => setProfile('posts', v)} />
          <div style={{ width: 22 }} />
          <Stat n={p.followers} label="followers" onEdit={(v) => setProfile('followers', v)} />
          <div style={{ width: 22 }} />
          <Stat n={p.following} label="following" onEdit={(v) => setProfile('following', v)} />
        </div>
        <div style={{ padding: '12px 22px 0', fontSize: 13, textAlign: 'center', whiteSpace: 'pre-wrap' }}>{<InlineText value={p.bio} onChange={(v) => setProfile('bio', v)} multiline />}</div>
        <div className="fk-row" style={{ gap: 8, padding: '14px 16px 0' }}>
          <div style={{ flex: 1, height: 34, borderRadius: 10, background: accent, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>Follow</div>
          <div style={{ flex: 1, height: 34, borderRadius: 10, background: 'rgba(120,120,128,.16)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 600 }}>Message</div>
        </div>
        <Grid n={9} cols={3} radius={4} images={p.grid} />
      </div>
      <div className="tabbar" style={{ color: fg, borderColor: c.border }}>
        {['home', 'search', 'plus', 'heart', 'user'].map((n, i) => (
          <span key={n} className={`tab ${i === 4 ? 'on' : ''}`}><Icon name={n} size={21} /></span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Spotify — Playlist & Blend                                          */
/* ------------------------------------------------------------------ */

function SpotifyTrackRow({ s, i }: { s: Scene; i: number }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const editable = useEditable();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const song = s.spotify.songs[i];
  const pickCover = (f?: File) => {
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => onUpdate((d) => { d.spotify.songs[i].album = String(fr.result); });
    fr.readAsDataURL(f);
  };
  return (
    <div className="fk-row" style={{ padding: '7px 16px', gap: 12 }}>
      <div onClick={() => editable && fileRef.current?.click()} style={{ width: 44, height: 44, borderRadius: 4, overflow: 'hidden', flex: 'none', cursor: editable ? 'copy' : undefined, background: `linear-gradient(140deg,hsl(${i * 55 + 90} 45% 52%),hsl(${i * 55 + 130} 45% 30%))` }}>
        {song.album && <img src={song.album} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        {editable && <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { pickCover(e.target.files?.[0]); e.currentTarget.value = ''; }} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <InlineText value={song.title} onChange={(v) => onUpdate((d) => { d.spotify.songs[i].title = v; })} placeholder="Judul lagu" />
        </div>
        <div style={{ fontSize: 11.5, opacity: .6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <InlineText value={song.artist} onChange={(v) => onUpdate((d) => { d.spotify.songs[i].artist = v; })} placeholder="Artis" />
        </div>
      </div>
      <span style={{ fontSize: 11, opacity: .55, flex: 'none' }}>{song.dur}</span>
    </div>
  );
}

export function SpotifyPlaylistScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const sp = s.spotify;
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#2a4d3f 0%,#121212 42%)', color: '#fff' }}>
      <PhoneStatusBar c={c} iconColor="#fff" />
      <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
        <Icon name="back" size={22} />
        <div style={{ flex: 1 }} />
        <Icon name="more" size={21} />
      </div>
      <div className="scroll">
        <div style={{ display: 'flex', gap: 14, padding: '8px 16px 0', alignItems: 'flex-end' }}>
          <div style={{ width: 118, height: 118, borderRadius: 6, overflow: 'hidden', flex: 'none', boxShadow: '0 14px 38px rgba(0,0,0,.55)', background: 'linear-gradient(140deg,#1db954,#0b5c2c)', display: 'grid', placeItems: 'center' }}>
            {sp.playlistCover ? <img src={sp.playlistCover} alt="" onClick={(e) => { const el = (e.currentTarget.parentElement as HTMLElement).querySelector('input[type=file]') as HTMLInputElement | null; el ? el.click() : null; }} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', cursor: 'copy' }} /> : <Icon name="music" size={38} style={{ color: 'rgba(255,255,255,.55)' }} />}
          </div>
          <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', opacity: .75 }}>Playlist</div>
            <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.15, marginTop: 6 }}>
              <InlineText value={sp.playlistName} onChange={(v) => onUpdate((d) => { d.spotify.playlistName = v; })} placeholder="Nama playlist" />
            </div>
            <div style={{ fontSize: 11, opacity: .7, marginTop: 8, lineHeight: 1.4 }}>
              <InlineText value={sp.playlistDesc} onChange={(v) => onUpdate((d) => { d.spotify.playlistDesc = v; })} placeholder="Deskripsi playlist" />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px 4px', fontSize: 11, opacity: .75 }}>
          <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#1db954', color: '#000', display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 800 }}>A</span>
          <b style={{ fontWeight: 700 }}><InlineText value={sp.playlistCreator} onChange={(v) => onUpdate((d) => { d.spotify.playlistCreator = v; })} placeholder="Pembuat" /></b>
          <span>· {sp.songs.length} lagu</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 16px' }}>
          <span style={{ width: 46, height: 46, borderRadius: '50%', background: '#1ed760', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="play" size={22} style={{ color: '#0b0b0b' }} /></span>
          <Icon name="download" size={20} style={{ opacity: .75 }} />
          <div style={{ flex: 1 }} />
          <Icon name="plus" size={20} style={{ opacity: .75 }} />
        </div>
        {sp.songs.map((_, i) => <SpotifyTrackRow key={s.spotify.songs[i].id} s={s} i={i} />)}
      </div>
      <div style={{ flex: 'none', margin: '0 10px 10px', padding: '8px 10px 20px', borderRadius: 12, background: '#1db954', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 6, background: '#121212', display: 'grid', placeItems: 'center' }}><Icon name="music" size={16} style={{ color: '#fff' }} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0b0b0b' }}><InlineText value={sp.songs[0]?.title ?? 'Golden Hour'} onChange={(v) => onUpdate((d) => { if (d.spotify.songs[0]) d.spotify.songs[0].title = v; })} /></div>
          <div style={{ fontSize: 10.5, color: 'rgba(0,0,0,.65)' }}>{sp.songs[0]?.artist}</div>
        </div>
        <Icon name="play" size={20} style={{ color: '#0b0b0b' }} />
      </div>
    </div>
  );
}

export function SpotifyBlendScreen({ s }: { s: Scene }) {
  const c = ctxOf(s);
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const sp = s.spotify;
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#4a2a5e 0%,#1b1b2f 48%,#121212 78%)', color: '#fff' }}>
      <PhoneStatusBar c={c} iconColor="#fff" />
      <div className="ch-head" style={{ borderBottom: 'none', paddingBottom: 2 }}>
        <Icon name="back" size={22} />
        <div style={{ flex: 1 }} />
        <Icon name="more" size={21} />
      </div>
      <div className="scroll">
        <div style={{ textAlign: 'center', padding: '16px 20px 0' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            <div style={{ width: 108, height: 108, borderRadius: '50%', overflow: 'hidden', border: '3px solid #1ed760', background: '#28324e', display: 'grid', placeItems: 'center', zIndex: 1 }}>
              {s.profile.avatar ? <img src={s.profile.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Icon name="user" size={40} />}
            </div>
            <div style={{ width: 108, height: 108, borderRadius: '50%', overflow: 'hidden', border: '3px solid #ff6ec7', background: '#3d2a4a', display: 'grid', placeItems: 'center', marginLeft: -22 }}>
              {sp.blendCover ? <img src={sp.blendCover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Icon name="heart" size={40} />}
            </div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 18 }}>
            <InlineText value={sp.blendName} onChange={(v) => onUpdate((d) => { d.spotify.blendName = v; })} placeholder="Blend" />
          </div>
          <div style={{ fontSize: 12.5, opacity: .75, marginTop: 6, lineHeight: 1.5 }}>
            Kamu &amp; <InlineText value={sp.blendWith} onChange={(v) => onUpdate((d) => { d.spotify.blendWith = v; })} placeholder="Nama teman" />
          </div>
          <div style={{ fontSize: 11, opacity: .55, marginTop: 4 }}>{sp.songs.length} lagu · diperbarui setiap hari</div>
          <div className="fk-row" style={{ gap: 8, marginTop: 14, justifyContent: 'center' }}>
            <div style={{ height: 36, padding: '0 18px', borderRadius: 99, background: '#1ed760', color: '#000', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>Play blend</div>
            <div style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid rgba(255,255,255,.45)', display: 'grid', placeItems: 'center' }}><Icon name="more" size={17} /></div>
          </div>
        </div>
        <div style={{ padding: '20px 18px 0', fontSize: 13, fontWeight: 700 }}>Lagu yang cocok untuk kalian</div>
        {sp.songs.map((_, i) => <SpotifyTrackRow key={s.spotify.songs[i].id} s={s} i={i} />)}
      </div>
      <div style={{ flex: 'none', margin: '0 10px 10px', padding: '8px 10px 20px', borderRadius: 12, background: '#ff6ec7', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 6, background: '#121212', display: 'grid', placeItems: 'center' }}><Icon name="music" size={16} style={{ color: '#fff' }} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0b0b0b' }}><InlineText value={sp.songs[0]?.title ?? 'Golden Hour'} onChange={(v) => onUpdate((d) => { if (d.spotify.songs[0]) d.spotify.songs[0].title = v; })} /></div>
          <div style={{ fontSize: 10.5, color: 'rgba(0,0,0,.65)' }}>{sp.songs[0]?.artist}</div>
        </div>
        <Icon name="play" size={20} style={{ color: '#0b0b0b' }} />
      </div>
    </div>
  );
}
