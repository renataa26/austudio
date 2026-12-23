import { isReferenceGenerator, ReferenceGenerator, ReferenceEditor, BrandIcon } from './reference/ReferenceGenerator';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, Sparkles, Smartphone, User, ArrowLeft } from 'lucide-react';
import { StoreProvider, useStore } from './store';
import { PhoneFrame } from './components/PhoneFrame';
import { FeedScreen } from './components/FeedScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { CommentsScreen } from './components/CommentsScreen';
import { EditorPanel } from './components/EditorPanel';
import { SimulationEditor, SimulationProvider } from './components/SimulationEditor';
import { Home } from './components/Home';
import { GENERATORS } from './generators';
import { WaChatGenerator } from './apps/wa-chat/WaChatScreen';
import { IgPostGenerator } from './apps/ig-post/IgPostGenerator';
import { IgStoryGenerator } from './apps/ig-story/IgStoryGenerator';
import { IgReelGenerator } from './apps/ig-reel/IgReelGenerator';
import { XTweetGenerator } from './apps/x-tweet/XTweetGenerator';
import { ImessageGenerator } from './apps/imessage/ImessageGenerator';
import { TgChatGenerator } from './apps/tg-chat/TgChatGenerator';
import { TtProfileGenerator } from './apps/tt-profile/TtProfileGenerator';
import { IgProfileGenerator } from './apps/ig-profile/IgProfileGenerator';
import { WaStatusGenerator } from './apps/wa-status/WaStatusGenerator';
import { FbPostGenerator } from './apps/fb-post/FbPostGenerator';
import { YtVideoGenerator } from './apps/yt-video/YtVideoGenerator';
import { ScChatGenerator } from './apps/sc-chat/ScChatGenerator';
import { IgCommentGenerator } from './apps/ig-comment/IgCommentGenerator';
import { WaCallGenerator } from './apps/wa-call/WaCallGenerator';
import { ChatTemplateGenerator } from './apps/template/ChatTemplateGenerator';
import { NetflixHomeGenerator } from './apps/netflix-home/NetflixHomeGenerator';
import { PinterestHomeGenerator } from './apps/pin-home/PinterestHomeGenerator';
import { LinkedInFeedGenerator } from './apps/linkedin-feed/LinkedInFeedGenerator';
import { ThreadsPostGenerator } from './apps/threads-post/ThreadsPostGenerator';
import { SpotifyNowGenerator } from './apps/spotify-now/SpotifyNowGenerator';
import { IgDmGenerator } from './apps/ig-dm/IgDmGenerator';
import { TelegramDmGenerator } from './apps/tg-dm/TelegramDmGenerator';
import { UniversalChatGenerator, UniversalPostGenerator } from './apps/universal/UniversalGenerators';
import {
  UniversalLiveGenerator,
  UniversalProfileGenerator,
  UniversalStoryGenerator,
  UniversalCommentsGenerator,
  UniversalNotesGenerator,
  UniversalInboxGenerator,
  UniversalListGenerator,
  UniversalMapGenerator,
  UniversalServerGenerator,
  UniversalFeedGenerator,
  UniversalMediaGenerator,
  UniversalCallScreenGenerator,
} from './apps/universal/UniversalScreens';

type View = 'feed' | 'profile' | 'comments';

/** Editor untuk generator non-TikTok (sederhana: hanya phone + tombol kembali). */
function SimpleGenerator({ id, onBack, onSwitch }: { id: string; onBack: () => void; onSwitch: (id: string) => void }) {
  const meta = GENERATORS.find((g) => g.id === id);
  const captureRef = useRef<HTMLDivElement>(null);
  // swipe kiri/kanan untuk pindah generator
  const touchX = useRef<number | null>(null);
  const ordered = GENERATORS;
  const idx = ordered.findIndex((g) => g.id === id);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 70) return; // terlalu pendek, bukan swipe
    if (dx < 0 && next) onSwitch(next.id);
    else if (dx > 0 && prev) onSwitch(prev.id);
  };

  return (
    <div className="min-h-screen bg-blush-50" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* swipe kiri/kanan */}
      <button
        onClick={() => prev && onSwitch(prev.id)}
        disabled={!prev}
        className="fixed left-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blush-600 shadow-md ring-1 ring-blush-100 backdrop-blur disabled:opacity-0 lg:flex"
        aria-label="generator sebelumnya"
        title={prev ? prev.name : ''}
      >
        <ChevronLeft size={19} />
      </button>
      <button
        onClick={() => next && onSwitch(next.id)}
        disabled={!next}
        className="fixed right-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blush-600 shadow-md ring-1 ring-blush-100 backdrop-blur disabled:opacity-0 lg:flex"
        aria-label="generator berikutnya"
        title={next ? next.name : ''}
      >
        <ChevronRight size={19} />
      </button>
      <div className="pointer-events-none fixed bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/85 px-3 py-1 text-[10px] font-semibold text-ink-500 shadow-sm ring-1 ring-blush-100 backdrop-blur">
        Geser / swipe kiri-kanan untuk ganti generator · {idx + 1}/{ordered.length}
      </div>
      <header className="sticky top-0 z-40 border-b border-blush-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blush-600 shadow-sm ring-1 ring-blush-100"
              aria-label="kembali"
            >
              <ArrowLeft size={17} />
            </button>
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${meta?.color ?? 'from-blush-400 to-blush-600'} text-[17px] shadow-md`}>
              <BrandIcon app={meta?.app ?? ''} size={26} />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-tight text-ink-900">{meta?.name}</div>
              <div className="text-[10.5px] font-medium text-ink-500">Klik teks di layar untuk mengedit</div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-[64px] bg-gradient-to-b from-blush-100 to-blush-50 p-5 pb-4 shadow-inner">
            <div ref={captureRef}>
      <PhoneFrame showCharacter={['netflix-home', 'pin-home', 'spotify', 'yt-video', 'ig-comment'].includes(id)}>
                {isReferenceGenerator(id) ? (<ReferenceGenerator key={id} id={id} />) : id === 'wa-chat' ? (
                  <WaChatScreenInner />
                ) : id === 'ig-post' ? (
                  <IgPostGenerator />
                ) : id === 'ig-story' ? (
                  <IgStoryGenerator />
                ) : id === 'ig-reel' ? (
                  <IgReelGenerator />
                ) : id === 'x-tweet' ? (
                  <XTweetGenerator />
                ) : id === 'imessage' ? (
                  <ImessageGenerator />
                ) : id === 'tg-chat' ? (
                  <TgChatGenerator />
                ) : id === 'tt-profile' ? (
                  <TtProfileGenerator />
                ) : id === 'ig-profile' ? (
                  <IgProfileGenerator />
                ) : id === 'wa-status' ? (
                  <WaStatusGenerator />
                ) : id === 'fb-post' ? (
                  <FbPostGenerator />
                ) : id === 'yt-video' ? (
                  <YtVideoGenerator />
                ) : id === 'sc-chat' ? (
                  <ScChatGenerator />
                ) : id === 'ig-comment' ? (
                  <IgCommentGenerator />
                ) : id === 'wa-call' ? (
                  <WaCallGenerator />
                ) : id === 'netflix-home' ? (
                  <NetflixHomeGenerator />
                ) : id === 'pin-home' ? (
                  <PinterestHomeGenerator />
                ) : id === 'linkedin-feed' ? (
                  <LinkedInFeedGenerator />
                ) : id === 'threads-post' ? (
                  <ThreadsPostGenerator />
                ) : id === 'spotify' ? (
                  <SpotifyNowGenerator />
                ) : id === 'ig-dm' ? (
                  <IgDmGenerator />
                ) : meta?.kind === 'live' ? (
                  <UniversalLiveGenerator appName={meta.app} accent={meta.app === 'TikTok' ? '#fe2c55' : meta.app === 'Instagram' ? '#d62976' : '#e50914'} />
                ) : meta?.kind === 'profile' ? (
                  <UniversalProfileGenerator appName={meta.app} accent={meta.app === 'LinkedIn' ? '#0a66c2' : '#111'} />
                ) : meta?.kind === 'story' ? (
                  <UniversalStoryGenerator appName={meta.app} />
                ) : meta?.kind === 'comments' ? (
                  <UniversalCommentsGenerator appName={meta.app} />
                ) : meta?.kind === 'notes' ? (
                  <UniversalNotesGenerator />
                ) : meta?.kind === 'inbox' ? (
                  <UniversalInboxGenerator appName={meta.app} />
                ) : meta?.kind === 'list' ? (
                  <UniversalListGenerator appName={meta.app} />
                ) : meta?.kind === 'map' ? (
                  <UniversalMapGenerator />
                ) : meta?.kind === 'server' ? (
                  <UniversalServerGenerator />
                ) : meta?.kind === 'feed' ? (
                  <UniversalFeedGenerator appName={meta.app} />
                ) : meta?.kind === 'media' ? (
                  <UniversalMediaGenerator appName={meta.app} dark={meta.app === 'Netflix'} />
                ) : meta?.kind === 'call' ? (
                  <UniversalCallScreenGenerator appName={meta.app} />
                ) : meta?.template ? (
                  <ChatTemplateGenerator themeKey={meta.template} />
                ) : meta?.kind === 'post' ? (
                  <UniversalPostGenerator appName={meta.app} accentColor="#0a66c2" />
                ) : (
                  <UniversalChatGenerator appName={meta?.app ?? 'Chat'} accentColor="#007aff" />
                )}
              </PhoneFrame>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[560px]">
          {isReferenceGenerator(id) && <ReferenceEditor key={id} id={id} />}<SimulationEditor />
          <div className="panel p-4">
            <h2 className="mb-2 text-[13.5px] font-extrabold text-ink-900">Cara pakai</h2>
            <ul className="list-disc space-y-1.5 pl-4 text-[12.5px] leading-relaxed text-ink-700">
              <li>Klik teks apa pun di layar HP untuk mengedit langsung.</li>
              <li>Arahkan ke pesan lalu klik tombol × untuk menghapus.</li>
              <li>Tekan Enter di kolom bawah untuk mengirim pesan baru.</li>
              <li>Hasil tersimpan otomatis di browser.</li>
            </ul>
          </div>
        </div>
      </main>

      <footer className="border-t border-blush-100 bg-white/60 py-5 text-center text-[10.5px] text-ink-500">
        AU Studio · dibuat untuk AU & cerita fiksi · tidak berafiliasi dengan aplikasi mana pun
      </footer>
    </div>
  );
}

function WaChatScreenInner() {
  return <WaChatGenerator />;
}

function Studio({ onBack, onSwitch }: { onBack: () => void; onSwitch: (id: string, from?: 'home' | 'generators') => void }) {
  const { story, setActiveChapter, toggleCommentLike, patchComment, addComment, removeComment, updateProfile, updateChapter } = useStore();
  const [view, setView] = useState<View>('feed');
  const captureRef = useRef<HTMLDivElement>(null);
  const touchXRef = useRef<number | null>(null);
  const total = story.chapters.length;
  const idx = Math.min(story.activeChapter, total - 1);

  const views: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: 'feed', label: 'Feed', icon: <Smartphone size={15} /> },
    { id: 'profile', label: 'Profil', icon: <User size={15} /> },
    { id: 'comments', label: 'Komentar', icon: <MessageCircle size={15} /> },
  ];

  return (
    <div className="min-h-screen bg-blush-50" onTouchStart={(e) => { touchXRef.current = e.touches[0].clientX; }} onTouchEnd={(e) => {
      if (touchXRef.current === null) return;
      const dx = e.changedTouches[0].clientX - touchXRef.current;
      touchXRef.current = null;
      if (Math.abs(dx) < 70) return;
      const i = GENERATORS.findIndex((g) => g.id === 'tiktok-post');
      const target = dx < 0 ? GENERATORS[i + 1] : GENERATORS[i - 1];
      if (target) onSwitch(target.id);
    }}>
      {/* swipe kiri/kanan */}
      <button
        onClick={() => { const i = GENERATORS.findIndex((g) => g.id === 'tiktok-post'); if (i > 0) onSwitch(GENERATORS[i - 1].id); }}
        className="fixed left-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blush-600 shadow-md ring-1 ring-blush-100 backdrop-blur lg:flex"
        aria-label="generator sebelumnya"
      >
        <ChevronLeft size={19} />
      </button>
      <button
        onClick={() => { const i = GENERATORS.findIndex((g) => g.id === 'tiktok-post'); if (i >= 0 && i < GENERATORS.length - 1) onSwitch(GENERATORS[i + 1].id); }}
        className="fixed right-3 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-blush-600 shadow-md ring-1 ring-blush-100 backdrop-blur lg:flex"
        aria-label="generator berikutnya"
      >
        <ChevronRight size={19} />
      </button>
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-blush-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blush-600 shadow-sm ring-1 ring-blush-100"
              aria-label="kembali"
            >
              <ArrowLeft size={17} />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blush-400 to-blush-600 text-white shadow-md shadow-blush-200">
              <Sparkles size={17} />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-tight text-ink-900">AU Studio · TikTok Post</div>
              <div className="text-[10.5px] font-medium text-ink-500">Generator post TikTok · pink soft</div>
            </div>
          </div>
          <div className="hidden items-center gap-1 rounded-xl bg-blush-50 p-1 ring-1 ring-blush-100 sm:flex">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all ${
                  view === v.id ? 'bg-white text-blush-600 shadow-sm' : 'text-ink-500 hover:text-ink-700'
                }`}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[auto_1fr]">
        {/* phone column */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 sm:hidden">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                  view === v.id ? 'bg-blush-500 text-white' : 'bg-white text-ink-500 ring-1 ring-blush-100'
                }`}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>

          <div className="rounded-[64px] bg-gradient-to-b from-blush-100 to-blush-50 p-5 pb-4 shadow-inner">
            <div ref={captureRef}>
              <PhoneFrame>
                {view === 'feed' && (
                  <FeedScreen
                    story={story}
                    chapterIdx={idx}
                    onEdit={(patch) => {
                      const { username, displayName, avatar, verified, ...rest } = patch;
                      if (username !== undefined || displayName !== undefined || avatar !== undefined || verified !== undefined) {
                        updateProfile({ username, displayName, avatar, verified });
                      }
                      if (Object.keys(rest).length > 0) updateChapter(idx, rest);
                    }}
                  />
                )}
                {view === 'profile' && (
                  <ProfileScreen
                    story={story}
                    onBack={() => setView('feed')}
                    onSelect={(i) => {
                      setActiveChapter(i);
                      setView('feed');
                    }}
                  />
                )}
                {view === 'comments' && (
                  <CommentsScreen
                    story={story}
                    onLike={toggleCommentLike}
                    onPatch={patchComment}
                    onAdd={addComment}
                    onRemove={removeComment}
                    onClose={() => setView('feed')}
                  />
                )}
              </PhoneFrame>
            </div>
          </div>

          {/* chapter switcher */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveChapter(Math.max(0, idx - 1))}
              disabled={idx === 0}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-blush-600 shadow-sm ring-1 ring-blush-100 disabled:opacity-40"
              aria-label="chapter sebelumnya"
            >
              <ChevronLeft size={17} />
            </button>
            <div className="flex items-center gap-1.5">
              {story.chapters.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => setActiveChapter(i)}
                  className={`h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-blush-500' : 'w-2 bg-blush-200 hover:bg-blush-300'}`}
                  aria-label={`chapter ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => setActiveChapter(Math.min(total - 1, idx + 1))}
              disabled={idx >= total - 1}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-blush-600 shadow-sm ring-1 ring-blush-100 disabled:opacity-40"
              aria-label="chapter berikutnya"
            >
              <ChevronRight size={17} />
            </button>
          </div>
          <p className="max-w-[280px] text-center text-[11px] leading-relaxed text-ink-500">
            Ketuk dua kali layar untuk animasi suka · ganti chapter lewat titik di atas atau daftar chapter di panel.
          </p>
        </div>

        {/* editor column */}
        <div className="mx-auto w-full max-w-[560px]">
          <SimulationEditor />
          <EditorPanel captureRef={captureRef} />
        </div>
      </main>

      <footer className="border-t border-blush-100 bg-white/60 py-5 text-center text-[10.5px] text-ink-500">
        AU Studio · dibuat untuk AU & cerita fiksi · tidak berafiliasi dengan TikTok
      </footer>
    </div>
  );
}

export default function App() {
  // mulai dari halaman generator jika sebelumnya baru saja membuka generator (sesi sama)
  const [active, setActive] = useState<string | null>(() => {
    try {
      const saved = sessionStorage.getItem('au-last-generator');
      return saved && GENERATORS.some((g) => g.id === saved) ? saved : null;
    } catch {
      return null;
    }
  });
  // halaman yang terakhir dibuka: 'home' atau 'generators' — supaya tombol kembali ke tempat semula
  const [returnPage, setReturnPage] = useState<'home' | 'generators'>('home');

  const open = (id: string, from: 'home' | 'generators' = 'home') => {
    setReturnPage(from);
    setActive(id);
    try { sessionStorage.setItem('au-last-generator', id); } catch { /* abaikan */ }
  };
  const close = () => {
    setActive(null);
    try { sessionStorage.removeItem('au-last-generator'); } catch { /* abaikan */ }
  };

  if (active === null) {
    return <Home onOpen={open} initialPage={returnPage} />;
  }
  return <SimulationProvider key={active} generatorId={active}>
    {active === 'tiktok-post' ? (
      <StoreProvider>
        <Studio onBack={close} onSwitch={open} />
      </StoreProvider>
    ) : <SimpleGenerator id={active} onBack={close} onSwitch={open} />}
  </SimulationProvider>;
}
