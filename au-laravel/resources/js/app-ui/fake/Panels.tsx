import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { THEMES, PLATFORMS, defaultScene, displayNeeds, formatName, uid } from './data';
import type { Cmt, FeedItem, InboxItem, LockNotif, Msg, Notif, Scene } from './data';
import { Icon } from './icons';
import { BrandLogo } from './BrandLogo';
import { IOS_DEFAULT_APPS } from './IOSApps';
import { IOS_WIDGETS, IOS_WIDGET_KEYS } from './HomeWidgets';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

export function Swatch({ color, active, onClick }: { color: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={color}
      style={{
        width: 24, height: 24, borderRadius: 8, background: color, border: active ? '2px solid var(--text)' : '1px solid var(--line)',
        boxShadow: active ? '0 0 0 2px var(--panel) inset' : 'none', flex: 'none',
      }}
    />
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="fk-seg">
      {options.map((o) => (
        <button key={o.value} type="button" className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="fk-row"
      style={{ width: '100%', justifyContent: 'space-between', border: 0, background: 'transparent', padding: '4px 0', fontSize: 12.5, fontWeight: 600 }}
    >
      <span>{label}</span>
      <span style={{ width: 38, height: 22, borderRadius: 99, background: checked ? 'var(--accent)' : 'var(--line)', position: 'relative', transition: 'background .15s', flex: 'none' }}>
        <span style={{ position: 'absolute', top: 2, left: checked ? 18 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.25)' }} />
      </span>
    </button>
  );
}

export function ImageField({ value, onChange, label = 'Photo', round }: { value?: string; onChange: (v: string | undefined) => void; label?: string; round?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = (file?: File) => {
    if (!file) return;
    setBusy(true);
    const fr = new FileReader();
    fr.onload = () => { onChange(String(fr.result)); setBusy(false); };
    fr.readAsDataURL(file);
  };
  return (
    <div className="fk-row">
      {value
        ? <img src={value} alt="" className="fk-thumb" style={{ borderRadius: round ? '50%' : 9 }} />
        : <span className="fk-thumb" style={{ borderRadius: round ? '50%' : 9, display: 'grid', placeItems: 'center', color: 'var(--text-3)' }}><Icon name="image" size={16} /></span>}
      <button type="button" className="fk-btn sm" onClick={() => ref.current?.click()} disabled={busy}>{busy ? 'Loading…' : 'Upload'}</button>
      {value && <button type="button" className="fk-btn sm ghost danger" onClick={() => onChange(undefined)}>Remove</button>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.currentTarget.value = ''; }} />
    </div>
  );
}

export function Field({ label, children, row }: { label: string; children: ReactNode; row?: boolean }) {
  return (
    <label style={{ display: 'block' }}>
      <span className="fk-label" style={{ marginBottom: row ? 0 : 6 }}>{label}</span>
      {children}
    </label>
  );
}

export function EditableList<T>({
  items, onAdd, addLabel, render, onMove, onRemove, onDuplicate, title, count,
}: {
  items: T[];
  onAdd: () => void;
  addLabel: string;
  render: (item: T, i: number) => ReactNode;
  onMove: (i: number, dir: -1 | 1) => void;
  onRemove: (i: number) => void;
  onDuplicate?: (i: number) => void;
  title: string;
  count?: number;
}) {
  return (
    <div className="fk-card">
      <div className="fk-card-title">
        <h3>{title} <span style={{ fontWeight: 500 }}>{items.length}</span></h3>
        {count !== undefined && <span>{count} on screen</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.length === 0 && <div className="fk-hint">Nothing here yet.</div>}
        {items.map((it, i) => (
          <div key={i} className="fk-msg">
            <div className="fk-msg-head">
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', width: 18 }}>{i + 1}</span>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                <button className="fk-icon-btn" style={{ width: 26, height: 26 }} title="Move up" onClick={() => onMove(i, -1)} disabled={i === 0}><Icon name="up" size={14} /></button>
                <button className="fk-icon-btn" style={{ width: 26, height: 26 }} title="Move down" onClick={() => onMove(i, 1)} disabled={i === items.length - 1}><Icon name="down" size={14} /></button>
                {onDuplicate && <button className="fk-icon-btn" style={{ width: 26, height: 26 }} title="Duplicate" onClick={() => onDuplicate(i)}><Icon name="duplicate" size={14} /></button>}
                <button className="fk-icon-btn" style={{ width: 26, height: 26, color: '#dc2626' }} title="Delete" onClick={() => onRemove(i)}><Icon name="trash" size={14} /></button>
              </div>
            </div>
            {render(it, i)}
          </div>
        ))}
        <button type="button" className="fk-btn sm" onClick={onAdd} style={{ alignSelf: 'flex-start' }}><Icon name="plus" size={14} /> {addLabel}</button>
      </div>
    </div>
  );
}

export function moveItem<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  const [it] = arr.splice(i, 1);
  arr.splice(j, 0, it);
}

export function cloneItem<T>(item: T, fixId: (o: T) => void): T {
  const c = structuredClone(item);
  fixId(c);
  return c;
}

/* ------------------------------------------------------------------ */
/* Chat content panel                                                  */
/* ------------------------------------------------------------------ */

const KINDS: { value: Msg['kind']; label: string }[] = [
  { value: 'text', label: 'Text' }, { value: 'photo', label: 'Photo' }, { value: 'voice', label: 'Voice' },
  { value: 'sticker', label: 'Sticker' }, { value: 'call', label: 'Call' }, { value: 'location', label: 'Location' },
];

export function ChatContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const t = THEMES[s.platform];
  const [bulk, setBulk] = useState('');
  const applyBulk = () => {
    const lines = bulk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    update((d) => {
      d.messages = lines.map((l) => {
        const m = /^(me|out|you|aku|a)\s*:\s*(.*)$/i.exec(l);
        const n = /^(them|in|other|dia|b)\s*:\s*(.*)$/i.exec(l);
        const side: Msg['side'] = m ? 'out' : 'in';
        const text = m ? m[2] : n ? n[2] : l;
        return { id: uid(), side, kind: 'text', text, time: d.messages[0]?.time || d.status.clock, status: 'read' } as Msg;
      });
    });
    setBulk('');
  };
  const patch = (i: number, p: Partial<Msg>) => update((d) => { Object.assign(d.messages[i], p); });
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="user" size={15} /> Other person</h3><span className="fk-row" style={{ gap: 5 }}><BrandLogo id={s.platform} size={16} /> {THEMES[s.platform].name}</span></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <ImageField label="Avatar" round value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
          <Field label="Name"><input className="fk-input" value={s.contact.name} onChange={(e) => update((d) => { d.contact.name = e.target.value; })} /></Field>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Handle / number"><input className="fk-input" value={s.contact.handle} onChange={(e) => update((d) => { d.contact.handle = e.target.value; })} /></Field></div>
          </div>
          <Field label={s.platform === 'whatsapp' ? 'Status (online / last seen)' : 'Subtitle (Active 2h ago)'}>
            <input className="fk-input" value={s.contact.sub} onChange={(e) => update((d) => { d.contact.sub = e.target.value; })} />
          </Field>
          {s.platform === 'whatsapp' && <div className="fk-hint">WhatsApp sub = "online" / "last seen today at 09:12".</div>}
          <Toggle label="Verified badge" checked={s.contact.verified} onChange={(v) => update((d) => { d.contact.verified = v; })} />
          <div className="fk-sep" />
          <div className="fk-label">You (outgoing side)</div>
          <div className="fk-row">
            <div className="fk-grow"><input className="fk-input" value={s.me.name} onChange={(e) => update((d) => { d.me.name = e.target.value; })} placeholder="Your name" /></div>
            <ImageField label="Avatar" round value={s.me.avatar} onChange={(v) => update((d) => { d.me.avatar = v; })} />
          </div>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <EditableList<Msg>
        title="Messages"
        items={s.messages}
        addLabel="Add message"
        onAdd={() => update((d) => { d.messages.push({ id: uid(), side: 'in', kind: 'text', text: 'New message', time: d.status.clock, status: 'delivered' }); })}
        onMove={(i, dir) => update((d) => moveItem(d.messages, i, dir))}
        onRemove={(i) => update((d) => { d.messages.splice(i, 1); })}
        onDuplicate={(i) => update((d) => { d.messages.splice(i + 1, 0, cloneItem(d.messages[i], (m) => { m.id = uid(); })); })}
        render={(m, i) => (
          <>
            <div className="fk-msg-head" style={{ gap: 4 }}>
              <div className="fk-seg" style={{ flex: 1 }}>
                <button type="button" className={m.side === 'in' ? 'on' : ''} onClick={() => patch(i, { side: 'in' })}>Them</button>
                <button type="button" className={m.side === 'out' ? 'on' : ''} onClick={() => patch(i, { side: 'out' })}>Me</button>
              </div>
              <select className="fk-input" style={{ width: 92, minHeight: 30, height: 30, padding: '2px 6px', fontSize: 11.5 }} value={m.kind} onChange={(e) => patch(i, { kind: e.target.value as Msg['kind'] })}>
                {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
            </div>
            {m.kind !== 'photo' && m.kind !== 'voice' && (
              <textarea className="fk-input" value={m.text} placeholder={m.kind === 'sticker' ? 'Emoji / sticker text' : 'Message text'} onChange={(e) => patch(i, { text: e.target.value })} />
            )}
            {m.kind === 'photo' && (
              <ImageField value={m.image} onChange={(v) => patch(i, { image: v })} />
            )}
            {m.kind === 'voice' && (
              <div className="fk-row">
                <input className="fk-input" style={{ width: 80 }} value={m.dur || ''} placeholder="0:07" onChange={(e) => patch(i, { dur: e.target.value })} />
                <span className="fk-hint">Voice duration</span>
              </div>
            )}
            {m.kind === 'call' && (
              <div className="fk-row">
                <select className="fk-input" value={m.callType || 'outgoing'} onChange={(e) => patch(i, { callType: e.target.value as Msg['callType'] })}>
                  <option value="outgoing">Outgoing</option><option value="incoming">Incoming</option><option value="missed">Missed</option>
                </select>
                <input className="fk-input" style={{ width: 76 }} value={m.dur || ''} placeholder="2:14" onChange={(e) => patch(i, { dur: e.target.value })} />
              </div>
            )}
            <div className="fk-rowline">
              <span>Time</span>
              <input className="fk-input" style={{ width: 70 }} value={m.time} onChange={(e) => patch(i, { time: e.target.value })} />
              {t.ticks && m.side === 'out' && (
                <>
                  <span style={{ marginLeft: 4 }}>Status</span>
                  <select className="fk-input" style={{ flex: 1, minHeight: 28, height: 28, padding: '2px 6px', fontSize: 11.5 }} value={m.status || 'delivered'} onChange={(e) => patch(i, { status: e.target.value as Msg['status'] })}>
                    <option value="sent">Sent ✓</option><option value="delivered">Delivered ✓✓</option><option value="read">Read (blue)</option>
                  </select>
                </>
              )}
              <span style={{ marginLeft: 4 }}>React</span>
              <input className="fk-input" style={{ width: 46 }} value={m.reaction || ''} placeholder="—" onChange={(e) => patch(i, { reaction: e.target.value })} />
            </div>
          </>
        )}
      />

      <div style={{ height: 12 }} />

      <div className="fk-card">
        <div className="fk-card-title"><h3>Bulk edit</h3><span>one line = one message</span></div>
        <textarea
          className="fk-input"
          rows={5}
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          placeholder={'Me: Did it work?\nThem: Wait it actually worked!\nThem: Send me the link'}
        />
        <div className="fk-row" style={{ marginTop: 8 }}>
          <button type="button" className="fk-btn sm accent" onClick={applyBulk}><Icon name="edit" size={14} /> Replace messages</button>
          <span className="fk-hint">Prefix "Me:" for outgoing, "Them:" (or no prefix) for incoming.</span>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Post content                                                        */
/* ------------------------------------------------------------------ */

export function PostContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const p = s.post;
  const set = (patch: Partial<Scene['post']>) => update((d) => { Object.assign(d.post, patch); });
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="user" size={15} /> Author</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <ImageField round label="Avatar" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
          <Field label="Display name"><input className="fk-input" value={s.contact.name} onChange={(e) => update((d) => { d.contact.name = e.target.value; })} /></Field>
          <Field label="Handle / subtitle"><input className="fk-input" value={s.contact.handle} onChange={(e) => update((d) => { d.contact.handle = e.target.value; })} /></Field>
          <Toggle label="Verified badge" checked={s.contact.verified || p.verified} onChange={(v) => update((d) => { d.contact.verified = v; d.post.verified = v; })} />
        </div>
      </div>
      <div style={{ height: 12 }} />
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="file" size={15} /> Post</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <Field label="Text / caption"><textarea className="fk-input" rows={4} value={p.text} onChange={(e) => set({ text: e.target.value })} /></Field>
          <ImageField label="Photo" value={p.image} onChange={(v) => set({ image: v })} />
          <div>
            <span className="fk-label">Aspect ratio</span>
            <Seg value={p.ratio} options={[{ value: 'square', label: '1:1' }, { value: 'portrait', label: '4:5' }, { value: 'landscape', label: '16:9' }]} onChange={(v) => set({ ratio: v })} />
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Likes"><input className="fk-input" type="number" value={p.likes} onChange={(e) => set({ likes: +e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Comments"><input className="fk-input" type="number" value={p.comments} onChange={(e) => set({ comments: +e.target.value })} /></Field></div>
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Shares / reposts"><input className="fk-input" type="number" value={p.shares} onChange={(e) => set({ shares: +e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Saves"><input className="fk-input" type="number" value={p.saves} onChange={(e) => set({ saves: +e.target.value })} /></Field></div>
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Views"><input className="fk-input" type="number" value={p.views} onChange={(e) => set({ views: +e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Time ago"><input className="fk-input" value={p.time} onChange={(e) => set({ time: e.target.value })} /></Field></div>
          </div>
          <Field label="Location"><input className="fk-input" value={p.location} onChange={(e) => set({ location: e.target.value })} /></Field>
          <Field label="Sound / music"><input className="fk-input" value={p.music} onChange={(e) => set({ music: e.target.value })} /></Field>
          {s.platform === 'x' && (
            <Field label="Thread / utasan (pisahkan tiap bagian dengan --- )">
              <textarea
                className="fk-input" rows={4}
                value={(p.thread || []).join('\n---\n')}
                placeholder={'Bagian 2 utasan\n---\nBagian 3 utasan'}
                onChange={(e) => {
                  const parts = e.target.value.split(/\n---\n/).map((x) => x.trim()).filter(Boolean);
                  set({ thread: parts.length ? parts : undefined });
                }}
              />
            </Field>
          )}
        </div>
      </div>
      <div style={{ height: 12 }} />
      <div className="fk-hint" style={{ padding: '0 4px' }}>X uses the author handle, Instagram uses the handle without @, TikTok overlays text + music on the photo. YouTube shows views.</div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */

export function CommentsContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const patch = (i: number, p: Partial<Cmt>) => update((d) => { Object.assign(d.comments[i], p); });
  const patchReply = (i: number, j: number, p: Partial<Cmt>) => update((d) => { Object.assign(d.comments[i].replies![j], p); });
  return (
    <>
      <EditableList<Cmt>
        title="Comments"
        items={s.comments}
        addLabel="Add comment"
        onAdd={() => update((d) => { d.comments.push({ id: uid(), name: 'New user', text: 'New comment', time: 'now', likes: 0 }); })}
        onMove={(i, dir) => update((d) => moveItem(d.comments, i, dir))}
        onRemove={(i) => update((d) => { d.comments.splice(i, 1); })}
        onDuplicate={(i) => update((d) => { d.comments.splice(i + 1, 0, cloneItem(d.comments[i], (c) => { c.id = uid(); })); })}
        render={(c, i) => (
          <>
            <div className="fk-row">
              <ImageField round value={c.avatar} onChange={(v) => patch(i, { avatar: v })} />
              <input className="fk-input" value={c.name} placeholder="Name" onChange={(e) => patch(i, { name: e.target.value })} />
            </div>
            <textarea className="fk-input" value={c.text} onChange={(e) => patch(i, { text: e.target.value })} />
            <div className="fk-rowline">
              <input className="fk-input" style={{ width: 66 }} value={c.time} onChange={(e) => patch(i, { time: e.target.value })} />
              <span>Likes</span>
              <input className="fk-input" style={{ width: 64 }} type="number" value={c.likes} onChange={(e) => patch(i, { likes: +e.target.value })} />
              <button type="button" className={`fk-chip ${c.creator ? 'on' : ''}`} onClick={() => patch(i, { creator: !c.creator })}>Creator</button>
              <button type="button" className={`fk-chip ${c.verified ? 'on' : ''}`} onClick={() => patch(i, { verified: !c.verified })}>Verified</button>
            </div>
            {(c.replies || []).map((r, j) => (
              <div key={j} style={{ borderLeft: '2px solid var(--line)', paddingLeft: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="fk-row">
                  <input className="fk-input" value={r.name} placeholder="Reply name" onChange={(e) => patchReply(i, j, { name: e.target.value })} />
                  <button className="fk-icon-btn" style={{ width: 26, height: 26, color: '#dc2626' }} title="Remove reply" onClick={() => update((d) => { d.comments[i].replies!.splice(j, 1); })}><Icon name="trash" size={14} /></button>
                </div>
                <input className="fk-input" value={r.text} placeholder="Reply text" onChange={(e) => patchReply(i, j, { text: e.target.value })} />
                <div className="fk-rowline">
                  <input className="fk-input" style={{ width: 66 }} value={r.time} onChange={(e) => patchReply(i, j, { time: e.target.value })} />
                  <span>Likes</span>
                  <input className="fk-input" style={{ width: 64 }} type="number" value={r.likes} onChange={(e) => patchReply(i, j, { likes: +e.target.value })} />
                </div>
              </div>
            ))}
            <button type="button" className="fk-btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => update((d) => { (d.comments[i].replies ||= []).push({ id: uid(), name: 'Friend', text: 'Reply', time: 'now', likes: 3 }); })}>
              <Icon name="plus" size={13} /> Reply
            </button>
          </>
        )}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Story                                                               */
/* ------------------------------------------------------------------ */

export function StoryContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const st = s.story;
  const set = (p: Partial<Scene['story']>) => update((d) => { Object.assign(d.story, p); });
  const stories = st.stories || [];
  const multi = stories.length > 0;
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="user" size={15} /> Story</h3><span>{multi ? `${stories.length} story` : 'single'}</span></div>
        <div className="fk-col" style={{ gap: 10 }}>
          {!multi && (
            <>
              <ImageField label="Photo / background" value={st.photo} onChange={(v) => set({ photo: v })} />
              <Field label="Caption"><textarea className="fk-input" rows={2} value={st.caption} onChange={(e) => set({ caption: e.target.value })} /></Field>
              <Field label="Music"><input className="fk-input" value={st.music} onChange={(e) => set({ music: e.target.value })} /></Field>
              <div className="fk-row">
                <div className="fk-grow"><Field label="Time ago"><input className="fk-input" value={st.time} onChange={(e) => set({ time: e.target.value })} /></Field></div>
                <div className="fk-grow"><Field label="Progress (0–4)"><input className="fk-input" type="number" min={0} max={4} value={st.progress} onChange={(e) => set({ progress: Math.max(0, Math.min(4, +e.target.value)) })} /></Field></div>
              </div>
            </>
          )}
          <div className="fk-sep" />
          <div className="fk-card-title" style={{ marginBottom: 2 }}><h3><Icon name="layers" size={15} /> Beberapa story</h3></div>
          <p className="fk-hint" style={{ margin: 0 }}>Tambahkan beberapa story berurutan — di layar bisa digeser (swipe kiri/kanan) atau tap sisi kiri/kanan untuk pindah.</p>
          {stories.map((item, i) => (
            <div key={item.id} className="fk-msg">
              <div className="fk-row" style={{ justifyContent: 'space-between' }}>
                <b style={{ fontSize: 12 }}>Story {i + 1}</b>
                <span className="fk-row" style={{ gap: 4 }}>
                  <button type="button" className="fk-icon-btn" title="Naik" disabled={i === 0} onClick={() => update((d) => { const arr = d.story.stories!; if (i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; })}><Icon name="up" size={14} /></button>
                  <button type="button" className="fk-icon-btn" title="Turun" disabled={i === stories.length - 1} onClick={() => update((d) => { const arr = d.story.stories!; if (i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; })}><Icon name="down" size={14} /></button>
                  <button type="button" className="fk-icon-btn" title="Hapus" onClick={() => update((d) => { d.story.stories!.splice(i, 1); })}><Icon name="trash" size={14} /></button>
                </span>
              </div>
              <ImageField label="Foto" value={item.photo} onChange={(v) => update((d) => { d.story.stories![i].photo = v; })} />
              <Field label="Caption"><textarea className="fk-input" rows={2} value={item.caption || ''} onChange={(e) => update((d) => { d.story.stories![i].caption = e.target.value; })} /></Field>
              <div className="fk-row">
                <div className="fk-grow"><Field label="Waktu"><input className="fk-input" value={item.time || ''} placeholder="Just now" onChange={(e) => update((d) => { d.story.stories![i].time = e.target.value; })} /></Field></div>
                <div className="fk-grow"><Field label="Music"><input className="fk-input" value={item.music || ''} onChange={(e) => update((d) => { d.story.stories![i].music = e.target.value; })} /></Field></div>
              </div>
            </div>
          ))}
          <button type="button" className="fk-btn primary" style={{ width: '100%' }} onClick={() => update((d) => { (d.story.stories ||= []).push({ id: uid(), caption: '', time: 'Just now', music: '' }); })}>
            <Icon name="plus" size={15} /> Tambah story
          </button>
          {multi && (
            <button type="button" className="fk-btn sm ghost danger" onClick={() => set({ stories: [] })}>Kosongkan daftar (kembali ke story tunggal)</button>
          )}
          <div className="fk-sep" />
          <ImageField round label="Viewer avatar" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
          <Field label="Username"><input className="fk-input" value={s.contact.handle} onChange={(e) => update((d) => { d.contact.handle = e.target.value; })} /></Field>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Inbox                                                               */
/* ------------------------------------------------------------------ */

export function InboxContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const patch = (i: number, p: Partial<InboxItem>) => update((d) => { Object.assign(d.inbox[i], p); });
  return (
    <EditableList<InboxItem>
      title="Inbox rows"
      items={s.inbox}
      addLabel="Add row"
      onAdd={() => update((d) => { d.inbox.push({ id: uid(), name: 'New chat', preview: 'New message', time: 'now' }); })}
      onMove={(i, dir) => update((d) => moveItem(d.inbox, i, dir))}
      onRemove={(i) => update((d) => { d.inbox.splice(i, 1); })}
      onDuplicate={(i) => update((d) => { d.inbox.splice(i + 1, 0, cloneItem(d.inbox[i], (o) => { o.id = uid(); })); })}
      render={(it, i) => (
        <>
          <div className="fk-row">
            <ImageField round value={it.avatar} onChange={(v) => patch(i, { avatar: v })} />
            <input className="fk-input" value={it.name} placeholder="Name" onChange={(e) => patch(i, { name: e.target.value })} />
            <input className="fk-input" style={{ width: 62 }} value={it.time} onChange={(e) => patch(i, { time: e.target.value })} />
          </div>
          <input className="fk-input" value={it.preview} placeholder="Preview" onChange={(e) => patch(i, { preview: e.target.value })} />
          <div className="fk-rowline">
            <span>Unread</span>
            <input className="fk-input" style={{ width: 52 }} type="number" min={0} value={it.unread ?? 0} onChange={(e) => patch(i, { unread: +e.target.value })} />
            <button type="button" className={`fk-chip ${it.online ? 'on' : ''}`} onClick={() => patch(i, { online: !it.online })}>Online</button>
            <button type="button" className={`fk-chip ${it.muted ? 'on' : ''}`} onClick={() => patch(i, { muted: !it.muted })}>Muted</button>
            <button type="button" className={`fk-chip ${it.verified ? 'on' : ''}`} onClick={() => patch(i, { verified: !it.verified })}>Verified</button>
          </div>
        </>
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Activity                                                            */
/* ------------------------------------------------------------------ */

const NOTIF_TYPES: Notif['type'][] = ['like', 'comment', 'follow', 'mention', 'gift'];

export function ActivityContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const patch = (i: number, p: Partial<Notif>) => update((d) => { Object.assign(d.notifications[i], p); });
  return (
    <EditableList<Notif>
      title="Notifications"
      items={s.notifications}
      addLabel="Add notification"
      onAdd={() => update((d) => { d.notifications.push({ id: uid(), name: 'New user', type: 'like', text: '', time: 'now', unread: true }); })}
      onMove={(i, dir) => update((d) => moveItem(d.notifications, i, dir))}
      onRemove={(i) => update((d) => { d.notifications.splice(i, 1); })}
      onDuplicate={(i) => update((d) => { d.notifications.splice(i + 1, 0, cloneItem(d.notifications[i], (o) => { o.id = uid(); })); })}
      render={(n, i) => (
        <>
          <div className="fk-row">
            <ImageField round value={n.avatar} onChange={(v) => patch(i, { avatar: v })} />
            <input className="fk-input" value={n.name} placeholder="Name" onChange={(e) => patch(i, { name: e.target.value })} />
            <input className="fk-input" style={{ width: 60 }} value={n.time} onChange={(e) => patch(i, { time: e.target.value })} />
          </div>
          <div className="fk-row">
            <select className="fk-input" style={{ width: 104 }} value={n.type} onChange={(e) => patch(i, { type: e.target.value as Notif['type'] })}>
              {NOTIF_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className="fk-input" value={n.text} placeholder="Action text (optional)" onChange={(e) => patch(i, { text: e.target.value })} />
          </div>
          <button type="button" className={`fk-chip ${n.unread ? 'on' : ''}`} style={{ alignSelf: 'flex-start' }} onClick={() => patch(i, { unread: !n.unread })}>Unread / highlighted</button>
        </>
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Feed                                                                */
/* ------------------------------------------------------------------ */

export function LiveContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const l = s.live;
  const set = (p: Partial<Scene['live']>) => update((d) => { Object.assign(d.live, p); });
  const cm = (i: number, p: Partial<Scene['live']['comments'][number]>) => update((d) => { Object.assign(d.live.comments[i], p); });
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="live" size={15} /> Live host</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <div className="fk-row">
            <ImageField round value={l.hostAvatar} onChange={(v) => set({ hostAvatar: v })} />
            <input className="fk-input" placeholder="Host name" value={l.hostName} onChange={(e) => set({ hostName: e.target.value })} />
          </div>
          <Field label="Handle"><input className="fk-input" value={l.hostHandle} onChange={(e) => set({ hostHandle: e.target.value })} /></Field>
          <ImageField label="Background photo" value={l.photo} onChange={(v) => set({ photo: v })} />
          <Field label="Live title"><textarea className="fk-input" rows={2} value={l.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Viewers"><input className="fk-input" value={l.viewers} onChange={(e) => set({ viewers: e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Duration"><input className="fk-input" value={l.duration} onChange={(e) => set({ duration: e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Likes"><input className="fk-input" type="number" value={l.likes} onChange={(e) => set({ likes: +e.target.value })} /></Field></div>
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Top viewer"><input className="fk-input" value={l.topViewer || ''} onChange={(e) => set({ topViewer: e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Top gift"><input className="fk-input" value={l.topGift || ''} onChange={(e) => set({ topGift: e.target.value })} /></Field></div>
          </div>
          <ImageField round label="Top viewer photo" value={l.topViewerAvatar} onChange={(v) => set({ topViewerAvatar: v })} />
        </div>
      </div>
      <EditableList<Scene['live']['comments'][number]>
        title="Live chat comments"
        items={l.comments}
        addLabel="Add comment"
        onAdd={() => update((d) => { d.live.comments.push({ id: uid(), name: 'viewer', text: 'new comment' }); })}
        onMove={(i, dir) => moveItem(l.comments, i, dir)}
        onRemove={(i) => update((d) => { d.live.comments.splice(i, 1); })}
        onDuplicate={(i) => update((d) => { d.live.comments.splice(i + 1, 0, cloneItem(d.live.comments[i], (o) => { o.id = uid(); })); })}
        render={(it, i) => (
          <>
            <div className="fk-row">
              <ImageField round value={it.avatar} onChange={(v) => cm(i, { avatar: v })} />
              <input className="fk-input" style={{ width: 110 }} placeholder="username" value={it.name} onChange={(e) => cm(i, { name: e.target.value })} />
              <button type="button" className={`fk-chip ${it.joined ? 'on' : ''}`} onClick={() => cm(i, { joined: !it.joined })}>joined</button>
              <input className="fk-input" style={{ width: 80 }} placeholder="gift" value={it.gift || ''} onChange={(e) => cm(i, { gift: e.target.value })} />
            </div>
            <textarea className="fk-input" rows={2} value={it.text} onChange={(e) => cm(i, { text: e.target.value })} />
          </>
        )}
      />
    </>
  );
}

export function FeedContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const patch = (i: number, p: Partial<FeedItem>) => update((d) => { Object.assign(d.feed[i], p); });
  const multiRef = useRef<HTMLInputElement>(null);
  if (s.platform === 'pinterest') {
    /* Pinterest = grid rekomendasi gambar: unggah banyak gambar sekaligus */
    const addFiles = (files: FileList | null) => {
      if (!files?.length) return;
      Array.from(files).forEach((file) => {
        const fr = new FileReader();
        fr.onload = () => update((d) => { d.feed.push({ id: uid(), name: 'pin', handle: 'pin', text: '', likes: 0, comments: 0, time: 'now', image: String(fr.result) }); });
        fr.readAsDataURL(file);
      });
    };
    return (
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="image" size={15} /> Pinterest pins</h3><span>{s.feed.length} gambar</span></div>
        <p className="fk-hint" style={{ margin: '0 0 8px' }}>Unggah banyak gambar sekaligus — tampil sebagai rekomendasi pin di layar.</p>
        <button type="button" className="fk-btn primary" style={{ width: '100%' }} onClick={() => multiRef.current?.click()}><Icon name="upload" size={15} /> Tambah gambar (bisa banyak)</button>
        <input ref={multiRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.currentTarget.value = ''; }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 10 }}>
          {s.feed.map((it, i) => (
            <div key={it.id} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)', aspectRatio: '3/4', background: 'var(--panel-2)' }}>
              {it.image ? <img src={it.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: 'var(--text-3)' }}><Icon name="image" size={20} /></div>}
              <button type="button" title="Hapus pin" onClick={() => update((d) => { d.feed.splice(i, 1); })}
                style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,0,0,.6)', color: '#fff', border: 0, display: 'grid', placeItems: 'center', fontSize: 12 }}>×</button>
            </div>
          ))}
        </div>
        {!s.feed.length && <p className="fk-hint" style={{ marginTop: 8 }}>Belum ada gambar.</p>}
      </div>
    );
  }
  return (
    <EditableList<FeedItem>
      title="Feed posts"
      items={s.feed}
      addLabel="Add post"
      onAdd={() => update((d) => { d.feed.push({ id: uid(), name: 'New user', handle: 'new.user', text: 'New caption', likes: 0, comments: 0, time: 'now' }); })}
      onMove={(i, dir) => update((d) => moveItem(d.feed, i, dir))}
      onRemove={(i) => update((d) => { d.feed.splice(i, 1); })}
      onDuplicate={(i) => update((d) => { d.feed.splice(i + 1, 0, cloneItem(d.feed[i], (o) => { o.id = uid(); })); })}
      render={(it, i) => (
        <>
          <div className="fk-row">
            <ImageField round value={it.avatar} onChange={(v) => patch(i, { avatar: v })} />
            <input className="fk-input" value={it.name} placeholder="Name" onChange={(e) => patch(i, { name: e.target.value })} />
            <input className="fk-input" value={it.handle} placeholder="handle" onChange={(e) => patch(i, { handle: e.target.value })} />
          </div>
          <textarea className="fk-input" value={it.text} onChange={(e) => patch(i, { text: e.target.value })} />
          <ImageField label="Photo" value={it.image} onChange={(v) => patch(i, { image: v })} />
          <div className="fk-rowline">
            <span>Likes</span><input className="fk-input" style={{ width: 70 }} type="number" value={it.likes} onChange={(e) => patch(i, { likes: +e.target.value })} />
            <span>Comments</span><input className="fk-input" style={{ width: 56 }} type="number" value={it.comments} onChange={(e) => patch(i, { comments: +e.target.value })} />
            <input className="fk-input" style={{ width: 54 }} value={it.time} onChange={(e) => patch(i, { time: e.target.value })} />
            <button type="button" className={`fk-chip ${it.verified ? 'on' : ''}`} onClick={() => patch(i, { verified: !it.verified })}>✓</button>
          </div>
        </>
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function ProfileContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const p = s.profile;
  const set = (patch: Partial<Scene['profile']>) => update((d) => { Object.assign(d.profile, patch); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="user" size={15} /> Profile</h3></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField round label="Avatar" value={p.avatar} onChange={(v) => set({ avatar: v })} />
        <Field label="Name"><input className="fk-input" value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Handle"><input className="fk-input" value={p.handle} onChange={(e) => set({ handle: e.target.value })} /></Field>
        <Field label="Bio"><textarea className="fk-input" rows={3} value={p.bio} onChange={(e) => set({ bio: e.target.value })} /></Field>
        <div className="fk-row">
          <div className="fk-grow"><Field label="Posts"><input className="fk-input" value={p.posts} onChange={(e) => set({ posts: +e.target.value || 0 })} /></Field></div>
          <div className="fk-grow"><Field label="Followers"><input className="fk-input" value={p.followers} onChange={(e) => set({ followers: e.target.value })} /></Field></div>
          <div className="fk-grow"><Field label="Following"><input className="fk-input" value={p.following} onChange={(e) => set({ following: e.target.value })} /></Field></div>
        </div>
        <Field label="Link"><input className="fk-input" value={p.link} onChange={(e) => set({ link: e.target.value })} /></Field>
        <div className="fk-sep" />
        <ImageField label="Banner / cover (X, Facebook, LinkedIn, Discord)" value={p.banner} onChange={(v) => set({ banner: v })} />
        <Toggle label="Verified badge" checked={p.verified} onChange={(v) => set({ verified: v })} />
        <Toggle label="Private account (lock on X)" checked={!!p.isPrivate} onChange={(v) => set({ isPrivate: v })} />
      </div>
      <div className="fk-sep" style={{ margin: '12px 0' }} />
      <div className="fk-card-title"><h3><Icon name="layers" size={15} /> Highlights</h3><span>Instagram circles</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
        {(p.highlights || []).map((h, i) => (
          <div key={h.id} className="fk-msg">
            <div className="fk-row">
              <ImageField round value={h.image} onChange={(v) => update((d) => { d.profile.highlights[i].image = v; })} />
              <input className="fk-input" value={h.name} onChange={(e) => update((d) => { d.profile.highlights[i].name = e.target.value; })} />
              <button className="fk-icon-btn" style={{ color: '#dc2626' }} title="Delete highlight" onClick={() => update((d) => { d.profile.highlights.splice(i, 1); })}><Icon name="trash" size={14} /></button>
            </div>
          </div>
        ))}
        <button type="button" className="fk-btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => update((d) => { (d.profile.highlights ||= []).push({ id: uid(), name: 'Highlight' }); })}>
          <Icon name="plus" size={14} /> Add highlight
        </button>
      </div>
      <div className="fk-card-title"><h3><Icon name="grid" size={15} /> Profile photo grid</h3><span>{p.grid.filter(Boolean).length}/{p.grid.length} photos</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
        {p.grid.map((img, i) => (
          <GridSlot key={i} value={img} index={i} onChange={(v) => update((d) => { d.profile.grid[i] = v || ''; })} />
        ))}
      </div>
      <div className="fk-row" style={{ marginTop: 8 }}>
        <button type="button" className="fk-btn sm" onClick={() => update((d) => { d.profile.grid = [...d.profile.grid, '', '', ''].slice(0, 24); })}><Icon name="plus" size={14} /> More slots</button>
        <button type="button" className="fk-btn sm ghost" onClick={() => update((d) => { d.profile.grid = d.profile.grid.map(() => ''); })}>Clear grid</button>
      </div>
    </div>
  );
}

function GridSlot({ value, index, onChange }: { value?: string; index: number; onChange: (v: string | undefined) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <button
      type="button"
      onClick={() => ref.current?.click()}
      title={`Photo ${index + 1}`}
      style={{
        position: 'relative', aspectRatio: '1/1', borderRadius: 9, overflow: 'hidden', padding: 0, cursor: 'pointer',
        border: '1px solid var(--line)', background: value ? 'transparent' : 'var(--panel-2)', color: 'var(--text-3)',
        display: 'grid', placeItems: 'center',
      }}
    >
      {value ? <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Icon name="image" size={16} />}
      {value && (
        <span
          role="button"
          title="Remove photo"
          onClick={(e) => { e.stopPropagation(); onChange(undefined); }}
          style={{ position: 'absolute', top: 3, right: 3, width: 18, height: 18, borderRadius: '50%', background: 'rgba(0,0,0,.65)', color: '#fff', display: 'grid', placeItems: 'center' }}
        >
          <Icon name="close" size={11} />
        </span>
      )}
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) { const fr = new FileReader(); fr.onload = () => onChange(String(fr.result)); fr.readAsDataURL(file); }
        e.currentTarget.value = '';
      }} />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Screens (lock / home)                                               */
/* ------------------------------------------------------------------ */

export function ScreensContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const sc = s.screens;
  const set = (p: Partial<Scene['screens']>) => update((d) => { Object.assign(d.screens, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="lock" size={15} /> Phone screens</h3></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <div>
          <span className="fk-label">Screen</span>
          <Seg value={sc.kind} options={[{ value: 'lock', label: 'Lock screen' }, { value: 'home', label: 'Home screen' }]} onChange={(v) => set({ kind: v })} />
        </div>
        <div className="fk-row">
          <div className="fk-grow"><Field label="Clock"><input className="fk-input" value={sc.clock} onChange={(e) => set({ clock: e.target.value })} /></Field></div>
          <div className="fk-grow"><Field label="Date"><input className="fk-input" value={sc.date} onChange={(e) => set({ date: e.target.value })} /></Field></div>
        </div>
        <ImageField label="Wallpaper" value={sc.wallpaper} onChange={(v) => set({ wallpaper: v })} />
        <Field label="App labels (one per line)"><textarea className="fk-input" rows={5} value={sc.apps.join('\n')} onChange={(e) => set({ apps: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} /></Field>
        <div className="fk-row" style={{ justifyContent: 'space-between' }}>
          <div className="fk-hint" style={{ flex: 1 }}>Nama app iOS asli (FaceTime, Photos, Mail, Weather, Wallet…) memakai ikon iOS. Dock: Phone, Safari, Messages, Music.</div>
          <button type="button" className="fk-btn" onClick={() => set({ apps: [...IOS_DEFAULT_APPS] })}>iOS default</button>
        </div>
        <div className="fk-label" style={{ marginTop: 4 }}>Widgets (home screen)</div>
        <div className="fk-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {IOS_WIDGET_KEYS.map((w) => {
            const on = (sc.widgets || []).includes(w);
            return (
              <button
                key={w}
                type="button"
                className="fk-btn"
                style={on ? { background: 'var(--accent, #4f7cff)', color: '#fff', borderColor: 'transparent' } : undefined}
                onClick={() => set({ widgets: on ? (sc.widgets || []).filter((x) => x !== w) : [...(sc.widgets || []), w] })}
              >
                {IOS_WIDGETS[w].name}
              </button>
            );
          })}
        </div>
        <div className="fk-label" style={{ marginTop: 4 }}>Widget settings</div>
        <div className="fk-col" style={{ gap: 8 }}>
          <div className="fk-hint" style={{ margin: 0 }}>Music widget</div>
          <ImageField label="Album cover" value={s.widget.musicCover} onChange={(v) => update((d) => { d.widget.musicCover = v; })} />
          <Field label="Song title"><input className="fk-input" value={s.widget.musicTitle} onChange={(e) => update((d) => { d.widget.musicTitle = e.target.value; })} /></Field>
          <Field label="Artist"><input className="fk-input" value={s.widget.musicArtist} onChange={(e) => update((d) => { d.widget.musicArtist = e.target.value; })} /></Field>
          <Field label="Progress (e.g. 42%)"><input className="fk-input" value={s.widget.musicProgress} onChange={(e) => update((d) => { d.widget.musicProgress = e.target.value; })} /></Field>
          <div className="fk-hint" style={{ margin: 0 }}>Weather widget</div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="City"><input className="fk-input" value={s.widget.weatherCity} onChange={(e) => update((d) => { d.widget.weatherCity = e.target.value; })} /></Field></div>
            <div style={{ width: 74 }}><Field label="Temp"><input className="fk-input" value={s.widget.weatherTemp} onChange={(e) => update((d) => { d.widget.weatherTemp = e.target.value; })} /></Field></div>
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Condition"><input className="fk-input" value={s.widget.weatherCond} onChange={(e) => update((d) => { d.widget.weatherCond = e.target.value; })} /></Field></div>
            <div className="fk-grow"><Field label="Hi / Lo"><input className="fk-input" value={s.widget.weatherHiLo} onChange={(e) => update((d) => { d.widget.weatherHiLo = e.target.value; })} /></Field></div>
          </div>
          <div className="fk-hint" style={{ margin: 0 }}>Calendar widget</div>
          <div className="fk-row">
            <div style={{ width: 74 }}><Field label="Weekday"><input className="fk-input" value={s.widget.calendarTop} onChange={(e) => update((d) => { d.widget.calendarTop = e.target.value; })} /></Field></div>
            <div style={{ width: 62 }}><Field label="Day"><input className="fk-input" value={s.widget.calendarDay} onChange={(e) => update((d) => { d.widget.calendarDay = e.target.value; })} /></Field></div>
            <div className="fk-grow"><Field label="Event 1"><input className="fk-input" value={s.widget.calendarEvent1} onChange={(e) => update((d) => { d.widget.calendarEvent1 = e.target.value; })} /></Field></div>
            <div className="fk-grow"><Field label="Event 2"><input className="fk-input" value={s.widget.calendarEvent2} onChange={(e) => update((d) => { d.widget.calendarEvent2 = e.target.value; })} /></Field></div>
          </div>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Clock city"><input className="fk-input" value={s.widget.clockCity} onChange={(e) => update((d) => { d.widget.clockCity = e.target.value; })} /></Field></div>
            <div style={{ width: 70 }}><Field label="Battery %"><input className="fk-input" value={s.widget.batteryPct} onChange={(e) => update((d) => { d.widget.batteryPct = e.target.value; })} /></Field></div>
            <div className="fk-grow"><Field label="Battery device"><input className="fk-input" value={s.widget.batteryDevice} onChange={(e) => update((d) => { d.widget.batteryDevice = e.target.value; })} /></Field></div>
            <div className="fk-grow"><Field label="Battery other"><input className="fk-input" value={s.widget.batteryOther} onChange={(e) => update((d) => { d.widget.batteryOther = e.target.value; })} /></Field></div>
          </div>
        </div>
        <div className="fk-label" style={{ marginTop: 4 }}>Notifications (lock &amp; home screen — any app)</div>
        <EditableList<LockNotif>
          title="Lock screen notifications"
          items={sc.notifs || []}
          addLabel="Add notification"
          onAdd={() => update((d) => { d.screens.notifs.push({ id: uid(), platform: d.platform === 'instagram' ? 'whatsapp' : 'instagram', name: 'New notification', text: 'Tap to edit the text', time: 'now' }); })}
          onMove={(i, dir) => update((d) => moveItem(d.screens.notifs, i, dir))}
          onRemove={(i) => update((d) => { d.screens.notifs.splice(i, 1); })}
          onDuplicate={(i) => update((d) => { d.screens.notifs.splice(i + 1, 0, cloneItem(d.screens.notifs[i], (o) => { o.id = uid(); })); })}
          render={(n, i) => (
            <>
              <div className="fk-row">
                <select className="fk-input" value={n.platform} onChange={(e) => update((d) => { d.screens.notifs[i].platform = e.target.value; })}>
                  {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{THEMES[p.id].name}</option>)}
                </select>
                <input className="fk-input" style={{ width: 60 }} value={n.time} onChange={(e) => update((d) => { d.screens.notifs[i].time = e.target.value; })} />
              </div>
              <input className="fk-input" value={n.name} placeholder="Sender" onChange={(e) => update((d) => { d.screens.notifs[i].name = e.target.value; })} />
              <input className="fk-input" value={n.text} placeholder="Notification text" onChange={(e) => update((d) => { d.screens.notifs[i].text = e.target.value; })} />
            </>
          )}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Display panel                                                       */
/* ------------------------------------------------------------------ */

const CHAT_SWATCHES = ['', '#d9fdd3', '#005c4b', '#0b84ff', '#fe2c55', '#eeffde', '#2b5278', '#95ec69', '#3797f0', '#e9e9eb', '#26252a', '#efefef', '#ffd1dc'];
const OUT_SWATCHES = ['#d9fdd3', '#005c4b', '#0b84ff', '#fe2c55', '#3797f0', '#eeffde', '#2b5278', '#95ec69', '#06c755', '#0084ff', '#25d366', '#5865f2', '#a855f7', '#111111'];
const IN_SWATCHES = ['#ffffff', '#efefef', '#e9e9eb', '#202c33', '#26252a', '#182533', '#2b2d31', '#f0f2f5', '#f1f1f1', '#282828', '#3a3b3c'];

export function DisplayPanel({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const t = THEMES[s.platform];
  const d = s.display;
  const set = (p: Partial<Scene['display']>) => update((x) => { Object.assign(x.display, p); });
  const fmtLabel = formatName(s.platform, s.format);
  const needs = displayNeeds(s.platform, s.format);
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name={d.dark ? 'moon' : 'sun'} size={15} /> Display · {fmtLabel}</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          {!needs.dark ? (
            <div className="fk-hint" style={{ margin: 0 }}>{fmtLabel} di {t.name} selalu memakai tampilan gelap bawaan aplikasinya, jadi mode terang tidak tersedia untuk format ini.</div>
          ) : (
            <>
              <Toggle label={`Dark mode (${t.name} · ${fmtLabel})`} checked={d.dark} onChange={(v) => set({ dark: v })} />
              <div className="fk-hint">Mode gelap/terang disimpan per platform dan per format — mengubah {fmtLabel} tidak mengubah format lain di {t.name}.</div>
            </>
          )}
          {needs.bubbles ? (
            <>
              <div className="fk-sep" />
              <Toggle label="Custom bubble colors" checked={d.showColors} onChange={(v) => set({ showColors: v })} />
              {d.showColors && (
                <>
                  <div>
                    <span className="fk-label">Outgoing bubbles</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      <Swatch color={d.dark ? t.outBgDark : t.outBg} active={!d.outColor} onClick={() => set({ outColor: '' })} />
                      {OUT_SWATCHES.map((c) => <Swatch key={c} color={c} active={d.outColor === c} onClick={() => set({ outColor: c })} />)}
                    </div>
                    <div className="fk-row">
                      <input type="color" value={d.outColor || (t.outBg.startsWith('#') ? t.outBg : '#0b84ff')} onChange={(e) => set({ outColor: e.target.value })} style={{ width: 40, height: 32, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--panel)', padding: 2 }} />
                      <input className="fk-input" value={d.outColor} placeholder="Platform default" onChange={(e) => set({ outColor: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <span className="fk-label">Incoming bubbles</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      <Swatch color={d.dark ? t.inBgDark : t.inBg} active={!d.inColor} onClick={() => set({ inColor: '' })} />
                      {IN_SWATCHES.map((c) => <Swatch key={c} color={c} active={d.inColor === c} onClick={() => set({ inColor: c })} />)}
                    </div>
                    <div className="fk-row">
                      <input type="color" value={d.inColor || (t.inBg.startsWith('#') ? t.inBg : '#ffffff')} onChange={(e) => set({ inColor: e.target.value })} style={{ width: 40, height: 32, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--panel)', padding: 2 }} />
                      <input className="fk-input" value={d.inColor} placeholder="Platform default" onChange={(e) => set({ inColor: e.target.value })} />
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="fk-hint" style={{ margin: 0 }}>Warna bubble &amp; wallpaper hanya berlaku untuk format chat — format {fmtLabel} memakai tampilan asli {t.name}.</div>
          )}
          {needs.wallpaper && (
            <>
              <div className="fk-sep" />
              <ImageField label={`Chat wallpaper · ${t.name} · ${fmtLabel}`} value={d.wallpaper} onChange={(v) => set({ wallpaper: v })} />
              <div>
                <span className="fk-label">Wallpaper dim ({d.wallpaperDim}%)</span>
                <input type="range" min={0} max={90} value={d.wallpaperDim} onChange={(e) => set({ wallpaperDim: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
              </div>
            </>
          )}
        </div>
      </div>
      <div style={{ height: 12 }} />
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="settings" size={15} /> Typography</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          {needs.fontSize && (
            <div>
              <span className="fk-label">{needs.bubbles ? 'Message' : 'Comment'} font size ({d.fontSize}px)</span>
              <input type="range" min={11} max={22} value={d.fontSize} onChange={(e) => set({ fontSize: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
            </div>
          )}
          {needs.radius && (
            <div>
              <span className="fk-label">Bubble corner radius ({d.bubbleRadius || t.radius}px)</span>
              <input type="range" min={0} max={26} value={d.bubbleRadius || t.radius} onChange={(e) => set({ bubbleRadius: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
            </div>
          )}
          {!needs.fontSize && !needs.radius && (
            <div className="fk-hint" style={{ margin: 0 }}>Format {fmtLabel} tidak memakai ukuran font chat atau radius bubble — teks mengikuti desain asli {t.name}.</div>
          )}
          <button type="button" className="fk-btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => set({ fontSize: 15, bubbleRadius: 0, outColor: '', inColor: '', wallpaperDim: 28 })}>Reset display</button>
          <div className="fk-hint">{PLATFORMS.find((p) => p.id === s.platform)?.name} · format {fmtLabel} · default bubble radius {t.radius}px.</div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Status panel (jam, battery, network)                                */
/* ------------------------------------------------------------------ */

export function StatusPanel({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const st = s.status;
  const set = (p: Partial<Scene['status']>) => update((x) => { Object.assign(x.status, p); });
  const dev = s.device;
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="settings" size={15} /> Time, battery &amp; network</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Clock (24h)"><input className="fk-input" value={st.clock} placeholder="09:41" onChange={(e) => set({ clock: e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Battery %"><input className="fk-input" type="number" min={1} max={100} value={st.battery} onChange={(e) => set({ battery: Math.max(1, Math.min(100, +e.target.value)) })} /></Field></div>
          </div>
          <Field label="Carrier / operator"><input className="fk-input" value={st.carrier} onChange={(e) => set({ carrier: e.target.value })} /></Field>
          <div>
            <span className="fk-label">Network type</span>
            <Seg value={st.network} options={[{ value: '5G', label: '5G' }, { value: 'LTE', label: 'LTE' }, { value: '4G', label: '4G' }, { value: 'Wi-Fi', label: 'Wi-Fi' }, { value: 'E', label: 'E' }]} onChange={(v) => set({ network: v })} />
          </div>
          <div>
            <span className="fk-label">Signal bars ({st.signal}/4)</span>
            <input type="range" min={1} max={4} value={st.signal} onChange={(e) => set({ signal: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
          </div>
          <Toggle label="Wi-Fi icon" checked={st.wifi} onChange={(v) => set({ wifi: v })} />
          <Toggle label="Show status bar" checked={st.show} onChange={(v) => set({ show: v })} />
          <div className="fk-hint">Carrier name and network type appear on Android; iPhone shows carrier + signal + Wi-Fi + battery.</div>
        </div>
      </div>
      <div style={{ height: 12 }} />
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="layers" size={15} /> Device</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <div>
            <span className="fk-label">Operating system</span>
            <Seg value={dev.kind} options={[{ value: 'iphone', label: 'iPhone' }, { value: 'android', label: 'Android' }]} onChange={(v) => update((d) => { d.device.kind = v; d.device.model = v === 'iphone' ? 'iPhone 16 Pro' : 'Pixel 9 Pro'; })} />
          </div>
          <Field label="Model">
            <select className="fk-input" value={dev.model} onChange={(e) => update((d) => { d.device.model = e.target.value; })}>
              {(dev.kind === 'iphone' ? ['iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 14', 'iPhone 13 mini', 'iPhone SE'] : ['Pixel 9 Pro', 'Pixel 8', 'Samsung Galaxy S25', 'Samsung Galaxy A55', 'Xiaomi 14', 'OnePlus 12']).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <Toggle label="Dynamic Island / punch hole" checked
            onChange={() => {}} />
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export function SettingsPanel({ s, update, onReset }: { s: Scene; update: (fn: (d: Scene) => void) => void; onReset: () => void }) {
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="file" size={15} /> Scene</h3></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <Field label="Scene name"><input className="fk-input" value={s.title} onChange={(e) => update((d) => { d.title = e.target.value; })} /></Field>
        <div className="fk-hint">Everything is stored in this browser (localStorage). Use Projects to keep multiple scenes.</div>
        <div className="fk-sep" />
        <button type="button" className="fk-btn sm danger" style={{ alignSelf: 'flex-start' }} onClick={onReset}><Icon name="rotate" size={14} /> Start fresh with this format</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Panel konten untuk format thefake: Email, Notice, Match, Call       */
/* ------------------------------------------------------------------ */

export function EmailContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const e = s.email;
  const set = (p: Partial<Scene['email']>) => update((d) => { Object.assign(d.email, p); });
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="file" size={15} /> Email</h3><span><BrandLogo id={s.platform} size={16} /> {THEMES[s.platform].name}</span></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <ImageField round label="Sender avatar" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
          <Field label="From (name)"><input className="fk-input" value={e.from} onChange={(ev) => set({ from: ev.target.value })} /></Field>
          <Field label="From (email)"><input className="fk-input" value={e.fromHandle} onChange={(ev) => set({ fromHandle: ev.target.value })} /></Field>
          <Field label="To"><input className="fk-input" value={e.to} onChange={(ev) => set({ to: ev.target.value })} /></Field>
          <Field label="Subject"><input className="fk-input" value={e.subject} onChange={(ev) => set({ subject: ev.target.value })} /></Field>
          <Field label="Body"><textarea className="fk-input" rows={6} value={e.body} onChange={(ev) => set({ body: ev.target.value })} /></Field>
          <Field label="Time"><input className="fk-input" value={e.time} onChange={(ev) => set({ time: ev.target.value })} /></Field>
          <Toggle label="Verified badge" checked={s.contact.verified} onChange={(v) => update((d) => { d.contact.verified = v; })} />
        </div>
      </div>
    </>
  );
}

export function NoticeContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const n = s.notice;
  const set = (p: Partial<Scene['notice']>) => update((d) => { Object.assign(d.notice, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="lock" size={15} /> Notice screen</h3></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField round label="Avatar" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
        <Field label="Account name"><input className="fk-input" value={s.contact.name} onChange={(ev) => update((d) => { d.contact.name = ev.target.value; })} /></Field>
        <Field label="Handle"><input className="fk-input" value={s.contact.handle} onChange={(ev) => update((d) => { d.contact.handle = ev.target.value; })} /></Field>
        <Field label="Title"><input className="fk-input" value={n.title} onChange={(ev) => set({ title: ev.target.value })} /></Field>
        <Field label="Body"><textarea className="fk-input" rows={4} value={n.body} onChange={(ev) => set({ body: ev.target.value })} /></Field>
        <Field label="Button label"><input className="fk-input" value={n.button} onChange={(ev) => set({ button: ev.target.value })} /></Field>
      </div>
    </div>
  );
}

export function ChannelContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const ch = s.channel;
  const set = (p: Partial<Scene['channel']>) => update((d) => { Object.assign(d.channel, p); });
  const patchPost = (i: number, p: Partial<Scene['channel']['posts'][number]>) => update((d) => { Object.assign(d.channel.posts[i], p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="users" size={15} /> Channel</h3></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField round label="Channel photo" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
        <Field label="Channel name"><input className="fk-input" value={ch.name} onChange={(ev) => set({ name: ev.target.value })} /></Field>
        <Field label="Subscribers"><input className="fk-input" value={ch.subscribers} onChange={(ev) => set({ subscribers: ev.target.value })} /></Field>
        <Field label="Bio"><textarea className="fk-input" rows={2} value={ch.bio} onChange={(ev) => set({ bio: ev.target.value })} /></Field>
      </div>
      <EditableList<Scene['channel']['posts'][number]>
        title="Channel posts"
        items={ch.posts}
        addLabel="Add post"
        onAdd={() => update((d) => { d.channel.posts.push({ id: uid(), text: 'New post', time: 'Just now', views: '0', reactions: '👍 0' }); })}
        onMove={(i, dir) => update((d) => moveItem(d.channel.posts, i, dir))}
        onRemove={(i) => update((d) => { d.channel.posts.splice(i, 1); })}
        render={(p, i) => (
          <>
            <textarea className="fk-input" rows={2} value={p.text} placeholder="Post text" onChange={(ev) => patchPost(i, { text: ev.target.value })} />
            <ImageField label="Post photo" value={p.image} onChange={(v) => patchPost(i, { image: v })} />
            <div className="fk-row">
              <input className="fk-input" value={p.time} placeholder="Time" onChange={(ev) => patchPost(i, { time: ev.target.value })} />
              <input className="fk-input" value={p.views} placeholder="Views" onChange={(ev) => patchPost(i, { views: ev.target.value })} />
              <input className="fk-input" value={p.reactions} placeholder="Reactions" onChange={(ev) => patchPost(i, { reactions: ev.target.value })} />
            </div>
          </>
        )}
      />
    </div>
  );
}

export function CallContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  if (s.platform === 'discord') {
    return (
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="video" size={15} /> Discord video call</h3><span><BrandLogo id="discord" size={16} /> Discord · 16:9</span></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <Field label="Nama peserta"><input className="fk-input" value={s.contact.name} onChange={(ev) => update((d) => { d.contact.name = ev.target.value; })} /></Field>
          <Field label="Durasi"><input className="fk-input" value={s.videoCall.duration} onChange={(ev) => update((d) => { d.videoCall.duration = ev.target.value; })} /></Field>
          <ImageField label="Foto video utama (16:9)" value={s.videoCall.otherPhoto} onChange={(v) => update((d) => { d.videoCall.otherPhoto = v; })} />
          <ImageField label="Foto strip kamera kamu" value={s.videoCall.myPhoto} onChange={(v) => update((d) => { d.videoCall.myPhoto = v; })} />
          <div className="fk-hint">Foto utama tampil penuh di frame 16:9; strip di bawah menampilkan kamera kamu dan peserta lain seperti layar VC Discord.</div>
        </div>
      </div>
    );
  }
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="phone" size={15} /> Incoming call</h3><span><BrandLogo id={s.platform} size={16} /> {THEMES[s.platform].name}</span></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField round label="Caller avatar" value={s.contact.avatar} onChange={(v) => update((d) => { d.contact.avatar = v; })} />
        <Field label="Caller name"><input className="fk-input" value={s.contact.name} onChange={(ev) => update((d) => { d.contact.name = ev.target.value; })} /></Field>
        <Field label="Handle / number"><input className="fk-input" value={s.contact.handle} onChange={(ev) => update((d) => { d.contact.handle = ev.target.value; })} /></Field>
        <Toggle label="Verified badge" checked={s.contact.verified} onChange={(v) => update((d) => { d.contact.verified = v; })} />
        <div className="fk-hint">Layar panggilan masuk mengikuti gaya call screen iOS untuk platform ini.</div>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/* Spotify — playlist & blend editors                                  */
/* ------------------------------------------------------------------ */

export function SpotifyPlaylistContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const sp = s.spotify;
  const set = (p: Partial<Scene['spotify']>) => update((d) => { Object.assign(d.spotify, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="music" size={15} /> Spotify playlist</h3><span>{sp.songs.length} lagu</span></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField label="Foto cover playlist" value={sp.playlistCover} onChange={(v) => set({ playlistCover: v })} />
        <Field label="Nama playlist"><input className="fk-input" value={sp.playlistName} onChange={(e) => set({ playlistName: e.target.value })} /></Field>
        <Field label="Deskripsi"><textarea className="fk-input" rows={2} value={sp.playlistDesc} onChange={(e) => set({ playlistDesc: e.target.value })} /></Field>
        <Field label="Pembuat"><input className="fk-input" value={sp.playlistCreator} onChange={(e) => set({ playlistCreator: e.target.value })} /></Field>
        <div className="fk-label" style={{ marginTop: 2 }}>Lagu (foto album bisa diunggah per lagu)</div>
        <EditableList<Scene['spotify']['songs'][number]>
          title="Lagu"
          items={sp.songs}
          addLabel="Tambah lagu"
          onAdd={() => update((d) => { d.spotify.songs.push({ id: uid(), title: 'Judul lagu', artist: 'Artis', dur: '3:00' }); })}
          onMove={(i, dir) => update((d) => moveItem(d.spotify.songs, i, dir))}
          onRemove={(i) => update((d) => { d.spotify.songs.splice(i, 1); })}
          onDuplicate={(i) => update((d) => { d.spotify.songs.splice(i + 1, 0, cloneItem(d.spotify.songs[i], (o) => { o.id = uid(); })); })}
          render={(song, i) => (
            <>
              <div className="fk-row">
                <ImageField value={song.album} onChange={(v) => update((d) => { d.spotify.songs[i].album = v; })} label="Album" />
                <input className="fk-input" style={{ width: 60 }} value={song.dur} onChange={(e) => update((d) => { d.spotify.songs[i].dur = e.target.value; })} />
              </div>
              <input className="fk-input" value={song.title} placeholder="Judul lagu" onChange={(e) => update((d) => { d.spotify.songs[i].title = e.target.value; })} />
              <input className="fk-input" value={song.artist} placeholder="Artis" onChange={(e) => update((d) => { d.spotify.songs[i].artist = e.target.value; })} />
            </>
          )}
        />
      </div>
    </div>
  );
}

export function SpotifyBlendContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const sp = s.spotify;
  const set = (p: Partial<Scene['spotify']>) => update((d) => { Object.assign(d.spotify, p); });
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="heart" size={15} /> Spotify Blend</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <ImageField round label="Foto teman (cover blend)" value={sp.blendCover} onChange={(v) => set({ blendCover: v })} />
          <Field label="Nama blend"><input className="fk-input" value={sp.blendName} onChange={(e) => set({ blendName: e.target.value })} /></Field>
          <Field label="Dengan"><input className="fk-input" value={sp.blendWith} onChange={(e) => set({ blendWith: e.target.value })} /></Field>
          <ImageField round label="Foto kamu (avatar profil)" value={s.profile.avatar} onChange={(v) => update((d) => { d.profile.avatar = v; })} />
        </div>
      </div>
      <div style={{ height: 12 }} />
      <SpotifyPlaylistContent s={s} update={update} />
    </>
  );
}

/* ------------------------------------------------------------------ */

/* BeReal — 2 foto (belakang besar + depan kecil), caption, countdown */
export function BeRealContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const b = s.bereal;
  const set = (p: Partial<Scene['bereal']>) => update((d) => { Object.assign(d.bereal, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="camera" size={15} /> BeReal</h3><span>{s.format === 'capture' ? 'Kamera' : 'Post'}</span></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <ImageField label="Foto besar (kamera belakang)" value={b.photo} onChange={(v) => set({ photo: v })} />
        <ImageField label="Foto kecil inset (kamera depan)" value={b.photoFront} onChange={(v) => set({ photoFront: v })} />
        <Field label="Caption"><input className="fk-input" value={b.caption} onChange={(e) => set({ caption: e.target.value })} /></Field>
        <Field label="Countdown (layar kamera)"><input className="fk-input" value={b.countdown} onChange={(e) => set({ countdown: e.target.value })} /></Field>
        <Field label="Nama / lokasi"><input className="fk-input" value={b.location} onChange={(e) => set({ location: e.target.value })} /></Field>
      </div>
    </div>
  );
}

/* Saldo — bank / e-wallet: hanya angka saldo yang diganti */
export function SaldoContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const d = s.saldo;
  const set = (p: Partial<Scene['saldo']>) => update((x) => { Object.assign(x.saldo, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="file" size={15} /> Saldo</h3><span>{formatName(s.platform, s.format)}</span></div>
      <div className="fk-col" style={{ gap: 10 }}>
        <Field label="Angka saldo (bisa diedit juga langsung di layar)">
          <input className="fk-input" value={d.amount} onChange={(e) => set({ amount: e.target.value })} placeholder="10.000.000.000" />
        </Field>
        <div className="fk-hint">Tulis angka dengan titik pemisah ribuan. Contoh: 10.000.000.000</div>
        <Field label="Nama pemilik"><input className="fk-input" value={d.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Nomor rekening / akun"><input className="fk-input" value={d.account} onChange={(e) => set({ account: e.target.value })} /></Field>
      </div>
    </div>
  );
}

/* Berita — TV live, breaking news, koran */
export function NewsContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const n = s.news;
  const set = (p: Partial<Scene['news']>) => update((d) => { Object.assign(d.news, p); });
  return (
    <div className="fk-card">
      <div className="fk-card-title"><h3><Icon name="live" size={15} /> Berita</h3><span>{formatName(s.platform, s.format)}</span></div>
      <div className="fk-col" style={{ gap: 10 }}>
        {(s.format === 'tv' || s.format === 'breaking' || s.format === 'koran') && (
          <ImageField label="Foto berita (latar / gambar utama)" value={n.image} onChange={(v) => set({ image: v })} />
        )}
        {(s.format === 'tv' || s.format === 'breaking') && (<>
          <Field label="Badge (breaking)"><input className="fk-input" value={n.badge} onChange={(e) => set({ badge: e.target.value })} /></Field>
          <Field label="Nama channel (TV)"><input className="fk-input" value={n.channel} onChange={(e) => set({ channel: e.target.value })} /></Field>
          <Field label="Headline"><textarea className="fk-input" rows={2} value={n.headline} onChange={(e) => set({ headline: e.target.value })} /></Field>
        </>)}
        {s.format === 'tv' && (
          <Field label="Teks banner bawah"><textarea className="fk-input" rows={2} value={n.text} onChange={(e) => set({ text: e.target.value })} /></Field>
        )}
        {s.format === 'tv' && (
          <Field label="Waktu"><input className="fk-input" value={n.time} onChange={(e) => set({ time: e.target.value })} /></Field>
        )}
        {s.format === 'breaking' && (<>
          <Field label="Judul berita"><textarea className="fk-input" rows={2} value={n.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Isi berita"><textarea className="fk-input" rows={4} value={n.body} onChange={(e) => set({ body: e.target.value })} /></Field>
          <Field label="Tombol"><input className="fk-input" value={n.button} onChange={(e) => set({ button: e.target.value })} /></Field>
          <Field label="Handle sosmed"><input className="fk-input" value={n.handle} onChange={(e) => set({ handle: e.target.value })} /></Field>
        </>)}
        {s.format === 'koran' && (<>
          <Field label="Nama koran (masthead)"><input className="fk-input" value={n.masthead} onChange={(e) => set({ masthead: e.target.value })} /></Field>
          <Field label="Judul berita"><textarea className="fk-input" rows={2} value={n.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Isi kolom berita"><textarea className="fk-input" rows={6} value={n.columns} onChange={(e) => set({ columns: e.target.value })} /></Field>
        </>)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function formatLabel(s: Scene) {
  return `${THEMES[s.platform].name} ${formatName(s.platform, s.format)}`;
}

export { defaultScene };
