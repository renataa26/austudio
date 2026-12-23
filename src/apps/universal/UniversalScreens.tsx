import { AppGlyph } from '../../components/AppGlyph';
import { useRef, useState } from 'react';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { HeartIcon, CommentIcon, ShareIcon, BookmarkIcon, UserIcon, VerifiedBadge, DotsIcon } from '../../components/TT';

const uid = () => Math.random().toString(36).slice(2, 10);

function BellIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function PhoneDownIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 9c-3.5 0-6.7.9-9.3 2.5-.6.4-.8 1.2-.4 1.8l1.4 2c.4.6 1.2.8 1.8.4 1.9-1.1 4.1-1.7 6.5-1.7s4.6.6 6.5 1.7c.6.4 1.4.2 1.8-.4l1.4-2c.4-.6.2-1.4-.4-1.8C18.7 9.9 15.5 9 12 9Z" />
    </svg>
  );
}

function useFilePicker() {
  const ref = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<string | null>(null);
  const pick = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setData(String(reader.result));
    reader.readAsDataURL(file);
  };
  return { ref, data, pick, open: () => ref.current?.click() };
}

function UploadBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-full bg-blush-50 px-3 py-1 text-[10.5px] font-bold text-ink-700 ring-1 ring-blush-100">
      <AppGlyph glyph="📷" /> {label}
    </button>
  );
}

/* ============ LIVE: layar live streaming dengan penonton & komentar ============ */
export function UniversalLiveGenerator({ appName, accent = '#fe2c55' }: { appName: string; accent?: string }) {
  const [s, setS] = useState({
    username: 'kirana.au',
    title: 'Random aja nih sambil nunggu hujan reda 🌧',
    viewers: '1.2K',
    comments: [
      { id: uid(), user: 'dinda_au', text: 'halo kak, aku baru join' },
      { id: uid(), user: 'bagas.w', text: 'lagi ngapain nih?' },
      { id: uid(), user: 'sasa__au', text: 'kirain nggak live, hadir!' },
    ],
    image: null as string | null,
  });
  const fp = useFilePicker();
  const [draft, setDraft] = useState('');

  const send = () => {
    if (!draft.trim()) return;
    setS((c) => ({ ...c, comments: [...c.comments, { id: uid(), user: 'kamu', text: draft }] }));
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-[#3b0764] via-[#831843] to-black">
        {fp.data && <img src={fp.data} alt="" className="h-full w-full object-cover" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      </div>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* top row */}
      <div className="relative z-10 flex items-center gap-2 px-3 pt-1">
        <div className="flex items-center gap-2 rounded-full bg-black/35 p-1 pr-3 backdrop-blur-sm">
          <div className="h-8 w-8 overflow-hidden rounded-full ring-2" style={{ borderColor: accent, boxShadow: `0 0 0 2px ${accent}` }}>
            {fp.data ? (
              <img src={fp.data} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-white/20 text-[12px] font-bold">K</div>
            )}
          </div>
          <div className="leading-tight">
            <div className="text-[12px] font-bold">
              <Inline value={s.username} onCommit={(v) => setS((c) => ({ ...c, username: v }))} placeholder="username" />
            </div>
            <div className="text-[9.5px] text-white/80">{appName} Live</div>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          {s.viewers}
        </div>
        <div className="ml-auto rounded-full bg-black/35 px-2 py-1 backdrop-blur-sm">
          <DotsIcon size={15} />
        </div>
      </div>

      {/* title */}
      <div className="relative z-10 mt-3 px-4">
        <div className="inline-block rounded-lg bg-black/30 px-3 py-2 text-[13px] font-medium backdrop-blur-sm">
          <Inline value={s.title} onCommit={(v) => setS((c) => ({ ...c, title: v }))} placeholder="Judul live…" multiline />
        </div>
      </div>

      {/* comments stacked */}
      <div className="relative z-10 mt-auto max-h-[210px] space-y-1.5 overflow-y-auto px-3 pb-2 no-scrollbar">
        {s.comments.map((c) => (
          <div key={c.id} className="flex items-start gap-2 rounded-2xl bg-black/35 px-3 py-1.5 backdrop-blur-sm">
            <div className="mt-0.5 h-5 w-5 shrink-0 overflow-hidden rounded-full bg-white/25">
              <div className="flex h-full w-full items-center justify-center text-[9px] font-bold">{c.user.slice(0, 1).toUpperCase()}</div>
            </div>
            <div className="min-w-0 text-[11.5px] leading-snug">
              <span className="font-bold text-white/85">{c.user}</span>{' '}
              <Inline value={c.text} onCommit={(v) => setS((cs) => ({ ...cs, comments: cs.comments.map((x) => (x.id === c.id ? { ...x, text: v } : x)) }))} placeholder="tulis komentar…" />
            </div>
          </div>
        ))}
      </div>

      {/* input + actions */}
      <div className="relative z-10 flex items-center gap-2 px-3 pb-8">
        <div className="flex min-h-[36px] flex-1 items-center rounded-full border border-white/30 bg-black/30 px-3 backdrop-blur-sm">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Kirim komentar…"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-white/60"
            style={{ fontFamily: 'var(--color-ios-font)' }}
          />
        </div>
        <button onClick={send} className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: accent }}>
          <ShareIcon size={15} />
        </button>
        <HeartIcon size={22} />
      </div>

      <div className="relative z-20 -mb-12 flex justify-center">
        <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-blush-100">
          <UploadBtn label="Foto Live" onClick={fp.open} />
          {fp.data && <UploadBtn label="Hapus" onClick={() => {}} />}
        </div>
      </div>
      <input ref={fp.ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => fp.pick(e.target.files?.[0] ?? null)} />
    </div>
  );
}

/* ============ PROFILE: profil generik dengan avatar, cover, stats ============ */
export function UniversalProfileGenerator({ appName, accent = '#111' }: { appName: string; accent?: string }) {
  const [s, setS] = useState({
    username: 'kirana.au',
    displayName: 'Kirana AU',
    bio: 'cerita AU • bukan orang asli 🌙',
    followers: '12.4K',
    following: '318',
    posts: '86',
  });
  const avatar = useFilePicker();
  const cover = useFilePicker();

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      {/* cover */}
      <button onClick={cover.open} className="relative h-[110px] w-full shrink-0 overflow-hidden bg-gradient-to-br from-blush-200 to-blush-400" title="Klik ganti cover">
        {cover.data ? (
          <img src={cover.data} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="absolute bottom-1 right-2 text-[9px] font-bold text-white/80">+ cover</span>
        )}
      </button>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        <div className="flex items-end justify-between px-4">
          <button onClick={avatar.open} className="-mt-10 h-[76px] w-[76px] shrink-0 overflow-hidden rounded-full bg-white p-[3px]" title="Klik ganti foto profil">
            <div className="h-full w-full overflow-hidden rounded-full bg-neutral-200">
              {avatar.data ? (
                <img src={avatar.data} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-400">
                  <UserIcon size={30} />
                </div>
              )}
            </div>
          </button>
          <div className="mb-1 flex gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300">
              <DotsIcon size={14} />
            </div>
          </div>
        </div>

        <div className="px-4 pt-2">
          <div className="text-[16px] font-extrabold leading-tight">
            <Inline value={s.displayName} onCommit={(v) => setS((c) => ({ ...c, displayName: v }))} placeholder="Nama tampilan" />
          </div>
          <div className="text-[12px] text-neutral-500">
            @<Inline value={s.username} onCommit={(v) => setS((c) => ({ ...c, username: v }))} placeholder="username" />
          </div>
          <div className="mt-1.5 text-[12.5px] leading-snug">
            <Inline value={s.bio} onCommit={(v) => setS((c) => ({ ...c, bio: v }))} placeholder="bio…" multiline />
          </div>

          <div className="mt-3 flex gap-5 text-[12px]">
            <span><b>{s.posts}</b> postingan</span>
            <span><b>{s.followers}</b> pengikut</span>
            <span><b>{s.following}</b> mengikuti</span>
          </div>

          <div className="mt-3 flex gap-2">
            <button className="flex-1 rounded-lg py-1.5 text-[12px] font-bold text-white" style={{ background: accent }}>
              Ikuti
            </button>
            <button className="flex-1 rounded-lg border border-neutral-300 py-1.5 text-[12px] font-bold">Pesan</button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-[2px] border-t border-neutral-200">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex aspect-square items-center justify-center bg-neutral-100">
              <span className="text-[9px] text-neutral-400">foto {i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="-mb-12 flex justify-center gap-2">
        <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-blush-100">
          <UploadBtn label="Avatar" onClick={avatar.open} />
          <UploadBtn label="Cover" onClick={cover.open} />
        </div>
      </div>
      <input ref={avatar.ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => avatar.pick(e.target.files?.[0] ?? null)} />
      <input ref={cover.ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => cover.pick(e.target.files?.[0] ?? null)} />
    </div>
  );
}

/* ============ STORY: story generik dengan foto + teks + musik ============ */
export function UniversalStoryGenerator({ appName, bg = 'linear-gradient(160deg,#feda75,#fa7e1e,#d62976,#962fbf)' }: { appName: string; bg?: string }) {
  const [s, setS] = useState({
    username: 'kirana.au',
    text: 'hujan pertama bulan ini ☔',
    music: 'Sunset Drive - Lumen Waves',
    timeAgo: '2j',
  });
  const story = useFilePicker();
  const avatar = useFilePicker();

  return (
    <div className="absolute inset-0 flex flex-col bg-black text-white">
      <div className="absolute inset-0" style={{ background: bg }}>
        {story.data && <img src={story.data} alt="" className="h-full w-full object-cover" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35" />
      </div>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      <div className="relative z-10 flex items-center gap-2.5 px-3 pt-1">
        <button onClick={avatar.open} className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white/80">
          {avatar.data ? (
            <img src={avatar.data} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white/25 text-[13px] font-bold">
              {(s.username || '?').slice(0, 1).toUpperCase()}
            </div>
          )}
        </button>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-semibold">
            <Inline value={s.username} onCommit={(v) => setS((c) => ({ ...c, username: v }))} placeholder="username" />
          </div>
          <div className="flex items-center gap-1 text-[10.5px] text-white/85">
            <AppGlyph glyph="🎵" /> <Inline value={s.music} onCommit={(v) => setS((c) => ({ ...c, music: v }))} placeholder="nama musik" />
          </div>
        </div>
        <DotsIcon size={18} />
      </div>

      <div className="relative z-10 mt-2 flex gap-1 px-3">
        <div className="h-[2px] flex-1 rounded-full bg-white/40" />
        <div className="h-[2px] flex-1 rounded-full bg-white" />
      </div>

      <div className="relative z-10 mt-10 flex justify-center px-6">
        <div className="rounded-lg bg-black/25 px-4 py-3 text-center backdrop-blur-sm">
          <Inline
            value={s.text}
            onCommit={(v) => setS((c) => ({ ...c, text: v }))}
            placeholder="Tulis teks story…"
            multiline
            inputClassName="!bg-black/80 !text-white text-center"
            className="text-[19px] font-semibold leading-snug"
          />
        </div>
      </div>

      <div className="relative z-10 mt-auto flex items-center gap-2 px-3 pb-8">
        <div className="flex flex-1 items-center rounded-full border border-white/40 px-3 py-2">
          <span className="text-[12px] text-white/80">Kirim pesan</span>
        </div>
        <HeartIcon size={22} />
        <ShareIcon size={21} />
      </div>

      <div className="relative z-20 -mb-12 flex justify-center gap-2">
        <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-blush-100">
          <UploadBtn label="Foto Story" onClick={story.open} />
          <UploadBtn label="Avatar" onClick={avatar.open} />
        </div>
      </div>
      <input ref={story.ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => story.pick(e.target.files?.[0] ?? null)} />
      <input ref={avatar.ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => avatar.pick(e.target.files?.[0] ?? null)} />
    </div>
  );
}

/* ============ COMMENTS: kolom komentar ============ */
export function UniversalCommentsGenerator({ appName }: { appName: string }) {
  const [s, setS] = useState({
    caption: 'kapan-kapan kita ke sana lagi ya 🌊',
    likes: '12.4K',
    comments: [
      { id: uid(), user: 'dinda_au', text: 'kalian lucu banget dah', time: '2j', likes: '1.2K' },
      { id: uid(), user: 'bagas.w', text: 'ini yang kemarin kah?', time: '1j', likes: '892' },
      { id: uid(), user: 'sasa__au', text: 'semoga langgeng terus 🥹', time: '45m', likes: '2.1K' },
    ],
  });
  const [draft, setDraft] = useState('');

  const send = () => {
    if (!draft.trim()) return;
    setS((c) => ({ ...c, comments: [...c.comments, { id: uid(), user: 'kamu', text: draft, time: 'sekarang', likes: '0' }] }));
    setDraft('');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2.5">
        <span className="text-[14px] font-bold">Komentar</span>
        <DotsIcon size={16} />
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 no-scrollbar">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-neutral-200">
            <div className="flex h-full w-full items-center justify-center text-neutral-400">
              <UserIcon size={16} />
            </div>
          </div>
          <div className="min-w-0 text-[12px] leading-snug">
            <span className="font-bold">kirana.au</span>{' '}
            <Inline value={s.caption} onCommit={(v) => setS((c) => ({ ...c, caption: v }))} placeholder="caption…" multiline />
            <div className="mt-1 flex items-center gap-3 text-[10px] text-neutral-500">
              <span>{s.likes} suka</span>
              <span>Balas</span>
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-100 pt-3 text-[10px] font-semibold text-neutral-500">{s.comments.length} komentar</div>

        {s.comments.map((c) => (
          <div key={c.id} className="flex items-start gap-2.5">
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-neutral-200">
              <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-neutral-500">
                {c.user.slice(0, 1).toUpperCase()}
              </div>
            </div>
            <div className="min-w-0 flex-1 text-[12px] leading-snug">
              <span className="font-bold">{c.user}</span>{' '}
              <Inline
                value={c.text}
                onCommit={(v) => setS((cs) => ({ ...cs, comments: cs.comments.map((x) => (x.id === c.id ? { ...x, text: v } : x)) }))}
                placeholder="tulis komentar…"
                multiline
              />
              <div className="mt-1 flex items-center gap-3 text-[10px] text-neutral-500">
                <span>{c.time}</span>
                <span>{c.likes} suka</span>
                <span>Balas</span>
              </div>
            </div>
            <HeartIcon size={13} />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-neutral-200 px-3 py-2">
        <div className="flex min-h-[36px] flex-1 items-center rounded-full bg-neutral-100 px-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            placeholder={`Tambahkan komentar…`}
            className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-neutral-400"
            style={{ fontFamily: 'var(--color-ios-font)' }}
          />
        </div>
        <button onClick={send} className="text-[12px] font-bold" style={{ color: draft.trim() ? '#007aff' : '#c7c7cc' }}>
          Posting
        </button>
      </div>
    </div>
  );
}

/* ============ NOTES: notes IG di atas DM ============ */
export function UniversalNotesGenerator() {
  const [s, setS] = useState({
    myNote: 'sedang hujan ☔',
    notes: [
      { id: uid(), user: 'dinda_au', note: 'mau nonton bareng?' },
      { id: uid(), user: 'bagas.w', note: 'ngantuk banget' },
      { id: uid(), user: 'sasa__au', note: 'jangan lupa minum air 🥤' },
    ],
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-[16px] font-extrabold tracking-tight">kirana.au</span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 no-scrollbar">
        <div className="mt-2 flex gap-4 overflow-x-auto pb-3 no-scrollbar">
          {/* my note */}
          <div className="flex w-[70px] shrink-0 flex-col items-center gap-1">
            <div className="relative">
              <div className="h-[58px] w-[58px] overflow-hidden rounded-full bg-neutral-200">
                <div className="flex h-full w-full items-center justify-center text-neutral-400">
                  <UserIcon size={24} />
                </div>
              </div>
              <div className="absolute -top-6 left-1/2 w-[110px] -translate-x-1/2 rounded-2xl bg-neutral-100 px-2 py-1.5 text-center text-[9.5px] leading-tight shadow-sm">
                <Inline value={s.myNote} onCommit={(v) => setS((c) => ({ ...c, myNote: v }))} placeholder="tulis note…" />
              </div>
            </div>
            <span className="text-[10px] text-neutral-600">Note kamu</span>
          </div>

          {s.notes.map((n) => (
            <div key={n.id} className="flex w-[70px] shrink-0 flex-col items-center gap-1">
              <div className="relative">
                <div className="h-[58px] w-[58px] overflow-hidden rounded-full bg-gradient-to-br from-[#feda75] to-[#d62976] p-[2px]">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-[10px] font-bold text-neutral-500">
                    {n.user.slice(0, 1).toUpperCase()}
                  </div>
                </div>
                <div className="absolute -top-6 left-1/2 w-[110px] -translate-x-1/2 rounded-2xl bg-neutral-100 px-2 py-1.5 text-center text-[9.5px] leading-tight shadow-sm">
                  <Inline
                    value={n.note}
                    onCommit={(v) => setS((c) => ({ ...c, notes: c.notes.map((x) => (x.id === n.id ? { ...x, note: v } : x)) }))}
                    placeholder="tulis note…"
                  />
                </div>
              </div>
              <span className="max-w-[70px] truncate text-[10px] text-neutral-600">{n.user}</span>
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-neutral-100 pt-3">
          <span className="text-[14px] font-bold">Pesan</span>
          <DotsIcon size={16} />
        </div>

        <div className="mt-3 space-y-3">
          {s.notes.map((n) => (
            <div key={n.id} className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-neutral-200">
                <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-neutral-500">
                  {n.user.slice(0, 1).toUpperCase()}
                </div>
              </div>
              <div className="min-w-0 flex-1 text-[12px]">
                <div className="font-bold">{n.user}</div>
                <div className="truncate text-neutral-500">{n.note} · 2j</div>
              </div>
              <DotsIcon size={15} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============ INBOX: kotak masuk notifikasi ============ */
export function UniversalInboxGenerator({ appName }: { appName: string }) {
  const [s, setS] = useState({
    notifs: [
      { id: uid(), user: 'dinda_au', text: 'menyukai videomu', time: '2m', type: 'like' },
      { id: uid(), user: 'bagas.w', text: 'mulai mengikuti kamu', time: '15m', type: 'follow' },
      { id: uid(), user: 'sasa__au', text: 'mengomentari: "kapan-kapan ya"', time: '1j', type: 'comment' },
      { id: uid(), user: 'raka_au', text: 'menyebut kamu dalam komentar', time: '3j', type: 'mention' },
    ],
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
        <span className="text-[16px] font-extrabold tracking-tight">Kotak Masuk</span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-2 no-scrollbar">
        {s.notifs.map((n) => (
          <div key={n.id} className="flex items-center gap-3 rounded-xl px-1 py-2">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-neutral-200">
              <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-neutral-500">
                {n.user.slice(0, 1).toUpperCase()}
              </div>
            </div>
            <div className="min-w-0 flex-1 text-[12px] leading-snug">
              <span className="font-bold">{n.user}</span>{' '}
              <Inline
                value={n.text}
                onCommit={(v) => setS((c) => ({ ...c, notifs: c.notifs.map((x) => (x.id === n.id ? { ...x, text: v } : x)) }))}
                placeholder="aktivitas…"
              />
              <span className="text-neutral-400"> · {n.time}</span>
            </div>
            {n.type === 'follow' ? (
              <button className="rounded-lg bg-[#fe2c55] px-3 py-1 text-[11px] font-bold text-white">Ikuti</button>
            ) : (
              <div className="h-9 w-9 shrink-0 rounded bg-neutral-100" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ LIST: daftar lagu / queue ============ */
export function UniversalListGenerator({ appName }: { appName: string }) {
  const [s, setS] = useState({
    title: 'Antrian',
    tracks: [
      { id: uid(), title: 'Sunset Drive', artist: 'Lumen Waves', dur: '3:42' },
      { id: uid(), title: 'Hujan Pertama', artist: 'Kota Hujan', dur: '4:15' },
      { id: uid(), title: 'Midnight Coffee', artist: 'Aurel & Rina', dur: '3:28' },
      { id: uid(), title: 'Pulang', artist: 'Senja Band', dur: '5:01' },
    ],
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-[#121212] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-[18px] font-extrabold tracking-tight">
          <Inline value={s.title} onCommit={(v) => setS((c) => ({ ...c, title: v }))} placeholder="judul daftar" />
        </span>
        <DotsIcon size={17} />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 no-scrollbar">
        {s.tracks.map((t, i) => (
          <div key={t.id} className="flex items-center gap-3 rounded-lg px-1 py-2">
            <div className={`h-11 w-11 shrink-0 overflow-hidden rounded ${i === 0 ? 'ring-1 ring-[#1db954]' : 'bg-neutral-800'}`}>
              <div className="flex h-full w-full items-center justify-center bg-neutral-800 text-[10px] text-neutral-500">
                {i === 0 ? <AppGlyph glyph='▶' /> : i + 1}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className={`truncate text-[13px] font-semibold ${i === 0 ? 'text-[#1db954]' : ''}`}>
                <Inline
                  value={t.title}
                  onCommit={(v) => setS((c) => ({ ...c, tracks: c.tracks.map((x) => (x.id === t.id ? { ...x, title: v } : x)) }))}
                  placeholder="judul lagu"
                />
              </div>
              <div className="truncate text-[11px] text-neutral-400">
                <Inline
                  value={t.artist}
                  onCommit={(v) => setS((c) => ({ ...c, tracks: c.tracks.map((x) => (x.id === t.id ? { ...x, artist: v } : x)) }))}
                  placeholder="artis"
                />
              </div>
            </div>
            <span className="text-[11px] text-neutral-400">{t.dur}</span>
            <DotsIcon size={14} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ CALL: layar panggilan (missed / voice / video) ============ */
export function UniversalCallScreenGenerator({ appName }: { appName: string }) {
  const [s, setS] = useState({
    contactName: 'Aaron',
    status: 'Panggilan tidak terjawab',
    duration: '00:00',
  });

  return (
    <div className="absolute inset-0 flex flex-col items-center bg-gradient-to-b from-[#2b2b2f] to-[#111114] text-white">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      <div className="mt-16 flex flex-col items-center gap-3">
        <div className="h-24 w-24 overflow-hidden rounded-full bg-neutral-700 ring-4 ring-white/10">
          <div className="flex h-full w-full items-center justify-center text-[36px] font-bold text-neutral-400">
            {(s.contactName || '?').slice(0, 1).toUpperCase()}
          </div>
        </div>
        <div className="text-[24px] font-bold">
          <Inline value={s.contactName} onCommit={(v) => setS((c) => ({ ...c, contactName: v }))} placeholder="nama kontak" />
        </div>
        <div className="text-[13px] text-neutral-400">
          <Inline value={s.status} onCommit={(v) => setS((c) => ({ ...c, status: v }))} placeholder="status panggilan" />
        </div>
      </div>

      <div className="mt-auto mb-16 grid grid-cols-3 gap-6">
        <div className="flex flex-col items-center gap-1.5">
          <button className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur">
            <BellIcon size={22} />
          </button>
          <span className="text-[10px] text-white/70">ingatkan</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <button className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur">
            <CommentIcon size={22} />
          </button>
          <span className="text-[10px] text-white/70">pesan</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <button className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e11d48]">
            <PhoneDownIcon size={24} />
          </button>
          <span className="text-[10px] text-white/70">akhiri</span>
        </div>
      </div>
    </div>
  );
}

/* ============ MAP: peta dengan lokasi teman ============ */
export function UniversalMapGenerator() {
  const [s, setS] = useState({
    friends: [
      { id: uid(), user: 'dinda_au', place: 'Taman Kota', x: '30%', y: '35%' },
      { id: uid(), user: 'bagas.w', place: 'Kampus', x: '62%', y: '48%' },
      { id: uid(), user: 'sasa__au', place: 'Mall', x: '45%', y: '68%' },
    ],
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-[#e8e8ed] text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      {/* peta placeholder */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#dfe6dc]">
        <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg,#dfe6dc 0,#dfe6dc 40px,#d5ddd2 40px,#d5ddd2 41px), repeating-linear-gradient(90deg,transparent 0,transparent 40px,#d5ddd2 40px,#d5ddd2 41px)' }} />
        <div className="absolute left-0 right-0 top-1/3 h-6 bg-[#f5f0e8] rotate-[-6deg]" />
        <div className="absolute left-0 right-0 top-2/3 h-8 bg-[#f5f0e8] rotate-[4deg]" />

        {/* avatar teman */}
        {s.friends.map((f) => (
          <div key={f.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: f.x, top: f.y }}>
            <div className="flex flex-col items-center">
              <div className="rounded-2xl bg-black/80 px-2 py-1 text-[9px] font-bold text-white">{f.place}</div>
              <div className="mt-1 h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-[#feda75] to-[#d62976] p-[2px]">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-[10px] font-bold text-neutral-600">
                  {f.user.slice(0, 1).toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* panel bawah */}
        <div className="absolute inset-x-2 bottom-2 rounded-2xl bg-white p-3 shadow-lg">
          <div className="text-[13px] font-bold">Teman di sekitar</div>
          <div className="mt-1.5 space-y-1.5">
            {s.friends.slice(0, 2).map((f) => (
              <div key={f.id} className="flex items-center gap-2">
                <div className="h-8 w-8 overflow-hidden rounded-full bg-neutral-200">
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-neutral-500">
                    {f.user.slice(0, 1).toUpperCase()}
                  </div>
                </div>
                <div className="min-w-0 flex-1 text-[11px]">
                  <span className="font-bold">{f.user}</span> <span className="text-neutral-500">di {f.place}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ SERVER: daftar channel Discord ============ */
export function UniversalServerGenerator() {
  const [s, setS] = useState({
    serverName: 'AU Studio Server',
    channels: [
      { id: uid(), name: 'obrolan-umum', type: 'text' },
      { id: uid(), name: 'info-au', type: 'text' },
      { id: uid(), name: 'foto-random', type: 'text' },
      { id: uid(), name: 'Voice Umum', type: 'voice' },
    ],
  });

  return (
    <div className="absolute inset-0 flex bg-[#36393f] text-white">
      {/* server rail */}
      <div className="flex w-[58px] shrink-0 flex-col items-center gap-2 bg-[#202225] py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-[16px] bg-[#5865f2] text-[14px] font-extrabold">A</div>
        <div className="h-[2px] w-8 rounded bg-white/20" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex h-10 w-10 items-center justify-center rounded-[16px] bg-[#36393f] text-[12px] font-bold text-white/70">
            {['B', 'C', 'D'][i]}
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

        <div className="flex items-center justify-between px-3 py-2.5 shadow-md">
          <span className="text-[14px] font-extrabold">
            <Inline value={s.serverName} onCommit={(v) => setS((c) => ({ ...c, serverName: v }))} placeholder="nama server" />
          </span>
          <DotsIcon size={16} />
        </div>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 py-2 no-scrollbar">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white/40">Channel teks</div>
          {s.channels.map((c) => (
            <div key={c.id} className="flex items-center gap-2 rounded px-2 py-1.5 text-[12.5px] text-white/70 hover:bg-white/5">
              <span className="text-white/40">{c.type === 'voice' ? <AppGlyph glyph='🔊' /> : '#'}</span>
              <Inline
                value={c.name}
                onCommit={(v) => setS((cs) => ({ ...cs, channels: cs.channels.map((x) => (x.id === c.id ? { ...x, name: v } : x)) }))}
                placeholder="nama-channel"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============ FEED: feed banyak post (LinkedIn, dsb) ============ */
export function UniversalFeedGenerator({ appName }: { appName: string }) {
  const [s, setS] = useState({
    posts: [
      { id: uid(), user: 'Kirana AU', role: 'Mahasiswa Sastra • UI', text: 'Alhamdulillah, hari ini aku diterima di tempat magang yang aku impikan 🥹', time: '2j', likes: '1.2K', comments: '84' },
      { id: uid(), user: 'Bagas W', role: 'Software Engineer', text: 'Tips buat yang baru mulai belajar coding: jangan cuma nonton tutorial, langsung bikin project kecil.', time: '5j', likes: '3.4K', comments: '212' },
    ],
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f4f2ee] text-[#111]">
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: false, showWatermark: false }} />

      <div className="flex items-center gap-2 border-b border-neutral-200 bg-white px-3 py-2">
        <span className="text-[15px] font-extrabold tracking-tight" style={{ color: '#0a66c2' }}>{appName}</span>
        <div className="ml-auto h-8 w-8 overflow-hidden rounded-full bg-neutral-200">
          <div className="flex h-full w-full items-center justify-center text-neutral-400">
            <UserIcon size={16} />
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-2 py-2 no-scrollbar">
        {/* compose box */}
        <div className="rounded-lg bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 overflow-hidden rounded-full bg-neutral-200">
              <div className="flex h-full w-full items-center justify-center text-neutral-400">
                <UserIcon size={18} />
              </div>
            </div>
            <div className="flex-1 rounded-full border border-neutral-300 px-3 py-1.5 text-[11px] text-neutral-400">Mulai tulis postingan</div>
          </div>
        </div>

        {s.posts.map((p) => (
          <div key={p.id} className="rounded-lg bg-white p-3 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 overflow-hidden rounded-full bg-neutral-200">
                <div className="flex h-full w-full items-center justify-center text-[13px] font-bold text-neutral-500">
                  {p.user.slice(0, 1).toUpperCase()}
                </div>
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-[12.5px] font-bold">
                  <Inline
                    value={p.user}
                    onCommit={(v) => setS((c) => ({ ...c, posts: c.posts.map((x) => (x.id === p.id ? { ...x, user: v } : x)) }))}
                    placeholder="nama"
                  />
                </div>
                <div className="truncate text-[10px] text-neutral-500">
                  <Inline
                    value={p.role}
                    onCommit={(v) => setS((c) => ({ ...c, posts: c.posts.map((x) => (x.id === p.id ? { ...x, role: v } : x)) }))}
                    placeholder="pekerjaan"
                  />{' '}
                  · {p.time}
                </div>
              </div>
              <DotsIcon size={15} />
            </div>
            <div className="mt-2 text-[12.5px] leading-snug">
              <Inline
                value={p.text}
                onCommit={(v) => setS((c) => ({ ...c, posts: c.posts.map((x) => (x.id === p.id ? { ...x, text: v } : x)) }))}
                placeholder="tulis postingan…"
                multiline
              />
            </div>
            <div className="mt-2.5 flex items-center gap-4 border-t border-neutral-100 pt-2 text-[10.5px] text-neutral-500">
              <span>👍 ❤️ {p.likes}</span>
              <span>{p.comments} komentar</span>
              <span className="ml-auto">Bagikan</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ MEDIA: deretan film/pin (Netflix, Pinterest) ============ */
export function UniversalMediaGenerator({ appName, dark = false, title = 'Untuk Kamu' }: { appName: string; dark?: boolean; title?: string }) {
  const [s, setS] = useState({
    heading: title,
    items: [
      { id: uid(), name: 'Hujan Bulan Juni', meta: 'Film • 2024' },
      { id: uid(), name: 'Senja di Ujung Jalan', meta: 'Series • 2 Musim' },
      { id: uid(), name: 'Kita Musim Ini', meta: 'Film • 2025' },
      { id: uid(), name: 'Pulang Sebelum Maghrib', meta: 'Series • 1 Musim' },
      { id: uid(), name: 'Luka & Awan', meta: 'Film • 2023' },
      { id: uid(), name: 'Cerita Tentang Kita', meta: 'Series • 3 Musim' },
    ],
  });
  const bg = dark ? '#141414' : '#fff';
  const fg = dark ? '#fff' : '#111';

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: bg, color: fg }}>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: dark, showWatermark: false }} light={dark} />

      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className="text-[16px] font-extrabold tracking-tight" style={{ color: dark ? '#e50914' : '#bd081c' }}>{appName}</span>
        <div className="ml-auto h-7 w-7 overflow-hidden rounded bg-neutral-300" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 no-scrollbar">
        {/* featured */}
        <div className="relative mb-3 h-[170px] w-full overflow-hidden rounded-xl bg-gradient-to-br from-neutral-700 to-black">
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
            <div className="text-[14px] font-extrabold">Hujan Bulan Juni</div>
            <div className="text-[9.5px] text-white/70">Drama • Romantis</div>
          </div>
        </div>

        <div className="text-[13px] font-bold">
          <Inline value={s.heading} onCommit={(v) => setS((c) => ({ ...c, heading: v }))} placeholder="judul baris" />
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 pb-4">
          {s.items.map((it) => (
            <div key={it.id}>
              <div className="aspect-[2/3] w-full overflow-hidden rounded bg-neutral-200">
                <div className="flex h-full w-full items-center justify-center text-[9px] text-neutral-400">poster</div>
              </div>
              <div className="mt-1 truncate text-[10px] font-semibold">
                <Inline
                  value={it.name}
                  onCommit={(v) => setS((c) => ({ ...c, items: c.items.map((x) => (x.id === it.id ? { ...x, name: v } : x)) }))}
                  placeholder="judul"
                />
              </div>
              <div className="truncate text-[8.5px] opacity-60">{it.meta}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
