import { IgNavIcon } from '../../components/IgNavIcon';
import { useRef, useState } from 'react';
import type { IgReelState } from './types';
import { demoIgReel } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  DotsIcon,
  MusicIcon,
  UserIcon,
  PlusIcon,
} from '../../components/TT';
import { ImagePlus, UserRound, X, Camera } from 'lucide-react';

export function IgReelGenerator() {
  const [r, setR] = useState<IgReelState>(() => demoIgReel());
  const imageRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const patch = (p: Partial<IgReelState>) => setR((c) => ({ ...c, ...p }));
  const pick = (key: 'image' | 'avatar') => (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => patch({ [key]: String(reader.result) } as Partial<IgReelState>);
    reader.readAsDataURL(file);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      {/* reel visual */}
      <div className="absolute inset-0">
        {r.image ? (
          <img src={r.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grain relative h-full w-full overflow-hidden bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045]">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/25 blur-2xl" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-black/25 blur-3xl" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      </div>

      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* reel header */}
      <div className="relative z-30 flex items-center justify-between px-4 pt-1">
        <span className="text-[20px] font-bold tracking-tight">Reels</span>
        <button aria-label="Buka kamera" className="grid h-9 w-9 place-items-center"><Camera size={23} strokeWidth={1.8} /></button>
      </div>

      {/* bottom info */}
      <div className="relative z-30 mt-auto flex items-end justify-between px-3 pb-3">
        <div className="flex max-w-[255px] flex-col gap-2 pl-0.5">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 overflow-hidden rounded-full ring-1 ring-white/70">
              {r.avatar ? (
                <img src={r.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush-300 to-blush-500 text-white">
                  <UserIcon size={16} />
                </div>
              )}
            </div>
            <span className="text-[12.5px] font-semibold">
              <Inline identity value={r.username} onCommit={(v) => patch({ username: v })} placeholder="@username" />
            </span>
            <button className="rounded-md border border-white/80 px-2.5 py-1 text-[10px] font-semibold">Ikuti</button>
          </div>
          <div className="text-[12px] leading-snug text-white/95">
            <Inline value={r.caption} onCommit={(v) => patch({ caption: v })} placeholder="Tulis caption…" multiline />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-white/90">
            <MusicIcon size={11} />
            <Inline value={r.sound} onCommit={(v) => patch({ sound: v })} placeholder="original sound" />
          </div>
        </div>

        {/* right rail */}
        <div className="flex w-[46px] flex-col items-center gap-[14px] pb-1">
          <button className="flex flex-col items-center gap-1">
            <HeartIcon size={27} />
            <span className="text-[10px] font-semibold">
              <Inline value={r.likes} onCommit={(v) => patch({ likes: v })} placeholder="21.7K" />
            </span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <CommentIcon size={26} />
            <span className="text-[10px] font-semibold">
              <Inline value={r.comments} onCommit={(v) => patch({ comments: v })} placeholder="1.4K" />
            </span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <ShareIcon size={25} />
            <span className="text-[10px] font-semibold">
              <Inline value={r.shares} onCommit={(v) => patch({ shares: v })} placeholder="982" />
            </span>
          </button>
          <BookmarkIcon size={23} />
          <div className="disc-spin mt-1 flex h-[38px] w-[38px] items-center justify-center rounded-full ring-2 ring-white/40">
            <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-gradient-to-br from-blush-300 to-blush-500">
              <MusicIcon size={12} />
            </div>
          </div>
        </div>
      </div>

      {/* bottom nav */}
      <div className="relative z-30 flex items-center justify-around border-t border-white/10 bg-black/90 px-3 pb-2 pt-2 text-white">
        <IgNavIcon name="home" />
        <IgNavIcon name="search" />
        <IgNavIcon name="reels" />
        <IgNavIcon name="create" />
        <div className="h-5 w-5 overflow-hidden rounded-full bg-gradient-to-br from-blush-300 to-blush-500" />
      </div>
      <div className="relative z-40 flex justify-center gap-2 border-t border-white/10 bg-black/90 px-2 py-2">
        <button onClick={() => imageRef.current?.click()} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-neutral-800"><ImagePlus size={14} /> Konten</button>
        <button onClick={() => avatarRef.current?.click()} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-neutral-800"><UserRound size={14} /> Profil</button>
        {(r.image || r.avatar) && <button onClick={() => patch({ image: null, avatar: null, imageName: '' })} aria-label="Hapus gambar" className="rounded-full bg-white px-2.5 py-1.5 text-neutral-800"><X size={14} /></button>}
      </div>
      <input ref={imageRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { pick('image')(e.target.files?.[0]); e.currentTarget.value = ''; }} />
      <input ref={avatarRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { pick('avatar')(e.target.files?.[0]); e.currentTarget.value = ''; }} />
    </div>
  );
}
