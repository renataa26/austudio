import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { readLocal, writeLocal } from './StoryWorkspace';
import { ImagePicker } from './ImagePicker';

type Character = { id: string; name: string; role: string; description: string };
type Story = { characters: Character[]; chapters: unknown[] };
type Simulation = {
  theme: 'original' | 'light' | 'dark'; clock: string; battery: number; operator: string;
  wifi: boolean; island: boolean; status: boolean; home: boolean; overrides: boolean;
  characterId: string; contact: string;
  photos: Record<number, string>; selectedPhoto: number | null;
};
const defaults: Simulation = { theme: 'original', clock: '09:41', battery: 76, operator: 'XL Axiata', wifi: true, island: true, status: true, home: true, overrides: true, characterId: '', contact: '', photos: {}, selectedPhoto: null };
const Context = createContext<{ sim: Simulation; update: (patch: Partial<Simulation>) => void } | null>(null);
export const useSimulation = () => useContext(Context);

export function SimulationProvider({ generatorId, children }: { generatorId: string; children: ReactNode }) {
  const key = `au-simulation-${generatorId}`;
  const [sim, setSim] = useState<Simulation>(() => ({ ...defaults, ...readLocal<Partial<Simulation>>(key, {}) }));
  useEffect(() => { writeLocal(key, sim); }, [key, sim]);
  return <Context.Provider value={{ sim, update: patch => setSim(old => ({ ...old, ...patch })) }}>{children}</Context.Provider>;
}

export function SimulationEditor() {
  const context = useSimulation();
  const profile = readLocal<{ id?: string } | null>('au-current-profile', null);
  const key = 'au-story-' + (profile?.id ?? 'guest');
  const [story, setStory] = useState<Story>(() => readLocal(key, { characters: [], chapters: [] }));
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  if (!context) return null;
  const { sim, update } = context;
  const photoTarget = sim.selectedPhoto ?? 0;
  const field = 'mt-1 w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-[13px] text-ink-900 outline-none focus:border-blush-500';
  const label = 'block text-[12px] font-semibold text-ink-600';
  const addCharacter = () => {
    if (!newName.trim()) return;
    const character = { id: crypto.randomUUID(), name: newName.trim(), role: newRole.trim(), description: '' };
    const next = { ...story, characters: [...story.characters, character] };
    setStory(next); writeLocal(key, next);
    update({ characterId: character.id, contact: character.name });
    setNewName(''); setNewRole('');
  };
  return <section className="panel mb-4 space-y-4 p-4">
    <div><h2 className="text-[16px] font-extrabold text-ink-900">Editor Simulasi</h2><p className="mt-1 text-[12px] text-ink-500">Atur tampilan perangkat untuk preview cerita fiksi.</p></div>
    <label className={label}>Tema<select className={field} value={sim.theme} onChange={e => update({ theme: e.target.value as Simulation['theme'] })}><option value="original">Asli</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
    <div className="grid grid-cols-2 gap-3">
      <label className={label}>Jam<input className={field} type="time" value={sim.clock} onChange={e => update({ clock: e.target.value, overrides: true })}/></label>
      <label className={label}>Baterai (%)<input className={field} type="number" min="0" max="100" value={sim.battery} onChange={e => update({ battery: Math.max(0, Math.min(100, Number(e.target.value))), overrides: true })}/></label>
    </div>
    <label className={label}>Operator<input className={field} value={sim.operator} onChange={e => update({ operator: e.target.value, overrides: true })}/></label>
    <div className="space-y-2">{([['island', 'Tampilkan Dynamic Island'], ['status', 'Tampilkan Status Bar'], ['home', 'Tampilkan Home Indicator'], ['wifi', 'Tampilkan Wi-Fi']] as const).map(([key, title]) => <label key={key} className="flex items-center justify-between text-[13px] text-ink-700">{title}<input type="checkbox" className="accent-pink-500" checked={sim[key]} onChange={e => update({ [key]: e.target.checked, ...(key === 'wifi' ? { overrides: true } : {}) })}/></label>)}</div>
    <div className="border-t border-blush-100 pt-4">
      <h3 className="mb-2 text-[14px] font-extrabold text-ink-900">Foto preview</h3>
      <p className="mb-3 text-[12px] text-ink-500">Ketuk foto di layar HP untuk menggantinya langsung, atau gunakan pemilih ini untuk gambar preview pertama maupun foto yang terakhir diketuk.</p>
      <ImagePicker label={`Foto layar #${photoTarget + 1}`} value={sim.photos[photoTarget] ?? null} onChange={data => update({ photos: { ...sim.photos, [photoTarget]: data ?? '' } })} />
    </div>
    <div className="space-y-3 border-t border-blush-100 pt-4">
      <h3 className="text-[14px] font-extrabold text-ink-900">Karakter</h3>
      <label className={label}>Pilih karakter cerita<select className={field} value={sim.characterId} onChange={e => { const c = story.characters.find(x => x.id === e.target.value); update({ characterId: e.target.value, contact: c?.name ?? '' }); }}><option value="">Tanpa karakter</option>{story.characters.map(c => <option key={c.id} value={c.id}>{c.name}{c.role ? ` · ${c.role}` : ''}</option>)}</select></label>
      <label className={label}>Nama karakter di preview<input className={field} value={sim.contact} onChange={e => update({ contact: e.target.value })}/></label>
      <details><summary className="cursor-pointer text-[12px] font-semibold text-blush-600">Tambah karakter</summary><div className="mt-2 space-y-2"><input className={field} placeholder="Nama karakter" value={newName} onChange={e => setNewName(e.target.value)}/><input className={field} placeholder="Peran (opsional)" value={newRole} onChange={e => setNewRole(e.target.value)}/><button type="button" className="rounded-xl bg-pink-500 px-3 py-2 text-xs font-bold text-white disabled:opacity-50" disabled={!newName.trim()} onClick={addCharacter}>Simpan karakter</button></div></details>
    </div>
  </section>;
}
