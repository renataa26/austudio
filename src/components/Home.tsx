import { BrandIcon } from '../reference/ReferenceGenerator';
import { useEffect, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowDown, ArrowRight, BookOpen, BookText, Check, ChevronRight, CircleUserRound, Clapperboard, Heart, Layers3, MessageCircle, PencilLine, Plus, Search, Sparkles, UsersRound, WandSparkles, X, LogOut } from 'lucide-react';
import { GENERATORS, APP_ORDER } from '../generators';
import { StoryWorkspace, readLocal, writeLocal, type Profile } from './StoryWorkspace';
import './StudioHome.css';

type Page = 'home' | 'characters' | 'chapters' | 'generators';
type AccountMode = 'register' | 'login' | null;

function TemplateCarousel({ title, children }: { title: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const update = () => {
    const el = track.current;
    if (el) setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);
  const slide = (direction: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * Math.max(180, el.clientWidth * .8), behavior: 'smooth' });
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    suppressClick.current = false;
    drag.current = { x: e.clientX, scroll: e.currentTarget.scrollLeft, moved: false };
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(dx) > 5) {
      drag.current.moved = true;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add('is-dragging');
    }
    if (drag.current.moved) e.currentTarget.scrollLeft = drag.current.scroll - dx;
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    e.currentTarget.classList.remove('is-dragging');
  };
  return <div className="au-library-group">
    <div className="au-carousel-head"><h2>{title}</h2><div className="au-carousel-controls">
      <button aria-label={`Geser ${title} ke kiri`} disabled={edges.start} onClick={() => slide(-1)}><ChevronRight className="au-arrow-left" size={18}/></button>
      <button aria-label={`Geser ${title} ke kanan`} disabled={edges.end} onClick={() => slide(1)}><ChevronRight size={18}/></button>
    </div></div>
    <div ref={track} className="au-carousel-track" onScroll={update} onPointerDown={down} onPointerMove={move}
      onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}
      onClickCapture={e => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; } }}>
      {children}
    </div>
  </div>;
}

function Brand({ onClick }: { onClick: () => void }) {
  return <button className="au-brand" onClick={onClick} aria-label="AU Studio, beranda">
    <span className="au-logo"><Clapperboard size={23} strokeWidth={2.2}/><span className="au-logo-star">✦</span></span>
    <span>AU<span className="au-brand-accent">Studio</span><small>CREATOR SPACE</small></span>
  </button>;
}

function HeroArt() {
  // chat yang beranimasi berganti-ganti tiap beberapa detik
  const conversations = [
    [
      { from: 'them', text: 'kamu udah sampai?' },
      { from: 'me', text: 'udah nih, udah di rumah' },
      { from: 'them', text: 'hmm… aku kangen kamu' },
    ],
    [
      { from: 'them', text: 'lagi apa?' },
      { from: 'me', text: 'kangenin kamu' },
      { from: 'them', text: 'bodo banget 😑' },
    ],
    [
      { from: 'them', text: 'besok jadi jalan?' },
      { from: 'me', text: 'jadi dong pasti' },
      { from: 'them', text: 'aku bayar minumnya ya' },
    ],
  ];
  const [convIdx, setConvIdx] = useState(0);
  const [shown, setShown] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const msgs = conversations[convIdx];
    if (shown < msgs.length) {
      timer.current = window.setTimeout(() => setShown(s => s + 1), shown === 0 ? 900 : 1500);
    } else {
      timer.current = window.setTimeout(() => {
        setConvIdx(i => (i + 1) % conversations.length);
        setShown(0);
      }, 2600);
    }
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [shown, convIdx]);

  const msgs = conversations[convIdx].slice(0, shown);
  const typing = shown < conversations[convIdx].length && shown > 0;

  return <div className="au-art" aria-hidden="true">
    <div className="au-art-glow"/>
    <div className="au-art-glow-two"/>
    <div className="au-art-ray au-art-ray-one"/>
    <div className="au-art-ray au-art-ray-two"/>
    <div className="au-art-ray au-art-ray-three"/>
    <span className="au-bubble au-bubble-one"/><span className="au-bubble au-bubble-two"/>
    <span className="au-bubble au-bubble-three"/><span className="au-bubble au-bubble-four"/>
    <span className="au-art-spark au-spark-one">✦</span><span className="au-art-spark au-spark-two">✧</span>

    {/* iPhone frame dengan layar chat */}
    <div className="au-phone">
      <div className="au-phone-screen">
        <div className="au-phone-island"/>
        <div className="au-phone-status"><span>21:14</span><span className="au-phone-status-icons">▮▮▮</span></div>
        <div className="au-phone-contact">
          <span className="au-phone-avatar">A</span>
          <span className="au-phone-contact-name">Aaron<small>online</small></span>
        </div>
        <div className="au-phone-chat">
          {msgs.map((m, i) => (
            <div key={`${convIdx}-${i}`} className={`au-msg ${m.from === 'me' ? 'au-msg-me' : 'au-msg-them'}`}>{m.text}</div>
          ))}
          {typing && shown < conversations[convIdx].length && <div className="au-msg au-msg-them au-typing"><span/><span/><span/></div>}
        </div>
        <div className="au-phone-input">Ketik pesan…<span className="au-phone-send"><MessageCircle size={11} fill="currentColor"/></span></div>
        <div className="au-phone-home"/>
      </div>
    </div>

    {/* kartu chat yang melayang */}
    <div className="au-chat-card"><span className="au-chat-icon"><MessageCircle size={20} fill="currentColor"/></span><span>New message<small>“Kamu udah sampai?”</small></span></div>
    <div className="au-art-heart"><Heart size={23} fill="currentColor"/></div>
  </div>;
}

const features = [
  { page: 'characters' as const, icon: UsersRound, title: 'Pembuat Karakter', desc: 'Ciptakan profil dan kepribadian tokoh.', tone: 'rose' },
  { page: 'chapters' as const, icon: BookText, title: 'Chapter AU', desc: 'Tulis dan susun cerita per chapter.', tone: 'lilac' },
  { page: 'generators' as const, icon: Layers3, title: 'Generator Sosmed', desc: 'Buat postingan dan chat untuk ceritamu.', tone: 'peach' },
];

export function Home({ onOpen, initialPage = 'home' }: { onOpen: (id: string, from?: 'home' | 'generators') => void; initialPage?: 'home' | 'generators' }) {
  const [page, setPage] = useState<Page>(initialPage);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<AccountMode>(null);
  const [profile, setProfile] = useState<Profile | null>(() => readLocal<Profile | null>('au-current-profile', null));
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [accountMenu, setAccountMenu] = useState(false);
  const navigate = (p: Page) => { setPage(p); setAccountMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openAccount = (m: AccountMode) => { setMode(m); setName(''); setError(''); setAccountMenu(false); };
  const submitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    const profiles = readLocal<Profile[]>('au-profiles', []);
    const existing = profiles.find(p => p.name.toLowerCase() === clean.toLowerCase());
    if (mode === 'register' && existing) { setError('Nama profil ini sudah terdaftar di perangkat ini.'); return; }
    if (mode === 'login' && !existing) { setError('Profil tidak ditemukan di perangkat ini.'); return; }
    const next = existing ?? { id: crypto.randomUUID(), name: clean };
    if (!existing) writeLocal('au-profiles', [...profiles, next]);
    writeLocal('au-current-profile', next); setProfile(next); setMode(null);
  };
  const logout = () => { writeLocal('au-current-profile', null); setProfile(null); setAccountMenu(false); };
  const filtered = GENERATORS.filter(g => (g.name + ' ' + g.desc + ' ' + g.app).toLowerCase().includes(query.toLowerCase()));
  return <div className="au-site">
    <header className="au-header">
      <div className="au-header-inner">
        <Brand onClick={() => navigate('home')}/>
        <nav className="au-nav" aria-label="Navigasi utama">
          {([['home','Beranda'],['characters','Karakter'],['chapters','Chapter'],['generators','Generator']] as const).map(([p,label]) =>
            <button key={p} className={page === p ? 'active' : ''} onClick={() => navigate(p)}>{label}</button>)}
        </nav>
        <div className="au-account">
          {profile ? <><button className="au-btn au-btn-outline" onClick={() => setAccountMenu(!accountMenu)}><CircleUserRound size={17}/>{profile.name}</button>
            {accountMenu && <div className="au-account-menu"><button onClick={logout}><LogOut size={16}/> Keluar</button></div>}</> :
          <><button className="au-login" onClick={() => openAccount('login')}>Masuk</button><button className="au-btn au-btn-primary" onClick={() => openAccount('register')}>Daftar <ArrowRight size={15}/></button></>}
        </div>
      </div>
    </header>
    <main className="au-main">
      {page === 'home' && <>
        <section className="au-hero">
          <div className="au-hero-copy">
            <div className="au-eyebrow"><Sparkles size={14}/> RUANG KREATOR AU</div>
            <h1>Rangkai cerita<br/>AU-<span>mu.</span></h1>
            <p>Bangun karakter, susun chapter, dan hidupkan cerita lewat generator media sosial dalam satu studio.</p>
            <div className="au-actions">
              <button className="au-btn au-btn-primary au-cta" onClick={() => navigate('chapters')}><PencilLine size={18}/> Mulai membuat AU <ArrowRight size={17}/></button>
              <button className="au-btn au-btn-outline au-cta" onClick={() => navigate('generators')}>Jelajahi generator <ArrowDown size={16}/></button>
            </div>
          </div>
          <HeroArt/>
        </section>
        <section className="au-features">
          <div className="au-section-head"><div><div className="au-kicker">TOOLKIT KREATOR</div><h2>Mulai dari mana saja</h2></div><span className="au-head-decoration"><Sparkles size={19}/></span></div>
          <div className="au-feature-grid">{features.map(({page:p,icon:Icon,title,desc,tone}) =>
            <button className="au-feature" key={p} onClick={() => navigate(p)}>
              <span className={'au-feature-icon '+tone}><Icon size={23}/></span>
              <span className="au-feature-text"><strong>{title}</strong><small>{desc}</small></span><ChevronRight className="au-feature-arrow" size={18}/>
            </button>)}</div>
        </section>
        <section className="au-bottom-banner"><span className="au-banner-icon"><WandSparkles size={21}/></span><div><strong>Ide kecil, cerita besar.</strong><p>Semua alat menulismu siap digunakan.</p></div><button onClick={() => navigate('generators')}>Lihat generator <ArrowRight size={16}/></button></section>
      </>}
      {(page === 'characters' || page === 'chapters') && <StoryWorkspace key={page + (profile?.id ?? 'guest')} page={page} profile={profile} onNavigate={navigate}/>}
      {page === 'generators' && <section className="au-library">
        <div className="au-kicker">TOOLKIT KREATOR</div><h1>Generator Sosmed</h1><p>Perkuat cerita dengan chat, profil, dan postingan fiksi.</p>
        <label className="au-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari generator atau aplikasi…"/></label>
        {APP_ORDER.map(app => {
          const items = filtered.filter(g => g.app === app);
          return items.length ? <TemplateCarousel key={app} title={app}>{items.map(g =>
            <button key={g.id} className="au-library-card au-carousel-card" onClick={() => onOpen(g.id, 'generators')}><span className="au-feature-icon rose"><MessageCircle size={20}/></span><strong>{g.name}</strong><small>{g.desc}</small><ArrowRight size={16}/></button>)}</TemplateCarousel> : null;
        })}
        {!filtered.length && <p>Tidak ada generator yang cocok.</p>}
      </section>}
    </main>
    <footer className="au-footer"><BrandIcon app="Instagram" size={18}/> AU Studio <span>·</span> Ruang kreatif untuk cerita fiksi</footer>
    {mode && <div className="au-overlay" onMouseDown={() => setMode(null)}><div className="au-modal" role="dialog" aria-modal="true" aria-label={mode === 'register' ? 'Daftar profil' : 'Masuk profil'} onMouseDown={e => e.stopPropagation()}>
      <button className="au-close" onClick={() => setMode(null)} aria-label="Tutup"><X size={20}/></button>
      <span className="au-feature-icon rose"><CircleUserRound size={24}/></span>
      <h2>{mode === 'register' ? 'Daftar profil' : 'Masuk ke profil'}</h2>
      <p>Profil demo disimpan di browser ini dan dapat dipilih dengan nama.</p>
      <form onSubmit={submitAccount}><label>Nama profil<input autoFocus required maxLength={40} value={name} onChange={e => {setName(e.target.value); setError('');}} placeholder="Nama kreator"/></label>
      {error && <p className="au-error" role="alert">{error}</p>}
      <button className="au-btn au-btn-primary" type="submit">{mode === 'register' ? <><Plus size={16}/> Buat profil</> : <><Check size={16}/> Masuk</>}</button></form>
      <button className="au-switch" onClick={() => openAccount(mode === 'register' ? 'login' : 'register')}>{mode === 'register' ? 'Sudah punya profil? Masuk' : 'Belum punya profil? Daftar'}</button>
    </div></div>}
  </div>;
}
