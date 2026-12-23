import { useState } from 'react';
import { BookOpen, ChevronLeft, PencilLine, Plus, Trash2, UsersRound, X } from 'lucide-react';

export type Profile = { id: string; name: string };
type Character = { id: string; name: string; role: string; description: string };
type Chapter = { id: string; title: string; body: string; characterIds: string[] };
type Story = { characters: Character[]; chapters: Chapter[] };

export function readLocal<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value) as T; }
  catch { return fallback; }
}
export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
}

export function StoryWorkspace({ page, profile, onNavigate }: {
  page: 'characters' | 'chapters'; profile: Profile | null;
  onNavigate: (page: 'home' | 'characters' | 'chapters' | 'generators') => void;
}) {
  const storageKey = 'au-story-' + (profile?.id ?? 'guest');
  const [story, setStory] = useState<Story>(() => readLocal(storageKey, { characters: [], chapters: [] }));
  const [editing, setEditing] = useState(false);
  const [id, setId] = useState('');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [role, setRole] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const isCharacter = page === 'characters';
  const saveStory = (next: Story) => { setStory(next); writeLocal(storageKey, next); };
  const start = (item?: Character | Chapter) => {
    setId(item?.id ?? '');
    setTitle(item ? ('name' in item ? item.name : item.title) : '');
    setDetail(item ? ('description' in item ? item.description : item.body) : '');
    setRole(item && 'role' in item ? item.role : '');
    setSelected(item && 'characterIds' in item ? item.characterIds : []);
    setEditing(true);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    const itemId = id || crypto.randomUUID();
    if (isCharacter) {
      const item = { id: itemId, name: title.trim(), role: role.trim(), description: detail.trim() };
      saveStory({ ...story, characters: id ? story.characters.map(c => c.id === id ? item : c) : [...story.characters, item] });
    } else {
      const item = { id: itemId, title: title.trim(), body: detail.trim(), characterIds: selected };
      saveStory({ ...story, chapters: id ? story.chapters.map(c => c.id === id ? item : c) : [...story.chapters, item] });
    }
    setEditing(false);
  };
  const remove = (itemId: string) => {
    if (!window.confirm('Hapus ' + (isCharacter ? 'karakter' : 'chapter') + ' ini?')) return;
    if (isCharacter) saveStory({
      characters: story.characters.filter(c => c.id !== itemId),
      chapters: story.chapters.map(c => ({ ...c, characterIds: c.characterIds.filter(x => x !== itemId) }))
    });
    else saveStory({ ...story, chapters: story.chapters.filter(c => c.id !== itemId) });
  };
  return <section className="au-workspace">
    <button className="au-back" onClick={() => onNavigate('home')}><ChevronLeft size={16}/> Beranda</button>
    <div className="au-work-head"><div><div className="au-kicker">STUDIO CERITA</div>
      <h1>{isCharacter ? 'Pembuat Karakter' : 'Chapter AU'}</h1>
      <p>{isCharacter ? 'Beri nama, peran, dan kepribadian untuk setiap tokoh.' : 'Tulis dan kelola chapter untuk cerita AU kamu.'}</p></div>
      {!editing && <button className="au-btn au-btn-primary" onClick={() => start()}><Plus size={18}/> {isCharacter ? 'Karakter baru' : 'Chapter baru'}</button>}
    </div>
    {editing && <form className="au-editor" onSubmit={submit}>
      <div className="au-editor-head"><h2>{id ? 'Edit' : 'Buat'} {isCharacter ? 'karakter' : 'chapter'}</h2>
      <button type="button" className="au-close" onClick={() => setEditing(false)} aria-label="Tutup editor"><X size={18}/></button></div>
      <label>{isCharacter ? 'Nama karakter' : 'Judul chapter'}<input required value={title} onChange={e => setTitle(e.target.value)} placeholder={isCharacter ? 'Nama tokoh' : 'Judul chapter'}/></label>
      {isCharacter && <label>Peran<input value={role} onChange={e => setRole(e.target.value)} placeholder="Misalnya protagonis"/></label>}
      <label>{isCharacter ? 'Kepribadian dan latar' : 'Isi cerita'}<textarea rows={isCharacter ? 5 : 12} value={detail} onChange={e => setDetail(e.target.value)} placeholder={isCharacter ? 'Tulis profil karakter…' : 'Mulai menulis cerita…'}/></label>
      {!isCharacter && story.characters.length > 0 && <fieldset><legend>Karakter dalam chapter</legend>
        {story.characters.map(c => <label className="au-check" key={c.id}><input type="checkbox" checked={selected.includes(c.id)} onChange={e => setSelected(e.target.checked ? [...selected, c.id] : selected.filter(x => x !== c.id))}/>{c.name}</label>)}
      </fieldset>}
      <button type="submit" className="au-btn au-btn-primary">Simpan</button>
    </form>}
    {!editing && (isCharacter ? story.characters.length === 0 : story.chapters.length === 0) && <div className="au-empty">
      <span className="au-feature-icon rose">{isCharacter ? <UsersRound size={25}/> : <BookOpen size={25}/>}</span>
      <h2>Belum ada {isCharacter ? 'karakter' : 'chapter'}</h2><p>Mulai dengan membuat yang pertama.</p>
      <button className="au-btn au-btn-outline" onClick={() => start()}><Plus size={16}/> Buat sekarang</button>
    </div>}
    {!editing && <div className="au-story-grid">{(isCharacter ? story.characters : story.chapters).map(item =>
      <article className="au-story-card" key={item.id}>
        <h2>{'name' in item ? item.name : item.title}</h2>
        {'role' in item && item.role && <span className="au-kicker">{item.role}</span>}
        <p>{'description' in item ? item.description : item.body}</p>
        <div className="au-card-actions"><button onClick={() => start(item)}><PencilLine size={16}/> Edit</button><button onClick={() => remove(item.id)}><Trash2 size={16}/> Hapus</button></div>
      </article>)}</div>}
  </section>;
}
