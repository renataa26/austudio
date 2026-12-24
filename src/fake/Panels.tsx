import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { THEMES, PLATFORMS, defaultScene, uid } from './data';
import type { Cmt, FeedItem, InboxItem, Msg, Notif, Scene } from './data';
import { Icon } from './icons';
import { BrandLogo } from './BrandLogo';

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
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="user" size={15} /> Story</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <ImageField label="Photo / background" value={st.photo} onChange={(v) => set({ photo: v })} />
          <Field label="Caption"><textarea className="fk-input" rows={2} value={st.caption} onChange={(e) => set({ caption: e.target.value })} /></Field>
          <Field label="Music"><input className="fk-input" value={st.music} onChange={(e) => set({ music: e.target.value })} /></Field>
          <div className="fk-row">
            <div className="fk-grow"><Field label="Time ago"><input className="fk-input" value={st.time} onChange={(e) => set({ time: e.target.value })} /></Field></div>
            <div className="fk-grow"><Field label="Progress (0–4)"><input className="fk-input" type="number" min={0} max={4} value={st.progress} onChange={(e) => set({ progress: Math.max(0, Math.min(4, +e.target.value)) })} /></Field></div>
          </div>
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

export function FeedContent({ s, update }: { s: Scene; update: (fn: (d: Scene) => void) => void }) {
  const patch = (i: number, p: Partial<FeedItem>) => update((d) => { Object.assign(d.feed[i], p); });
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
        <Field label="App labels (one per line)"><textarea className="fk-input" rows={4} value={sc.apps.join('\n')} onChange={(e) => set({ apps: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} /></Field>
        <div className="fk-hint">Lock screen notifications come from the Activity list (first three).</div>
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
  return (
    <>
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name={d.dark ? 'moon' : 'sun'} size={15} /> Platform appearance</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <Toggle label={`Dark mode (${t.name})`} checked={d.dark} onChange={(v) => set({ dark: v })} />
          {t.dark && <div className="fk-hint">{t.name} defaults to dark on this device. Turn it off to see the light variant.</div>}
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
          <div className="fk-sep" />
          <div className="fk-hint">Wallpaper, bubble colors and font size are saved per platform ({t.name}) — switching platform keeps the others untouched.</div>
          <ImageField label={`Chat wallpaper · ${t.name}`} value={d.wallpaper} onChange={(v) => set({ wallpaper: v })} />
          <div>
            <span className="fk-label">Wallpaper dim ({d.wallpaperDim}%)</span>
            <input type="range" min={0} max={90} value={d.wallpaperDim} onChange={(e) => set({ wallpaperDim: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
          </div>
        </div>
      </div>
      <div style={{ height: 12 }} />
      <div className="fk-card">
        <div className="fk-card-title"><h3><Icon name="settings" size={15} /> Typography</h3></div>
        <div className="fk-col" style={{ gap: 10 }}>
          <div>
            <span className="fk-label">Message font size ({d.fontSize}px)</span>
            <input type="range" min={11} max={22} value={d.fontSize} onChange={(e) => set({ fontSize: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
          </div>
          <div>
            <span className="fk-label">Bubble corner radius ({d.bubbleRadius || t.radius}px)</span>
            <input type="range" min={0} max={26} value={d.bubbleRadius || t.radius} onChange={(e) => set({ bubbleRadius: +e.target.value })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
          </div>
          <button type="button" className="fk-btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => set({ fontSize: 15, bubbleRadius: 0, outColor: '', inColor: '', wallpaperDim: 28 })}>Reset display</button>
          <div className="fk-hint">Current platform: {PLATFORMS.find((p) => p.id === s.platform)?.name} · default bubble radius {t.radius}px.</div>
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

export function formatLabel(s: Scene) {
  return `${THEMES[s.platform].name} ${s.format === 'screens' ? 'Screens' : s.format.charAt(0).toUpperCase() + s.format.slice(1)}`;
}

export { defaultScene };
