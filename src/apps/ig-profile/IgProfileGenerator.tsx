import { useRef, useState } from 'react';
import type { IgProfileState } from './types';
import { demoIgProfile } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import {
  ArrowLeftIcon,
  GridIcon,
  ReelsIcon,
  BookmarkIcon,
  UserIcon,
  VerifiedBadge,
  PlusIcon,
  DotsIcon,
} from '../../components/TT';

function GridCell({ item, idx }: { item: IgProfileState['grid'][0]; idx: number }) {
  const grads = [
    'from-[#feda75] via-[#d62976] to-[#962fbf]',
    'from-[#fa7e1e] to-[#d62976]',
    'from-[#962fbf] to-[#4f5bd5]',
    'from-[#feda75] to-[#fa7e1e]',
    'from-[#d62976] to-[#962fbf]',
    'from-[#4f5bd5] to-[#962fbf]',
  ];
  return (
    <div className={`relative aspect-square overflow-hidden bg-gradient-to-br ${grads[idx % 6]}`}>
      {item.image ? (
        <img src={item.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <>
          <div className="grain absolute inset-0" />
          <div className="absolute inset-x-1 bottom-1 line-clamp-2 text-[8.5px] font-semibold leading-tight text-white/95 drop-shadow">
            {item.caption}
          </div>
        </>
      )}
    </div>
  );
}

export function IgProfileGenerator() {
  const [p, setP] = useState<IgProfileState>(() => demoIgProfile());
  const avatarRef = useRef<HTMLInputElement>(null);
  const highlightRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLInputElement>(null);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);
  const [activeGrid, setActiveGrid] = useState<string | null>(null);
  const patch = (pp: Partial<IgProfileState>) => setP((c) => ({ ...c, ...pp }));
  const patchGrid = (id: string, gp: Partial<IgProfileState['grid'][0]>) =>
    setP((c) => ({ ...c, grid: c.grid.map((g) => (g.id === id ? { ...g, ...gp } : g)) }));

  const readFile = (cb: (data: string) => void) => (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => cb(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* IG header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
        <ArrowLeftIcon size={20} />
        <span className="text-[14px] font-bold">
          @<Inline identity value={p.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
        </span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* profile info */}
        <div className="flex items-start gap-4 px-4 pt-3">
          <button
            onClick={() => avatarRef.current?.click()}
            className="h-[80px] w-[80px] shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#962fbf] p-[2.5px]"
            title="Klik untuk ganti foto profil"
          >
            <div className="h-full w-full overflow-hidden rounded-full bg-white">
              {p.avatar ? (
                <img src={p.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-400">
                  <UserIcon size={34} />
                </div>
              )}
            </div>
          </button>
          <div className="flex flex-1 items-center justify-around pt-2 text-center text-[12px]">
            <div>
              <div className="font-bold"><Inline value={p.posts} onCommit={(v) => patch({ posts: v })} placeholder="42" /></div>
              <div className="text-neutral-500">posts</div>
            </div>
            <div>
              <div className="font-bold"><Inline value={p.followers} onCommit={(v) => patch({ followers: v })} placeholder="12.8K" /></div>
              <div className="text-neutral-500">pengikut</div>
            </div>
            <div>
              <div className="font-bold"><Inline value={p.following} onCommit={(v) => patch({ following: v })} placeholder="312" /></div>
              <div className="text-neutral-500">mengikuti</div>
            </div>
          </div>
        </div>

        <div className="px-4 pt-2">
          <div className="flex items-center gap-1 text-[13.5px] font-bold">
            <Inline identity value={p.displayName} onCommit={(v) => patch({ displayName: v })} placeholder="Nama" />
            {p.verified && <VerifiedBadge size={12} />}
          </div>
          <div className="mt-0.5 whitespace-pre-line text-[12px] leading-snug text-neutral-700">
            <Inline value={p.bio} onCommit={(v) => patch({ bio: v })} placeholder="Bio…" multiline />
          </div>
        </div>

        {/* buttons */}
        <div className="mt-2.5 flex gap-1.5 px-4">
          <button className="flex-1 rounded-lg bg-[#0095f6] py-1.5 text-[12.5px] font-semibold text-white">Ikuti</button>
          <button className="flex-1 rounded-lg bg-neutral-100 py-1.5 text-[12.5px] font-semibold">Kirim Pesan</button>
          <button className="rounded-lg bg-neutral-100 px-2.5 py-1.5">
            <PlusIcon size={14} />
          </button>
        </div>

        {/* highlights */}
        <div className="mt-3 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
          {p.highlights.map((h) => (
            <div key={h.id} className="flex w-[62px] shrink-0 flex-col items-center gap-1">
              <button
                onClick={() => {
                  setActiveHighlight(h.id);
                  highlightRef.current?.click();
                }}
                className="h-[58px] w-[58px] overflow-hidden rounded-full bg-gradient-to-br from-[#feda75] to-[#d62976] p-[2px]"
                title="Klik untuk ganti foto highlight"
              >
                <div className="h-full w-full overflow-hidden rounded-full bg-white">
                  {h.image ? (
                    <img src={h.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-[9px] text-neutral-400">
                      {h.label.slice(0, 6)}
                    </div>
                  )}
                </div>
              </button>
              <span className="max-w-[62px] truncate text-[10px] text-neutral-600">{h.label}</span>
            </div>
          ))}
        </div>

        {/* tabs */}
        <div className="mt-2 flex border-t border-neutral-200 text-neutral-400">
          <div className="flex flex-1 items-center justify-center border-t-2 border-black py-2 text-black"><GridIcon size={18} /></div>
          <div className="flex flex-1 items-center justify-center py-2"><ReelsIcon size={18} /></div>
          <div className="flex flex-1 items-center justify-center py-2"><BookmarkIcon size={17} /></div>
        </div>

        {/* grid */}
        <div className="grid grid-cols-3 gap-[2px]">
          {p.grid.map((g, i) => (
            <div key={g.id} className="group/g relative">
              <div
                onClick={() => {
                  setActiveGrid(g.id);
                  gridRef.current?.click();
                }}
                title="Klik untuk ganti foto"
              >
                <GridCell item={g} idx={i} />
              </div>
              <div className="absolute inset-x-1 bottom-1 hidden rounded bg-black/60 px-1 py-0.5 group-hover/g:block">
                <input
                  value={g.caption}
                  onChange={(e) => patchGrid(g.id, { caption: e.target.value })}
                  className="w-full bg-transparent text-[8px] text-white outline-none"
                  placeholder="caption"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* input file tersembunyi */}
      <input
        ref={avatarRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => readFile((data) => patch({ avatar: data }))(e.target.files?.[0] ?? null)}
      />
      <input
        ref={highlightRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) =>
          readFile((data) =>
            setP((c) => ({
              ...c,
              highlights: c.highlights.map((h) => (h.id === activeHighlight ? { ...h, image: data } : h)),
            })),
          )(e.target.files?.[0] ?? null)
        }
      />
      <input
        ref={gridRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) =>
          readFile((data) => {
            if (activeGrid) patchGrid(activeGrid, { image: data });
          })(e.target.files?.[0] ?? null)
        }
      />
    </div>
  );
}
