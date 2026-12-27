import { useEffect, useMemo, useRef, useState } from 'react';
import { PRESETS, THEMES, defaultScene, deviceSize } from './data';
import type { FormatId, PlatformId } from './data';
import { PreviewThumb } from './Thumbs';
import { Device } from './Screens';
import { Icon } from './icons';
import { BrandLogo } from './BrandLogo';

/* ------------------------------------------------------------------ */
/* Hero: iPhone melayang dengan layar chat beranimasi                  */
/* ------------------------------------------------------------------ */

type HeroMsg = { side: 'in' | 'out'; text: string; time: string };

const HERO_CHATS: { platform: PlatformId; contact: string; handle: string; msgs: HeroMsg[] }[] = [
  {
    platform: 'whatsapp', contact: 'Mina Park', handle: 'online',
    msgs: [
      { side: 'in', text: 'Just watched the final cut.', time: '10:02' },
      { side: 'in', text: 'The transition at 0:14 is perfect. Keep it.', time: '10:02' },
      { side: 'out', text: 'Noted. I will lock picture tonight.', time: '10:04' },
      { side: 'in', text: 'Send it over when it is exported.', time: '10:06' },
    ],
  },
  {
    platform: 'imessage', contact: 'Alex', handle: 'iMessage',
    msgs: [
      { side: 'in', text: 'are you still awake?', time: '23:48' },
      { side: 'out', text: 'unfortunately yes', time: '23:48' },
      { side: 'in', text: 'i found the exact clip you described', time: '23:49' },
      { side: 'out', text: 'send it send it send it', time: '23:50' },
    ],
  },
  {
    platform: 'instagram', contact: 'Alena Amora', handle: 'Active now',
    msgs: [
      { side: 'in', text: 'Campaign is live. Order: portrait, detail, wide.', time: '14:10' },
      { side: 'out', text: 'Swapping the second and third now.', time: '14:12' },
      { side: 'in', text: 'Perfect. Caption stays the same.', time: '14:13' },
    ],
  },
];

const MSG_STAGGER = 1500;
const TYPING_MS = 1100;
const HOLD_MS = 2400;

function heroScene(chatIdx: number, shown: number, typing: boolean) {
  const chat = HERO_CHATS[chatIdx];
  const s = defaultScene('chat', chat.platform);
  s.title = 'Hero';
  s.contact.name = chat.contact;
  s.contact.sub = chat.handle;
  s.messages = chat.msgs.slice(0, shown).map((m, i) => ({
    id: `hero-${chatIdx}-${i}`, side: m.side, kind: 'text' as const, text: m.text, time: m.time,
  }));
  s.status = { ...s.status, clock: chat.platform === 'imessage' ? '23:48' : '10:02', battery: 78 };
  s.device = { kind: 'iphone', model: 'iPhone 16 Pro' };
  return s;
}

function HeroPhone() {
  const [chatIdx, setChatIdx] = useState(0);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const chat = HERO_CHATS[chatIdx];
    let cancelled = false;
    const schedule = (fn: () => void, ms: number) => {
      timer.current = window.setTimeout(() => { if (!cancelled) fn(); }, ms);
    };
    setShown(0); setTyping(true);
    const step = (i: number) => {
      if (cancelled) return;
      setShown(i);
      if (i < chat.msgs.length) schedule(() => step(i + 1), MSG_STAGGER);
      else schedule(() => { if (!cancelled) { setTyping(false); schedule(() => { if (!cancelled) setChatIdx((c) => (c + 1) % HERO_CHATS.length); }, HOLD_MS); } }, HOLD_MS);
    };
    schedule(() => step(1), TYPING_MS);
    return () => { cancelled = true; if (timer.current) window.clearTimeout(timer.current); };
  }, [chatIdx]);

  const chat = HERO_CHATS[chatIdx];
  const scene = useMemo(() => heroScene(chatIdx, shown, typing), [chatIdx, shown]);
  const size = deviceSize(scene.device.model);
  const scale = 238 / size.w;

  return (
    <div className="rf-hero-phone" aria-hidden>
      <div className="rf-hero-glow" />
      <div className="rf-hero-glow two" />
      <span className="rf-hero-ray r1" /><span className="rf-hero-ray r2" /><span className="rf-hero-ray r3" />
      <div className="rf-hero-float">
        <span className="rf-hero-chip chip-a"><BrandLogo id="whatsapp" size={13} /> WhatsApp</span>
        <span className="rf-hero-chip chip-b"><BrandLogo id="instagram" size={13} /> Instagram</span>
        <span className="rf-hero-chip chip-c"><Icon name="camera" size={12} /> PNG 3×</span>
        <Device s={scene} zoom={scale} />
        {typing && (
          <div className="rf-hero-typing">
            <span className="rf-hero-typing-name">{chat.contact} is typing</span>
            <span className="rf-hero-typing-dots"><i /><i /><i /></span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reveal on scroll                                                    */
/* ------------------------------------------------------------------ */

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } });
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`rf-reveal ${vis ? 'on' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Landing page                                                        */
/* ------------------------------------------------------------------ */

const MARQUEE_PLATFORMS = ['whatsapp', 'imessage', 'instagram', 'tiktok', 'x', 'telegram', 'discord', 'facebook', 'snapchat', 'youtube', 'linkedin', 'spotify', 'line', 'wechat', 'pinterest', 'gmail'] as const;

function PlatformMarquee({ onPick }: { onPick: (p: PlatformId) => void }) {
  const row = [...MARQUEE_PLATFORMS, ...MARQUEE_PLATFORMS];
  return (
    <div className="rf-marquee" aria-hidden>
      <div className="rf-marquee-track">
        {row.map((p, i) => (
          <button key={`${p}-${i}`} className="rf-marquee-item" tabIndex={-1} onClick={() => onPick(p as PlatformId)}>
            <BrandLogo id={p as PlatformId} size={18} />
            <span>{THEMES[p as PlatformId]?.name || p}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Landing({
  session, onOpenStudio, onRequireAuth, theme, onToggleTheme,
}: {
  session: { email: string; name: string } | null;
  onOpenStudio: (p?: PlatformId, f?: FormatId) => void;
  onRequireAuth: (mode: 'login' | 'register') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const presetCount = PRESETS.length;
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const openWith = (p: PlatformId) => onOpenStudio(p);
  const openFormat = (f: string) => onOpenStudio(undefined, f as FormatId);

  return (
    <div className="rf-land">
      <div className="rf-land-in">
        {/* ---------------- nav ---------------- */}
        <header className="rf-nav rf-rise">
          <div className="fk-brand"><span className="fk-brand-mark">RF</span> ReFake <small>Studio</small></div>
          <nav className="fk-nav-links">
            <button onClick={() => scrollTo('sec-examples')}>Examples</button>
            <button onClick={() => scrollTo('sec-generators')}>Generators</button>
            <button onClick={() => scrollTo('sec-how')}>How it works</button>
            <button onClick={() => onOpenStudio()}>Studio</button>
          </nav>
          <div className="fk-user">
            <button className="fk-icon-btn" title="Light / dark" onClick={onToggleTheme}>
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
            </button>
            {session
              ? <button className="fk-btn sm primary rf-bubble-pill" onClick={() => onOpenStudio()}>Open Studio</button>
              : <>
                  <button className="fk-btn sm ghost" onClick={() => onRequireAuth('login')}>Log in</button>
                  <button className="fk-btn sm primary rf-bubble-pill" onClick={() => onRequireAuth('register')}>Sign up free</button>
                </>}
          </div>
        </header>

        {/* ---------------- hero ---------------- */}
        <section className="rf-hero">
          <span className="rf-bubble b1" aria-hidden /><span className="rf-bubble b2" aria-hidden />
          <span className="rf-bubble b3" aria-hidden /><span className="rf-bubble b4" aria-hidden />
          <span className="rf-bubble b5" aria-hidden /><span className="rf-bubble b6" aria-hidden />
          <span className="rf-bubble b7" aria-hidden />
          <div className="rf-hero-copy">
            <span className="fk-kicker rf-rise d1">Free PNGs · No watermark</span>
            <h1 className="rf-h1 rf-rise d2">Fake chat screenshots that look <em>real</em>.</h1>
            <p className="rf-lead rf-rise d3">
              Build believable chats, posts, stories and profiles for WhatsApp, iMessage, Instagram,
              TikTok and 13 more platforms — then export a pixel-perfect PNG in one click.
            </p>
            <div className="fk-cta-row rf-rise d4">
              {session
                ? <button className="fk-btn lg primary" onClick={() => onOpenStudio()}>Open the studio <Icon name="arrowRight" size={16} /></button>
                : <>
                    <button className="fk-btn lg primary" onClick={() => onRequireAuth('register')}>Start creating — it&apos;s free <Icon name="arrowRight" size={16} /></button>
                    <button className="fk-btn lg" onClick={() => onRequireAuth('login')}>Log in</button>
                  </>}
            </div>
            <div className="rf-hero-note rf-rise d5">
              {session ? <>Signed in as <b>{session.name}</b>. Welcome back!</> : <>Demo account: <b>demo@refake.design</b> / <b>demo1234</b></>}
            </div>
          </div>
          <HeroPhone />
        </section>

        <PlatformMarquee onPick={openWith} />

        {/* ---------------- stats ---------------- */}
        <Reveal>
          <section className="rf-stats">
            <div className="rf-stat"><b>{PLATFORMS.length}</b><span>Tools</span></div>
            <div className="rf-stat"><b>{FORMATS.length}</b><span>Template</span></div>
            <div className="rf-stat"><b>{presetCount}+</b><span>Ready-made scenes</span></div>
            <div className="rf-stat"><b>3×</b><span>PNG export</span></div>
          </section>
        </Reveal>

        {/* ---------------- examples ---------------- */}
        <section className="fk-section" id="sec-examples">
          <Reveal><div className="fk-sec-k"><span className="rf-sec-bubble" />Real exports</div></Reveal>
          <Reveal delay={60}><h2 className="fk-sec-h">See what the editor actually makes.</h2></Reveal>
          <Reveal delay={120}><p className="rf-lead" style={{ marginBottom: 22 }}>Start with a believable scene, then change every name, photo, message and timestamp.</p></Reveal>
          <div className="fk-grid-3">
            {['wa-final-cut', 'tt-dm-coaching', 'ig-dm-art', 'im-blue', 'ig-post-set', 'tt-comments'].map((id, i) => (
              <Reveal key={id} delay={i * 70}>
                <PresetCard presetId={id} onOpen={onOpenStudio} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- generators ---------------- */}
        <section className="fk-section" id="sec-generators">
          <Reveal><div className="fk-sec-k"><span className="rf-sec-bubble" />Pick a surface</div></Reveal>
          <Reveal delay={60}><h2 className="fk-sec-h">Every template, every tool.</h2></Reveal>
          <div className="rf-fmt-grid">
            {[
              ['chat', 'Chat', 'One-on-one conversation with voice notes, photos and read receipts.', 'comment'],
              ['group', 'Group chat', 'Group conversation with multiple senders and avatars.', 'users'],
              ['comments', 'Comments', 'Comment thread with replies, likes and creator badges.', 'comment'],
              ['story', 'Story', 'Full-screen story with progress bars, music and caption.', 'eye'],
              ['post', 'Post', 'Image post with likes, caption, location and action row.', 'image'],
              ['feed', 'Feed', 'Scrolling feed of posts from multiple accounts.', 'grid'],
              ['activity', 'Activity', 'Notifications: likes, comments, follows and mentions.', 'bell'],
              ['inbox', 'Inbox', 'Chat list with previews, unread badges and online dots.', 'folder'],
              ['calls', 'Call log', 'Incoming, outgoing and missed calls with duration.', 'phone'],
              ['videoCall', 'Video call', 'Full-screen video call UI with controls.', 'video'],
              ['contacts', 'Contacts', 'Contact list with avatars and about text.', 'users'],
              ['profile', 'Profile', 'Profile page with stats, highlights and photo grid.', 'user'],
              ['screens', 'Lockscreen iOS', 'Latest iOS lock screen: big clock, widgets, quick actions.', 'lock'],
            ].map(([id, name, desc, icon], i) => (
              <Reveal key={id} delay={(i % 3) * 70}>
                <button className="rf-fmt-card" onClick={() => openFormat(id)}>
                  <span className="rf-fmt-ico"><Icon name={icon} size={17} /></span>
                  <span className="rf-fmt-name">{name}</span>
                  <span className="rf-fmt-desc">{desc}</span>
                  <span className="rf-fmt-go">Open <Icon name="arrowRight" size={13} /></span>
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- how it works ---------------- */}
        <section className="fk-section" id="sec-how">
          <Reveal><div className="fk-sec-k"><span className="rf-sec-bubble" />Workflow</div></Reveal>
          <Reveal delay={60}><h2 className="fk-sec-h">Three moves, then you are exporting.</h2></Reveal>
          <div className="rf-steps">
            {[
              ['01', 'Pick a surface.', 'Choose the template and tools — chat, comments, story, post, feed, inbox, profile and more.'],
              ['02', 'Edit the details.', 'Names, avatars, timestamps, bubbles, status bar, battery, wallpaper, every message.'],
              ['03', 'Export the scene.', 'Switch between iPhone and Android frames, zoom the canvas, shoot a 3× PNG.'],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 90}>
                <div className="rf-step">
                  <div className="rf-step-num">{n}</div>
                  <div><h4>{t}</h4><p>{d}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- CTA ---------------- */}
        <Reveal>
          <section className="rf-cta-final">
            <span className="rf-bubble b2" aria-hidden /><span className="rf-bubble b4" aria-hidden style={{ left: '12%', top: '20%', right: 'auto' }} />
            <h2>Ready to make your first screenshot?</h2>
            <p>Free, no watermark, exports in seconds.</p>
            {session
              ? <button className="fk-btn lg primary" onClick={() => onOpenStudio()}>Open the studio <Icon name="arrowRight" size={16} /></button>
              : <button className="fk-btn lg primary" onClick={() => onRequireAuth('register')}>Create your free account <Icon name="arrowRight" size={16} /></button>}
          </section>
        </Reveal>

        <footer className="rf-foot">
          <span>ReFake Studio · untuk cerita fiksi dan mockup kreatif.</span>
          <span>Not affiliated with any app shown.</span>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Kartu preset (contoh export)                                        */
/* ------------------------------------------------------------------ */

function PresetCard({ presetId, onOpen }: { presetId: string; onOpen: (p?: PlatformId, f?: FormatId) => void }) {
  const p = PRESETS.find((x) => x.id === presetId);
  if (!p) return null;
  return (
    <button className="fk-card2 rf-card2" onClick={() => onOpen(p.platform, p.format)}>
      <div className="prev"><PreviewThumb presetId={p.id} /></div>
      <div className="body">
        <div className="tag">{THEMES[p.platform].name} · {p.format}</div>
        <h4>{p.name}</h4>
        <p>{p.desc}</p>
        <span className="go">Open generator <Icon name="arrowRight" size={14} /></span>
      </div>
    </button>
  );
}
