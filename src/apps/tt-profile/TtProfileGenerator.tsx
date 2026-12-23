import { useState } from 'react';
import type { TtProfileState } from './types';
import { demoTtProfile } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import {
  ArrowLeftIcon,
  DotsIcon,
  GridIcon,
  ReelsIcon,
  BookmarkIcon,
  PlayIcon,
  UserIcon,
  VerifiedBadge,
  PlusIcon,
} from '../../components/TT';

function VideoCover({ v, idx }: { v: TtProfileState['videos'][0]; idx: number }) {
  const grads = [
    'from-blush-300 to-blush-500',
    'from-[#25f4ee] to-[#fe2c55]',
    'from-[#ffd3e2] to-[#db3574]',
  ];
  return (
    <div className={`relative aspect-[3/4] overflow-hidden bg-gradient-to-br ${grads[idx % 3]}`}>
      {v.image ? (
        <img src={v.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="grain absolute inset-0" />
      )}
      <div className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded bg-black/40 px-1 py-0.5 text-[9px] font-semibold text-white">
        <PlayIcon size={8} /> {v.views}
      </div>
      <div className="absolute inset-x-1 bottom-5 line-clamp-2 text-[8.5px] font-medium leading-tight text-white/90 drop-shadow">
        {v.caption}
      </div>
    </div>
  );
}

export function TtProfileGenerator() {
  const [p, setP] = useState<TtProfileState>(() => demoTtProfile());
  const patch = (patch: Partial<TtProfileState>) => setP((c) => ({ ...c, ...patch }));
  const patchVideo = (id: string, vp: Partial<TtProfileState['videos'][0]>) =>
    setP((c) => ({ ...c, videos: c.videos.map((v) => (v.id === id ? { ...v, ...vp } : v)) }));

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} light={false} />

      {/* header */}
      <div className="flex items-center justify-between px-3 pb-1">
        <ArrowLeftIcon size={21} />
        <span className="text-[14px] font-semibold">
          @<Inline identity value={p.username} onCommit={(v) => patch({ username: v })} placeholder="username" />
        </span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* profile info */}
        <div className="flex flex-col items-center gap-1.5 px-5 pt-2">
          <div className="h-[86px] w-[86px] overflow-hidden rounded-full bg-gradient-to-br from-blush-300 to-blush-500">
            {p.avatar ? (
              <img src={p.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white">
                <UserIcon size={40} />
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[15px] font-bold">
            <Inline identity value={p.displayName} onCommit={(v) => patch({ displayName: v })} placeholder="Nama" />
            {p.verified && <VerifiedBadge size={13} />}
          </div>
          <div className="flex items-center gap-5 pt-0.5 text-[12px]">
            <span className="text-neutral-500">
              <b className="text-black"><Inline value={p.following} onCommit={(v) => patch({ following: v })} placeholder="3" /></b> Mengikuti
            </span>
            <span className="text-neutral-500">
              <b className="text-black"><Inline value={p.followers} onCommit={(v) => patch({ followers: v })} placeholder="12.8K" /></b> Pengikut
            </span>
            <span className="text-neutral-500">
              <b className="text-black"><Inline value={p.likes} onCommit={(v) => patch({ likes: v })} placeholder="98.2K" /></b> Suka
            </span>
          </div>
          <div className="mt-1.5 flex gap-2">
            <button className="rounded-md bg-[#fe2c55] px-7 py-1.5 text-[12.5px] font-semibold text-white">Ikuti</button>
            <button className="rounded-md bg-neutral-100 px-4 py-1.5 text-[12.5px] font-semibold">Pesan</button>
            <button className="flex h-[30px] w-8 items-center justify-center rounded-md bg-neutral-100">
              <ChevronDown />
            </button>
          </div>
          <p className="mt-1.5 max-w-[270px] text-center text-[11.5px] leading-relaxed text-neutral-700">
            <Inline value={p.bio} onCommit={(v) => patch({ bio: v })} placeholder="Bio…" multiline />
          </p>
        </div>

        {/* tabs */}
        <div className="mt-3 flex border-b border-neutral-200 text-neutral-400">
          <div className="flex flex-1 items-center justify-center border-b-2 border-black pb-2 pt-1 text-black"><GridIcon size={18} /></div>
          <div className="flex flex-1 items-center justify-center pb-2 pt-1"><ReelsIcon size={18} /></div>
          <div className="flex flex-1 items-center justify-center pb-2 pt-1"><BookmarkIcon size={17} /></div>
        </div>

        {/* video grid */}
        <div className="grid grid-cols-3 gap-[2px] p-[2px]">
          {p.videos.map((v, i) => (
            <div key={v.id} className="group/vid relative">
              <VideoCover v={v} idx={i} />
              <input
                value={v.caption}
                onChange={(e) => patchVideo(v.id, { caption: e.target.value })}
                className="absolute inset-x-1 bottom-5 hidden rounded bg-black/70 px-1 text-[8.5px] text-white group-hover/vid:block"
                placeholder="caption"
              />
              <button
                onClick={() => patchVideo(v.id, { views: String(Math.max(0, parseInt(v.views) || 0) + 1) + 'K' })}
                className="absolute right-1 top-1 hidden rounded bg-black/60 px-1 text-[8px] text-white group-hover/vid:block"
              >
                +1K views
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
