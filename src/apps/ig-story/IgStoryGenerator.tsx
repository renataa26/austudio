import { useRef, useState } from 'react';
import type { IgStoryState } from './types';
import { demoIgStory } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { CloseIcon, DotsIcon, HeartIcon, ShareIcon, MusicIcon } from '../../components/TT';
import { ImagePlus, UserRound, X } from 'lucide-react';

export function IgStoryGenerator() {
  const [story, setStory] = useState<IgStoryState>(() => demoIgStory());
  const fileRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const patch = (p: Partial<IgStoryState>) => setStory((c) => ({ ...c, ...p }));

  const pick = (key: 'image' | 'bgImage' | 'avatar') => (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => patch({ [key]: String(reader.result) } as Partial<IgStoryState>);
    reader.readAsDataURL(file);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      {/* story image / gradient */}
      <div className="absolute inset-0" style={{ background: story.background }}>
        {story.bgImage ? (
          <img src={story.bgImage} alt="" className="h-full w-full object-cover" />
        ) : (
          story.image && <img src={story.image} alt="" className="h-full w-full object-cover" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35" />
      </div>

      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* Story progress sits just below the iPhone status area, like Instagram. */}
      <div className="relative z-30 flex gap-[3px] px-2 pt-0.5">
        <div className="h-[2px] flex-1 rounded-full bg-white" />
        <div className="h-[2px] flex-1 rounded-full bg-white/45" />
        <div className="h-[2px] flex-1 rounded-full bg-white/45" />
      </div>

      {/* story header */}
      <div className="relative z-30 flex items-center gap-2.5 px-3 pt-2">
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white/80">
          {story.avatar ? (
            <img src={story.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white/25 text-[13px] font-bold">
              {(story.username || '?').slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-semibold">
            <Inline identity value={story.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
          </div>
          {/* musik di bawah username sesuai referensi */}
          <div className="flex items-center gap-1 text-[10.5px] text-white/85">
            <MusicIcon size={10} />
            <Inline value={story.music} onCommit={(v) => patch({ music: v })} placeholder="nama musik" />
          </div>
        </div>
        <button aria-label="Opsi story" className="grid h-8 w-7 place-items-center"><DotsIcon size={18} /></button>
        <button aria-label="Tutup story" className="grid h-8 w-7 place-items-center"><CloseIcon size={20} /></button>
      </div>

      {/* text overlay */}
      <div className="relative z-20 mt-10 flex justify-center px-6">
        <div className="rounded-lg bg-black/25 px-4 py-3 text-center backdrop-blur-sm">
          <Inline
            value={story.textOverlay}
            onCommit={(v) => patch({ textOverlay: v })}
            placeholder="Tulis teks story…"
            multiline
            inputClassName="!bg-black/80 !text-white text-center"
            className="text-[19px] font-semibold leading-snug"
          />
        </div>
      </div>

      {/* bottom reply */}
      <div className="relative z-30 mt-auto flex items-center gap-2 px-3 pb-7">
        <div className="flex h-10 flex-1 items-center rounded-full border border-white/75 px-4">
          <span className="text-[12px] text-white/90">Balas ke {story.username}...</span>
        </div>
        <HeartIcon size={22} />
        <ShareIcon size={21} />
      </div>
      <div className="relative z-30 flex items-center justify-between px-3 pb-2 text-[10.5px] text-white/80">
        <span>
          <Inline value={story.timeAgo} onCommit={(v) => patch({ timeAgo: v })} placeholder="2j" /> yang lalu
        </span>
      </div>

      {/* panel upload foto */}
      <div className="relative z-40 flex justify-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-2 pb-3 pt-2">
        <div className="flex gap-1.5 rounded-2xl border border-white/15 bg-black/45 p-1.5 shadow-lg backdrop-blur-xl">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-[9.5px] font-bold text-ink-700"
          >
            <ImagePlus size={14} /> Foto Story
          </button>
          <button
            onClick={() => bgRef.current?.click()}
            className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-[9.5px] font-bold text-ink-700"
          >
            <ImagePlus size={14} /> Background
          </button>
          <button
            onClick={() => avatarRef.current?.click()}
            className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-[9.5px] font-bold text-ink-700"
          >
            <UserRound size={14} /> Avatar
          </button>
          {(story.image || story.bgImage || story.avatar) && (
            <button
              onClick={() => patch({ image: null, bgImage: null, avatar: null })}
              className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pick('image')(e.target.files?.[0] ?? null)} />
      <input ref={bgRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pick('bgImage')(e.target.files?.[0] ?? null)} />
      <input ref={avatarRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pick('avatar')(e.target.files?.[0] ?? null)} />
    </div>
  );
}
