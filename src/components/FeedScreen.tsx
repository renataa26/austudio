import { useEffect, useRef, useState } from 'react';
import type { StoryState } from '../types';
import { StatusBar } from './StatusBar';
import { Inline } from './Inline';
import {
  BookmarkIcon,
  CommentIcon,
  HeartIcon,
  HomeIcon,
  InboxIcon,
  MusicIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  UserIcon,
} from './TT';

function CountLabel({ value }: { value: string }) {
  return <span className="text-[12px] font-semibold text-white/95">{value}</span>;
}

function Avatar({ src, size = 44, ring = true }: { src: string | null; size?: number; ring?: boolean }) {
  return (
    <div
      className="relative shrink-0 rounded-full bg-gradient-to-br from-blush-300 to-blush-500"
      style={{
        width: size,
        height: size,
        boxShadow: ring ? '0 0 0 2px #fff' : undefined,
        overflow: 'hidden',
      }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-white">
          <UserIcon size={size * 0.5} />
        </div>
      )}
    </div>
  );
}

export function FeedScreen({
  story,
  chapterIdx,
  onEdit,
}: {
  story: StoryState;
  chapterIdx: number;
  onEdit: (patch: Partial<import('../types').Chapter> & Partial<import('../types').Profile>) => void;
}) {
  const ch = story.chapters[chapterIdx];
  const { profile, settings } = story;
  const [liked, setLiked] = useState(ch.liked);
  const [saved, setSaved] = useState(ch.favorited);
  const [following, setFollowing] = useState(ch.following);
  const [burst, setBurst] = useState(0);
  const lastTap = useRef(0);

  useEffect(() => {
    setLiked(ch.liked);
    setSaved(ch.favorited);
    setFollowing(ch.following);
  }, [ch.id, ch.liked, ch.favorited, ch.following]);

  const onVideoTap = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.editable-idle, .editable-live, button, input, textarea')) return;
    const now = Date.now();
    if (now - lastTap.current < 320) {
      setLiked(true);
      setBurst((b) => b + 1);
    }
    lastTap.current = now;
  };

  const captionParts = ch.caption.split(/(#[\p{L}\p{N}_.]+)/u);

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white" onClick={onVideoTap}>
      {/* video / chapter art */}
      <div className="absolute inset-0">
        {ch.photo ? (
          <img src={ch.photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grain relative h-full w-full overflow-hidden cover-grad-1">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/25 blur-2xl" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-blush-700/30 blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/40 to-transparent" />
            <div className="absolute inset-x-8 top-[128px] flex flex-col items-start gap-3">
              <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] backdrop-blur-sm">
                AU · Chapter {chapterIdx + 1}
              </span>
              <h1 className="text-[30px] font-extrabold leading-[1.08] tracking-[-0.02em]">
                {ch.title.replace(/^Chapter \d+\s*[·-]?\s*/, '') || ch.title}
              </h1>
              <p className="line-clamp-4 text-[13px] leading-relaxed text-white/85">
                {ch.caption.replace(/#[\p{L}\p{N}_.]+/gu, '').trim()}
              </p>
            </div>
          </div>
        )}
        {/* readability gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 via-black/10 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      </div>

      <StatusBar story={story} light />

      {/* tabs */}
      <div className="relative z-30 flex items-center justify-center gap-5 pb-2 pt-1 text-[15px]">
        <span className="text-white/65">Following</span>
        <span className="relative font-semibold text-white">
          For You
          <span className="absolute -bottom-2 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-white" />
        </span>
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white">
          <SearchIcon size={20} />
        </span>
      </div>

      {/* right rail */}
      <div className="relative z-30 mt-auto flex items-end justify-between px-3 pb-2">
        <div className="mb-1 flex max-w-[260px] flex-col gap-2 pl-1 tiktok-shadow">
          <div className="text-[16px] font-bold">
            <Inline
              identity
              value={`@${profile.username}`}
              onCommit={(v) => onEdit({ username: v.replace(/^@+/, '') })}
              placeholder="@username"
              inputClassName="mt-0.5"
            />
          </div>
          <div className="text-[13px] leading-snug text-white/90">
            <span className="font-semibold">
              <Inline
                identity
              value={`@${profile.username}`}
                onCommit={(v) => onEdit({ username: v.replace(/^@+/, '') })}
                placeholder="@username"
              />
            </span>{' '}
            <Inline
              value={ch.caption}
              onCommit={(v) => onEdit({ caption: v })}
              placeholder="Tulis caption AU…"
              multiline
              inputClassName="!bg-black/80 !text-white"
            />
          </div>
          <div className="flex items-center gap-1.5 text-[12.5px] text-white/90">
            <MusicIcon size={13} />
            <div className="relative w-[190px] overflow-hidden">
              <div className="flex w-max gap-8 whitespace-nowrap" style={{ animation: 'marquee 12s linear infinite' }}>
                <span>
                  <Inline
                    value={ch.sound}
                    onCommit={(v) => onEdit({ sound: v })}
                    placeholder="original sound - username"
                  />
                </span>
                <span>{ch.sound}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex w-[52px] flex-col items-center gap-[13px] pb-2">
          <div className="relative mb-1">
            <Avatar src={profile.avatar} size={44} />
            {!following && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFollowing(true);
                }}
                className="absolute -bottom-2 left-1/2 flex h-[19px] w-[19px] -translate-x-1/2 items-center justify-center rounded-full bg-[#fe2c55] text-white"
                aria-label="ikuti"
              >
                <PlusIcon size={11} />
              </button>
            )}
          </div>
          <button className="flex flex-col items-center gap-1" onClick={(e) => { e.stopPropagation(); setLiked((v) => !v); }}>
            <HeartIcon size={33} filled={liked} className={liked ? 'text-[#fe2c55] heart-pop' : 'text-white'} />
            <CountLabel value={ch.likes} />
          </button>
          <button className="flex flex-col items-center gap-1">
            <CommentIcon size={31} className="text-white" />
            <CountLabel value={ch.comments} />
          </button>
          <button className="flex flex-col items-center gap-1" onClick={(e) => { e.stopPropagation(); setSaved((v) => !v); }}>
            <BookmarkIcon size={29} filled={saved} className={saved ? 'text-[#fac800] heart-pop' : 'text-white'} />
            <CountLabel value={ch.favorites} />
          </button>
          <button className="flex flex-col items-center gap-1">
            <ShareIcon size={30} className="text-white" />
            <CountLabel value={ch.shares} />
          </button>
          <div className="disc-spin mt-1 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-gradient-to-br from-[#3a2a33] to-[#120c10] ring-2 ring-white/30">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blush-300 to-blush-500">
              <MusicIcon size={14} />
            </div>
          </div>
        </div>
      </div>

      {/* bottom nav */}
      <div className="relative z-30 flex items-center justify-around border-t border-white/10 bg-black/85 px-3 pb-6 pt-2 text-white">
        {[
          { icon: <HomeIcon size={23} filled />, label: 'Home', active: true },
          { icon: <SearchIcon size={23} />, label: 'Cari' },
          {
            icon: (
              <div className="relative flex h-[30px] w-[42px] items-center justify-center">
                <span className="absolute inset-0 rounded-[9px] bg-white" />
                <span className="absolute right-0 top-0 h-3 w-6 rounded-[9px] bg-[#25f4ee]" />
                <span className="absolute left-0 top-0 h-3 w-6 rounded-[9px] bg-[#fe2c55]" />
                <span className="relative text-black">
                  <PlusIcon size={17} />
                </span>
              </div>
            ),
            label: '',
          },
          { icon: <InboxIcon size={23} />, label: 'Inbox' },
          { icon: <UserIcon size={23} />, label: 'Profil' },
        ].map((item, i) => (
          <div key={i} className={`flex flex-col items-center gap-0.5 ${item.active ? 'text-white' : 'text-white/75'}`}>
            {item.icon}
            <span className="text-[10px] font-medium">{item.label}</span>
          </div>
        ))}
      </div>

      {burst > 0 && (
        <div key={burst} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <HeartIcon size={110} filled className="burst-heart text-white/90" />
        </div>
      )}

      {settings.showWatermark && (
        <div className="pointer-events-none absolute left-1/2 top-[92px] z-20 -translate-x-1/2 rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm">
          AU Studio
        </div>
      )}
    </div>
  );
}
