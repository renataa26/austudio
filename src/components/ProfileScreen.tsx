import { useSimulation } from './SimulationEditor';
import type { StoryState } from '../types';
import { StatusBar } from './StatusBar';
import { ArrowLeftIcon, GridIcon, PlayIcon, ReelsIcon, BookmarkIcon, UserIcon, VerifiedBadge, ChevronIcon } from './TT';

function Cover({ photo, title, idx }: { photo: string | null; title: string; idx: number }) {
  const grads = ['cover-grad-1', 'cover-grad-2', 'cover-grad-3'];
  return (
    <div className={`relative aspect-[3/4] overflow-hidden rounded-[3px] ${photo ? '' : grads[idx % 3]}`}>
      {photo ? (
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        <>
          <div className="grain absolute inset-0" />
          <div className="absolute inset-x-2 bottom-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/95 drop-shadow">
              {title.replace(/^Chapter \d+\s*[·-]?\s*/, '').slice(0, 30) || `Ch ${idx + 1}`}
            </div>
          </div>
        </>
      )}
      <div className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded bg-black/50 px-1 py-0.5 text-[9px] font-semibold text-white">
        <PlayIcon size={8} /> {idx === 2 ? '21.7K' : idx === 1 ? '8.9K' : '12.4K'}
      </div>
    </div>
  );
}

export function ProfileScreen({ story, onBack, onSelect }: { story: StoryState; onBack: () => void; onSelect: (i: number) => void }) {
  const { profile, chapters } = story;
  const contact = useSimulation()?.sim.contact?.replace(/^@+/, '');
  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#2b1a24]">
      <StatusBar story={story} light={false} />
      <div className="flex items-center justify-between px-4 pb-2 text-[#2b1a24]">
        <ArrowLeftIcon size={22} onClick={onBack} />
        <span className="text-[14px] font-semibold">@{(contact || profile.username)}</span>
        <ChevronIcon size={18} dir="right" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-24">
        <div className="flex flex-col items-center gap-2 px-5 pt-2">
          <div className="h-[86px] w-[86px] overflow-hidden rounded-full bg-gradient-to-br from-blush-300 to-blush-500 ring-2 ring-blush-100">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white">
                <UserIcon size={40} />
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[15px] font-bold">
            {contact || profile.displayName || profile.username}
            {profile.verified && <VerifiedBadge size={13} />}
          </div>
          <div className="text-[12.5px] text-[#8f7a87]">@{(contact || profile.username)} · Penulis AU</div>
          <div className="flex items-center gap-5 pt-1 text-[12.5px]">
            <span className="text-[#8f7a87]"><b className="text-[#2b1a24]">3</b> Mengikuti</span>
            <span className="text-[#8f7a87]"><b className="text-[#2b1a24]">12.8K</b> Pengikut</span>
            <span className="text-[#8f7a87]"><b className="text-[#2b1a24]">98.2K</b> Suka</span>
          </div>
          <div className="mt-1 flex gap-2">
            <button className="rounded-md bg-[#fe2c55] px-6 py-1.5 text-[12.5px] font-semibold text-white">Ikuti</button>
            <button className="rounded-md bg-[#f3eef1] px-4 py-1.5 text-[12.5px] font-semibold">Pesan</button>
          </div>
          <p className="mt-1 max-w-[250px] text-center text-[11.5px] leading-relaxed text-[#5c4452]">
            AU writer · Aaron & Kirana · chapter baru tiap Jumat · DM untuk kolaborasi
          </p>
        </div>

        <div className="mt-4 flex border-b border-[#f1e6eb] text-[#8f7a87]">
          <div className="flex flex-1 items-center justify-center border-b-2 border-[#2b1a24] pb-2 pt-1 text-[#2b1a24]"><GridIcon size={19} /></div>
          <div className="flex flex-1 items-center justify-center pb-2 pt-1"><ReelsIcon size={19} /></div>
          <div className="flex flex-1 items-center justify-center pb-2 pt-1"><BookmarkIcon size={18} /></div>
        </div>

        <div className="grid grid-cols-3 gap-[2px] p-[2px]">
          {chapters.map((ch, i) => (
            <button key={ch.id} onClick={() => onSelect(i)} className="text-left">
              <Cover photo={ch.photo} title={ch.title} idx={i} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
