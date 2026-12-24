import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  FORMATS, FORMATS_BY_PLATFORM, MODELS, PLATFORMS, PRESETS, THEMES, defaultScene, deviceSize, formatName, uid,
} from './data';
import type { FormatId, PlatformId, Scene } from './data';
import { Device, ScreenContent } from './Screens';
import {
  ActivityContent, ChatContent, CommentsContent, DisplayPanel, FeedContent, InboxContent, PostContent,
  ProfileContent, ScreensContent, SettingsPanel, StatusPanel, StoryContent, formatLabel,
} from './Panels';
import { Icon } from './icons';
import { BrandLogo } from './BrandLogo';
import './fake.css';

const LS_SCENE =   'refake-scene-v1';
const LS_PROJECTS =  'refake-projects-v1';
const LS_USER =  'refake-users-v1';
const LS_SESSION =  'refake-session-v1';
const LS_THEME =  'refake-theme';
const LS_EXPORTS =  'refake-exports-v1';
const LS_CHARACTERS = 'refake-characters-v1';

type Tab = 'editor' | 'projects' | 'characters' | 'gallery' | 'exports';

interface ProjectRec { id: string; name: string; updated: number; scene: Scene }
interface CharacterRec { id: string; name: string; handle: string; bio: string; avatar?: string; verified: boolean }
interface UserRec { email: string; name: string; pass: string }
interface ExportRec { id: string; name: string; at: number; image: string; w: number; h: number }

/** Isi field yang hilang dari versi scene lama (mis. grid/highlights profil). */
function normalizeScene(partial: Partial<Scene>): Scene {
  const base = defaultScene(partial.format || 'chat', partial.platform || 'whatsapp');
  const s: Scene = { ...base, ...partial } as Scene;
  s.display = { ...base.display, ...(partial.display || {}) };
  s.display.perPlatform = { ...(s.display.perPlatform || {}) };
  s.status = { ...base.status, ...(partial.status || {}) };
  s.device = { ...base.device, ...(partial.device || {}) };
  s.profile = { ...base.profile, ...(partial.profile || {}) } as Scene['profile'];
  if (!Array.isArray(s.profile.grid) || s.profile.grid.length === 0) s.profile.grid = base.profile.grid;
  if (!Array.isArray(s.profile.highlights)) s.profile.highlights = base.profile.highlights;
  s.post = { ...base.post, ...(partial.post || {}) };
  s.story = { ...base.story, ...(partial.story || {}) };
  s.screens = { ...base.screens, ...(partial.screens || {}) };
  s.contact = { ...base.contact, ...(partial.contact || {}) };
  s.me = { ...base.me, ...(partial.me || {}) };
  if (!Array.isArray(s.messages)) s.messages = base.messages;
  if (!Array.isArray(s.comments)) s.comments = base.comments;
  if (!Array.isArray(s.inbox)) s.inbox = base.inbox;
  if (!Array.isArray(s.notifications)) s.notifications = base.notifications;
  if (!Array.isArray(s.feed)) s.feed = base.feed;
  return s;
}

const read = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
};
const write = (key: string, val: unknown): boolean => {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; }
};

/* ------------------------------------------------------------------ */

export default function FakeApp() {
  /* ---------------- auth ---------------- */
  const [users, setUsers] = useState<UserRec[]>(() => read<UserRec[]>(LS_USER, [{ email: 'demo@refake.design', name: 'Demo Creator', pass: 'demo1234' }]));
  const [session, setSession] = useState<{ email: string; name: string } | null>(() => read(LS_SESSION, null));
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', pass: '' });
  const [authError, setAuthError] = useState('');

  /* ---------------- ui ---------------- */
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem(LS_THEME) === 'dark' ? 'dark' : 'light'));
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem(LS_THEME, theme); }, [theme]);

  const [view, setView] = useState<'landing' | 'studio'>('landing');
  const [tab, setTab] = useState<Tab>('editor');
  const [section, setSection] = useState<'content' | 'display' | 'status' | 'settings'>('content');
  const [formatOpen, setFormatOpen] = useState(false);
  const [platformOpen, setPlatformOpen] = useState(false);
  const [zoom, setZoom] = useState(0.72);
  const [autoZoom, setAutoZoom] = useState(true);
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const [flash, setFlash] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? '' : t)), 2400);
  }, []);

  /* ---------------- scene & projects ---------------- */
  const [scene, setScene] = useState<Scene>(() => normalizeScene(read<Partial<Scene>>(LS_SCENE, {})));
  const [projects, setProjects] = useState<ProjectRec[]>(() => read<ProjectRec[]>(LS_PROJECTS, []));
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [exportsList, setExportsList] = useState<ExportRec[]>(() => {
    const list = read<ExportRec[]>(LS_EXPORTS, []);
    return list.map((e) => ({ ...e, at: e.at || Date.now() }));
  });
  const [characters, setCharacters] = useState<CharacterRec[]>(() => read<CharacterRec[]>(LS_CHARACTERS, []));
  const [characterDraft, setCharacterDraft] = useState<Omit<CharacterRec, 'id'>>({ name: '', handle: '', bio: '', verified: false });
  const [editingCharacter, setEditingCharacter] = useState<string | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState('');
  const [characterTarget, setCharacterTarget] = useState<'contact' | 'me'>('contact');

  useEffect(() => { write(LS_SCENE, scene); }, [scene]);
  useEffect(() => { write(LS_PROJECTS, projects); }, [projects]);
  useEffect(() => { write(LS_CHARACTERS, characters); }, [characters]);
  useEffect(() => { write(LS_USER, users); }, [users]);
  useEffect(() => { write(LS_SESSION, session); }, [session]);

  const update = useCallback((fn: (d: Scene) => void) => {
    setScene((prev) => { const next = structuredClone(prev); fn(next); return next; });
  }, []);

  const saveCharacter = () => {
    const name = characterDraft.name.trim();
    if (!name) { showToast('Enter a character name'); return; }
    const rec: CharacterRec = { ...characterDraft, name, id: editingCharacter || uid() };
    setCharacters((list) => editingCharacter ? list.map((c) => c.id === editingCharacter ? rec : c) : [rec, ...list]);
    setEditingCharacter(null);
    setCharacterDraft({ name: '', handle: '', bio: '', verified: false });
    showToast(editingCharacter ? 'Character updated' : 'Character added');
  };
  const editCharacter = (c: CharacterRec) => {
    setEditingCharacter(c.id);
    setCharacterDraft({ name: c.name, handle: c.handle, bio: c.bio, avatar: c.avatar, verified: c.verified });
  };
  const applyCharacter = (id = selectedCharacter) => {
    const c = characters.find((item) => item.id === id);
    if (!c) { showToast('Create a character first'); return; }
    update((d) => {
      d.profile = { ...d.profile, name: c.name, handle: c.handle, bio: c.bio, avatar: c.avatar || d.profile.avatar };
      if (characterTarget === 'contact') d.contact = { ...d.contact, name: c.name, handle: c.handle, sub: c.bio, avatar: c.avatar || d.contact.avatar, verified: c.verified };
      else d.me = { ...d.me, name: c.name, handle: c.handle, avatar: c.avatar || d.me.avatar };
    });
    showToast(`${c.name} applied to ${characterTarget === 'contact' ? 'other person' : 'you'}`);
  };

  /* ---------------- url params ---------------- */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const pf = q.get('platform') as PlatformId | null;
    const fm = q.get('mode') as FormatId | null;
    if (pf && THEMES[pf]) {
      update((d) => {
        d.platform = pf;
        const t = THEMES[pf];
        const allowed = FORMATS_BY_PLATFORM[pf] || [];
        if (fm && allowed.includes(fm)) d.format = fm;
        else if (!allowed.includes(d.format)) d.format = allowed[0] || 'chat';
        d.display.dark = t.dark || d.format === 'story' || d.format === 'screens';
      });
    }
    if (q.get('app') === 'studio' || pf) setView('studio');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- zoom fit ---------------- */
  const stageRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const computeFit = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const size = deviceSize(scene.device.model);
    const pad = 48;
    const zw = (el.clientWidth - pad) / (size.w + 24);
    const zh = (el.clientHeight - pad) / (size.h + 24);
    // minimal 42% supaya isi layar HP tetap terbaca; kalau tidak muat, stage bisa di-scroll
    setZoom(Math.max(0.42, Math.min(1.1, Math.min(zw, zh))));
  }, [scene.device.model]);
  useEffect(() => {
    if (view !== 'studio' || !autoZoom) return;
    computeFit();
    const ro = new ResizeObserver(computeFit);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [view, autoZoom, computeFit]);

  /* ---------------- format / platform ---------------- */
  const setFormat = (f: FormatId) => {
    update((d) => {
      d.format = f;
      if (f === 'story' || f === 'screens') d.display.dark = true;
      if (f === 'post' || f === 'comments' || f === 'feed' || f === 'activity' || f === 'profile') d.display.dark = THEMES[d.platform].id === 'discord' || d.platform === 'tiktok' && false;
    });
    setFormatOpen(false);
  };
  const formatsFor = (p: PlatformId) => {
    const ids = FORMATS_BY_PLATFORM[p] || FORMATS.map((f) => f.id);
    return FORMATS.filter((f) => ids.includes(f.id));
  };
  const setPlatform = (p: PlatformId) => {
    update((d) => {
      if (d.platform === p) return;
      const t = THEMES[p];
      // simpan tampilan platform lama supaya tidak menimpa pengaturan platform lain
      (d.display.perPlatform ||= {})[d.platform] = {
        wallpaper: d.display.wallpaper, outColor: d.display.outColor, inColor: d.display.inColor,
        showColors: d.display.showColors, fontSize: d.display.fontSize,
        bubbleRadius: d.display.bubbleRadius, wallpaperDim: d.display.wallpaperDim, dark: d.display.dark,
      };
      d.platform = p;
      const allowed = FORMATS_BY_PLATFORM[p] || [];
      if (!allowed.includes(d.format)) d.format = allowed[0] || 'chat';
      const saved = d.display.perPlatform[p];
      if (saved) {
        d.display.wallpaper = saved.wallpaper; d.display.outColor = saved.outColor; d.display.inColor = saved.inColor;
        d.display.showColors = saved.showColors; d.display.fontSize = saved.fontSize;
        d.display.bubbleRadius = saved.bubbleRadius; d.display.wallpaperDim = saved.wallpaperDim;
        d.display.dark = saved.dark ?? (t.dark || d.format === 'story' || d.format === 'screens');
      } else {
        d.display.wallpaper = undefined; d.display.outColor = ''; d.display.inColor = '';
        d.display.showColors = true; d.display.fontSize = 15; d.display.bubbleRadius = 0; d.display.wallpaperDim = 28;
        d.display.dark = t.dark || d.format === 'story' || d.format === 'screens';
      }
    });
    setPlatformOpen(false);
  };

  /* ---------------- scene actions ---------------- */
  const newScene = (format?: FormatId, platform?: PlatformId) => {
    const s = defaultScene(format ?? scene.format, platform ?? scene.platform);
    s.display.dark = THEMES[s.platform].dark || s.format === 'story' || s.format === 'screens';
    setScene(s);
    setActiveProject(null);
    setTab('editor'); setView('studio'); setSection('content');
    showToast('New scene created');
  };

  const applyPreset = (presetId: string) => {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    const s = defaultScene(p.format, p.platform);
    const allowed = FORMATS_BY_PLATFORM[p.platform] || [];
    if (!allowed.includes(s.format)) s.format = allowed[0] || 'chat';
    s.title = p.name;
    p.apply(s);
    s.display.dark = THEMES[s.platform].dark || p.format === 'story' || p.format === 'screens';
    setScene(s);
    setActiveProject(null);
    setView('studio'); setTab('editor'); setSection('content');
    showToast(`Opened “${p.name}”`);
  };

  const saveProject = () => {
    const name = scene.title || 'Untitled';
    if (activeProject) {
      setProjects((ps) => ps.map((p) => (p.id === activeProject ? { ...p, name, updated: Date.now(), scene: structuredClone(scene) } : p)));
      showToast(`Saved “${name}”`);
    } else {
      const id = uid();
      setProjects((ps) => [{ id, name, updated: Date.now(), scene: structuredClone(scene) }, ...ps]);
      setActiveProject(id);
      showToast(`Saved “${name}” to Projects`);
    }
  };

  const openProject = (id: string) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    setScene(normalizeScene(structuredClone(p.scene)));
    setActiveProject(id);
    setView('studio'); setTab('editor'); setSection('content');
    showToast(`Opened “${p.name}”`);
  };
  const duplicateProject = (id: string) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    const copy: ProjectRec = { id: uid(), name: `${p.name} copy`, updated: Date.now(), scene: structuredClone(p.scene) };
    setProjects((ps) => [copy, ...ps]);
    showToast('Project duplicated');
  };
  const deleteProject = (id: string) => {
    setProjects((ps) => ps.filter((p) => p.id !== id));
    if (activeProject === id) setActiveProject(null);
    showToast('Project deleted');
  };

  /* ---------------- export ---------------- */
  const exportPng = async (download = true) => {
    const node = deviceRef.current?.querySelector('.dev-shell') as HTMLElement | null;
    if (!node) return null;
    setExporting(true);
    try {
      const dataUrl = await toPng(node, { pixelRatio: 3, cacheBust: false, backgroundColor: undefined });
      const name = `${formatLabel(scene).replace(/\s+/g, '-').toLowerCase()}.png`;
      const img = new Image();
      await new Promise<void>((res) => { img.onload = () => res(); img.onerror = () => res(); img.src = dataUrl; });
      const rec: ExportRec = { id: uid(), name: `${scene.title || formatLabel(scene)}.png`, at: Date.now(), image: dataUrl, w: img.width || 0, h: img.height || 0 };
      setExportsList((list) => {
        const next = [rec, ...list].slice(0, 8);
        if (!write(LS_EXPORTS, next)) {
          const small = next.map((e, i) => (i === 0 ? e : { ...e, image: '' }));
          write(LS_EXPORTS, small);
        }
        return next;
      });
      if (download) {
        const a = document.createElement('a');
        a.href = dataUrl; a.download = name; a.click();
      }
      showToast(download ? `PNG exported · ${img.width}×${img.height}` : 'Snapshot saved to Exports');
      return dataUrl;
    } catch (err) {
      console.error(err);
      showToast('Export failed — try again');
      return null;
    } finally {
      setExporting(false);
    }
  };

  const snapshot = async () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 450);
    await exportPng(true);
  };

  /* ---------------- auth actions ---------------- */
  const openAuth = (mode: 'login' | 'register') => { setAuthMode(mode); setAuthError(''); setAuthForm({ name: '', email: '', pass: '' }); };
  const submitAuth = () => {
    const email = authForm.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setAuthError('Enter a valid email address.');
    if (authForm.pass.length < 6) return setAuthError('Password must be at least 6 characters.');
    if (authMode === 'register') {
      if (!authForm.name.trim()) return setAuthError('Enter your name.');
      if (users.some((u) => u.email === email)) return setAuthError('An account with this email already exists.');
      const u: UserRec = { email, name: authForm.name.trim(), pass: authForm.pass };
      setUsers((us) => [...us, u]);
      setSession({ email: u.email, name: u.name });
      setAuthMode(null);
      showToast(`Welcome, ${u.name}`);
      return;
    }
    const found = users.find((u) => u.email === email);
    if (!found || found.pass !== authForm.pass) return setAuthError('Wrong email or password.');
    setSession({ email: found.email, name: found.name });
    setAuthMode(null);
    showToast(`Welcome back, ${found.name}`);
  };
  const logout = () => { setSession(null); showToast('Signed out'); };

  /* ---------------- current content panel ---------------- */
  const contentPanel = useMemo(() => {
    const common = { s: scene, update };
    switch (scene.format) {
      case 'chat': return <ChatContent {...common} />;
      case 'post': return <PostContent {...common} />;
      case 'comments': return <CommentsContent {...common} />;
      case 'story': return <StoryContent {...common} />;
      case 'inbox': return <InboxContent {...common} />;
      case 'activity': return <ActivityContent {...common} />;
      case 'feed': return <FeedContent {...common} />;
      case 'profile': return <ProfileContent {...common} />;
      case 'screens': return <ScreensContent {...common} />;
      default: return <ChatContent {...common} />;
    }
  }, [scene, update]);

  const platform = PLATFORMS.find((p) => p.id === scene.platform)!;
  const format = FORMATS.find((f) => f.id === scene.format)!;
  const size = deviceSize(scene.device.model);

  /* ================================================================ */
  if (view === 'landing') {
    return (
      <div className="fk-land" onClick={() => { setFormatOpen(false); setPlatformOpen(false); }}>
        <div className="fk-land-in">
          <div className="fk-nav">
            <div className="fk-brand"><span className="fk-brand-mark">RF</span> ReFake <small>Studio</small></div>
            <div className="fk-nav-links">
              <button onClick={() => document.getElementById('sec-generators')?.scrollIntoView({ behavior: 'smooth' })}>Generators</button>
              <button onClick={() => document.getElementById('sec-examples')?.scrollIntoView({ behavior: 'smooth' })}>Examples</button>
              <button onClick={() => setView('studio')}>Studio</button>
              <button onClick={() => setView('studio')}>Gallery</button>
            </div>
            <div className="fk-user">
              <button className="fk-icon-btn" title="Light / dark" onClick={(e) => { e.stopPropagation(); setTheme(theme === 'light' ? 'dark' : 'light'); }}>
                <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
              </button>
              {session
                ? <><span className="fk-hint" style={{ marginRight: 4 }}>{session.name}</span><button className="fk-btn sm" onClick={() => setView('studio')}>Open Studio</button></>
                : <><button className="fk-btn sm ghost" onClick={() => openAuth('login')}>Log in</button><button className="fk-btn sm primary" onClick={() => setView('studio')}>Open Studio</button></>}
            </div>
          </div>

          <section className="fk-hero">
            <span className="fk-kicker">Free PNGs. No sign-up.</span>
            <h1 className="fk-h1">Fake Chat Generator for Screenshots, Posts &amp; Videos.</h1>
            <p className="fk-lead">
              Use our fake chat maker to create realistic screenshots for WhatsApp, iMessage, Instagram, and TikTok.
              Write both sides of a fake text message conversation, customize names and profile photos, and download
              your screenshot for memes, stories, or mockups.
            </p>
            <div className="fk-cta-row">
              <button className="fk-btn lg primary" onClick={() => { setPlatform('whatsapp'); setFormat('chat'); setView('studio'); }}>Start with WhatsApp <Icon name="arrowRight" size={16} /></button>
              <button className="fk-btn lg" onClick={() => setView('studio')}>Open the editor</button>
            </div>

            <div className="fk-plat-row">
              {PLATFORMS.slice(0, 8).map((p) => (
                <button key={p.id} className="fk-plat-pill" onClick={() => { setPlatform(p.id); setFormat('chat'); setView('studio'); }}>
                  <BrandLogo id={p.id} size={20} />
                  {p.name}
                </button>
              ))}
              <span className="fk-plat-pill" style={{ color: 'var(--text-2)' }}>+{PLATFORMS.length - 8} more</span>
            </div>

            <div className="fk-stats">
              <div><b>{FORMATS.length}</b><span>Layout formats</span></div>
              <div><b>{PLATFORMS.length}</b><span>Platforms</span></div>
              <div><b>{PRESETS.length}</b><span>Ready-made scenes</span></div>
              <div><b>iOS · Android</b><span>Device frames</span></div>
            </div>
          </section>

          <section className="fk-section" id="sec-examples">
            <div className="fk-sec-k">Real exports</div>
            <h2 className="fk-sec-h">See what the editor actually makes.</h2>
            <p className="fk-lead" style={{ marginBottom: 22 }}>Start with a believable scene, then change every name, profile photo, message, and timestamp.</p>
            <div className="fk-grid-3">
              {PRESETS.slice(0, 6).map((p) => (
                <button key={p.id} className="fk-card2" onClick={() => applyPreset(p.id)}>
                  <div className="prev">
                    <PreviewThumb presetId={p.id} />
                  </div>
                  <div className="body">
                    <div className="tag">{THEMES[p.platform].name} · {p.format}</div>
                    <h4>{p.name}</h4>
                    <p>{p.desc}</p>
                    <span className="go">Open generator <Icon name="arrowRight" size={14} /></span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="fk-section" id="sec-generators">
            <div className="fk-sec-k">Pick a surface</div>
            <h2 className="fk-sec-h">Every format, every platform.</h2>
            <div className="fk-grid-3">
              {FORMATS.map((f) => (
                <button key={f.id} className="fk-card2" onClick={() => { setFormat(f.id); setView('studio'); }}>
                  <div className="body">
                    <div className="tag">{f.id}</div>
                    <h4>{f.name}</h4>
                    <p>{f.desc}</p>
                    <span className="go">Open editor <Icon name="arrowRight" size={14} /></span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="fk-section">
            <div className="fk-sec-k">Workflow</div>
            <h2 className="fk-sec-h">Three moves, then you are exporting.</h2>
            <div className="fk-grid-3">
              {[
                ['01', 'Pick a surface.', 'Choose the format (chat, comments, story, post, feed, activity, inbox, profile, screens) and the platform.'],
                ['02', 'Edit the details.', 'Set names, avatars, timestamps, bubbles, status bar, battery, network, wallpaper, and every message in the left panel.'],
                ['03', 'Export the scene.', 'Switch between iPhone and Android frames, zoom the canvas, then shoot a PNG without signing up.'],
              ].map(([n, t, d]) => (
                <div key={n} className="fk-card2" style={{ padding: 18 }}>
                  <div className="tag">{n}</div>
                  <h4>{t}</h4>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </section>

          <footer style={{ marginTop: 70, paddingTop: 22, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', color: 'var(--text-2)', fontSize: 12.5 }}>
            <span>ReFake Studio · AU Studio rebuild · for fictional stories and mockups only.</span>
            <span>Not affiliated with any app shown.</span>
          </footer>
        </div>
      </div>
    );
  }

  /* ================================================================ */
  return (
    <div className="fk-app" onClick={() => { if (formatOpen) setFormatOpen(false); if (platformOpen) setPlatformOpen(false); }}>
      {/* top bar */}
      <header className="fk-top">
        <div className="fk-brand">
          <span className="fk-brand-mark">RF</span>
          <span style={{ cursor: 'pointer' }} onClick={() => setView('landing')}>ReFake</span>
          <small>Studio</small>
        </div>
        <nav className="fk-tabs">
          {([['editor', 'Editor'], ['projects', 'Projects'], ['characters', 'Characters'], ['gallery', 'Gallery'], ['exports', 'Exports']] as [Tab, string][]).map(([id, label]) => (
            <button key={id} className={`fk-tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>
              {label}
              {id === 'projects' && projects.length > 0 && <span className="badge">{projects.length}</span>}
              {id === 'characters' && characters.length > 0 && <span className="badge">{characters.length}</span>}
              {id === 'exports' && exportsList.length > 0 && <span className="badge">{exportsList.length}</span>}
            </button>
          ))}
        </nav>
        <div className="fk-user">
          <button className="fk-icon-btn" title={theme === 'light' ? 'Dark theme' : 'Light theme'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
          </button>
          {session ? (
            <div className="fk-row" style={{ gap: 6 }}>
              <span className="fk-ava" style={{ width: 30, height: 30, background: 'var(--accent)', fontSize: 11.5 }}>{session.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</span>
              <button className="fk-btn sm ghost" onClick={logout}>Sign out</button>
            </div>
          ) : (
            <>
              <button className="fk-btn sm ghost" onClick={() => openAuth('login')}>Log in</button>
              <button className="fk-btn sm" onClick={() => openAuth('register')}>Sign up</button>
            </>
          )}
        </div>
      </header>

      {tab === 'editor' && (
        <div className="fk-body">
          {/* ---------------- left panel ---------------- */}
          <aside className="fk-side">
            <div className="fk-side-head">
              <div className="fk-selector">
                <div className="fk-drop">
                  <button className="fk-drop-btn" onClick={(e) => { e.stopPropagation(); setFormatOpen((v) => !v); setPlatformOpen(false); }}>
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="layers" size={17} /></span>
                    <span className="grow"><span className="k">Format</span><span className="v">{formatName(scene.platform, scene.format)}</span></span>
                    <Icon name="down" size={15} style={{ color: 'var(--text-3)' }} />
                  </button>
                  {formatOpen && (
                    <div className="fk-menu" onClick={(e) => e.stopPropagation()}>
                      <div className="fk-menu-head">Choose format · {platform.name}</div>
                      {formatsFor(scene.platform).map((f) => (
                        <button key={f.id} className={`fk-menu-item ${f.id === scene.format ? 'on' : ''}`} onClick={() => setFormat(f.id)}>
                          <Icon name="file" size={15} />
                          <span style={{ flex: 1 }}>{formatName(scene.platform, f.id)}<small>{f.desc}</small></span>
                          {f.id === scene.format && <Icon name="check" size={15} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="fk-drop">
                  <button className="fk-drop-btn" onClick={(e) => { e.stopPropagation(); setPlatformOpen((v) => !v); setFormatOpen(false); }}>
                    <BrandLogo id={platform.id} size={34} radius={10} />
                    <span className="grow"><span className="k">Platform</span><span className="v">{platform.name}</span></span>
                    <Icon name="down" size={15} style={{ color: 'var(--text-3)' }} />
                  </button>
                  {platformOpen && (
                    <div className="fk-menu right" onClick={(e) => e.stopPropagation()}>
                      <div className="fk-menu-head">Choose platform</div>
                      {PLATFORMS.map((p) => (
                        <button key={p.id} className={`fk-menu-item ${p.id === scene.platform ? 'on' : ''}`} onClick={() => setPlatform(p.id)}>
                          <BrandLogo id={p.id} size={22} />
                          <span style={{ flex: 1 }}>{p.name}</span>
                          {p.id === scene.platform && <Icon name="check" size={15} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="fk-seg" style={{ padding: 3 }}>
                  {([['content', 'Content'], ['display', 'Display'], ['status', 'Status bar'], ['settings', 'Scene']] as const).map(([id, label]) => (
                    <button key={id} className={section === id ? 'on' : ''} style={{ fontSize: 11.5 }} onClick={() => setSection(id)}>{label}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="fk-side-scroll">
              {section === 'content' && <>
                {contentPanel}
                <div className="fk-card" style={{ marginTop: 12 }}>
                  <div className="fk-card-title"><h3><Icon name="user" size={15} /> Character library</h3></div>
                  <p className="fk-hint" style={{ margin: '0 0 10px' }}>Reuse a saved character in any platform or format.</p>
                  {characters.length ? <>
                    <label className="fk-label">Character</label>
                    <select className="fk-input" value={selectedCharacter} onChange={(e) => setSelectedCharacter(e.target.value)}>
                      <option value="">Choose a character</option>
                      {characters.map((c) => <option key={c.id} value={c.id}>{c.name}{c.handle ? ` · ${c.handle}` : ''}</option>)}
                    </select>
                    <label className="fk-label" style={{ marginTop: 9 }}>Apply as</label>
                    <select className="fk-input" value={characterTarget} onChange={(e) => setCharacterTarget(e.target.value as 'contact' | 'me')}>
                      <option value="contact">Other person / profile shown</option><option value="me">You / current account</option>
                    </select>
                    <button className="fk-btn primary" style={{ width: '100%', marginTop: 10 }} onClick={() => applyCharacter()} disabled={!selectedCharacter}>Apply character</button>
                  </> : <p className="fk-hint">No saved characters yet. Create one to reuse it here.</p>}
                  <button className="fk-btn sm" style={{ marginTop: 8 }} onClick={() => setTab('characters')}><Icon name="plus" size={14} /> Manage characters</button>
                </div>
              </>}
              {section === 'display' && <DisplayPanel s={scene} update={update} />}
              {section === 'status' && <StatusPanel s={scene} update={update} />}
              {section === 'settings' && (
                <>
                  <SettingsPanel s={scene} update={update} onReset={() => newScene()} />
                  <div style={{ height: 12 }} />
                  <div className="fk-card">
                    <div className="fk-card-title"><h3><Icon name="folder" size={15} /> Open a preset</h3></div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {PRESETS.slice(0, 8).map((p) => (
                        <button key={p.id} className="fk-chip" onClick={() => applyPreset(p.id)}>{p.name}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>

          {/* ---------------- stage ---------------- */}
          <main className="fk-stage">
            <div className="fk-stage-top">
              <div className="fk-stage-title">
                <BrandLogo id={scene.platform} size={18} />
                <b>{formatLabel(scene)}</b>
                <span>· {scene.device.model}</span>
              </div>
              <div className="fk-row" style={{ gap: 6 }}>
                <span className="fk-hint">{scene.display.dark ? 'Dark' : 'Light'} · {size.w}×{size.h} @1x</span>
              </div>
            </div>

            <div className="fk-stage-center" ref={stageRef}>
              <div ref={deviceRef} style={{ position: 'relative' }}>
                <Device s={scene} zoom={zoom} selectedMsg={selectedMsg} onSelectMsg={(id) => { setSelectedMsg(id); setSection('content'); }} />
                {flash && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: .85, borderRadius: 40, pointerEvents: 'none' }} />}
              </div>
            </div>

            <div className="fk-stage-bottom">
              <div className="fk-row" style={{ gap: 4 }}>
                <button className="fk-icon-btn" title="Zoom out" onClick={() => { setAutoZoom(false); setZoom((z) => Math.max(0.3, +(z - 0.08).toFixed(2))); }}><Icon name="minus" size={17} /></button>
                <span className="fk-zoom-chip" style={{ display: 'grid', placeItems: 'center' }}>{Math.round(zoom * 100)}%</span>
                <button className="fk-icon-btn" title="Zoom in" onClick={() => { setAutoZoom(false); setZoom((z) => Math.min(1.4, +(z + 0.08).toFixed(2))); }}><Icon name="plus" size={17} /></button>
                <button className={`fk-btn sm ${autoZoom ? 'accent' : ''}`} title="Fit to screen" onClick={() => { setAutoZoom(true); computeFit(); }}>Fit</button>
              </div>
              <span style={{ width: 1, height: 24, background: 'var(--line)' }} />
              <div className="fk-row" style={{ gap: 6 }}>
                <select
                  className="fk-input"
                  style={{ width: 176, minHeight: 34, height: 34 }}
                  value={`${scene.device.kind}:${scene.device.model}`}
                  onChange={(e) => {
                    const [kind, ...rest] = e.target.value.split(':');
                    const model = rest.join(':');
                    update((d) => { d.device.kind = kind as 'iphone' | 'android'; d.device.model = model; });
                  }}
                >
                  <optgroup label="iPhone">
                    {MODELS.iphone.map((m) => <option key={m} value={`iphone:${m}`}>{m}</option>)}
                  </optgroup>
                  <optgroup label="Android">
                    {MODELS.android.map((m) => <option key={m} value={`android:${m}`}>{m}</option>)}
                  </optgroup>
                </select>
                <button className="fk-icon-btn" title={scene.device.kind === 'iphone' ? 'Switch to Android' : 'Switch to iPhone'}
                  onClick={() => update((d) => { d.device.kind = d.device.kind === 'iphone' ? 'android' : 'iphone'; d.device.model = d.device.kind === 'iphone' ? 'iPhone 16 Pro' : 'Pixel 9 Pro'; })}>
                  <Icon name="rotate" size={17} />
                </button>
              </div>
              <span style={{ width: 1, height: 24, background: 'var(--line)' }} />
              <button className="fk-btn sm" onClick={snapshot} disabled={exporting} title="Shoot: capture the device and download PNG">
                <Icon name="camera" size={16} /> {exporting ? 'Capturing…' : 'Camera · PNG'}
              </button>
              <button className="fk-btn sm" onClick={() => exportPng(false)} disabled={exporting} title="Save snapshot to Exports">
                <Icon name="save" size={15} /> Save image
              </button>
              <button className="fk-btn sm accent" onClick={saveProject}><Icon name="save" size={15} /> Save project</button>
            </div>
          </main>
        </div>
      )}

      {/* ---------------- projects tab ---------------- */}
      {tab === 'projects' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '26px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div className="fk-sec-k">Projects</div>
              <h2 className="fk-sec-h" style={{ margin: '6px 0 0' }}>Your saved scenes</h2>
            </div>
            <div className="fk-row">
              <button className="fk-btn" onClick={() => newScene()}><Icon name="plus" size={15} /> New scene</button>
              <button className="fk-btn primary" onClick={() => { saveProject(); }}><Icon name="save" size={15} /> Save current scene</button>
            </div>
          </div>
          <p className="fk-hint" style={{ marginBottom: 18 }}>A project stores every layer of the phone screen: platform, format, messages, display colors, status bar, and device model. {session ? `Signed in as ${session.email}.` : 'Not signed in — projects are stored in this browser.'}</p>
          {projects.length === 0 ? (
            <div className="fk-card" style={{ padding: 34, textAlign: 'center' }}>
              <Icon name="folder" size={28} style={{ color: 'var(--text-3)' }} />
              <h3 style={{ margin: '12px 0 6px', fontFamily: 'var(--font)' }}>No projects yet</h3>
              <p className="fk-hint" style={{ maxWidth: 420, margin: '0 auto 16px' }}>Build a scene in the Editor, then press “Save project”. It will show up here with its thumbnail.</p>
              <button className="fk-btn primary" onClick={() => { setTab('editor'); setView('studio'); }}>Open the editor</button>
            </div>
          ) : (
            <div className="fk-grid-3">
              {projects.map((p) => (
                <div key={p.id} className="fk-card2">
                  <button className="prev" onClick={() => openProject(p.id)} title="Open project">
                    <ThumbScreen scene={p.scene} k={0.42} />
                  </button>
                  <div className="body">
                    <div className="tag">{THEMES[p.scene.platform].name} · {p.scene.format}</div>
                    <h4>{p.name}{activeProject === p.id && <span style={{ fontSize: 11, color: 'var(--accent)', marginLeft: 6 }}>active</span>}</h4>
                    <p>{p.scene.messages.length} messages · {p.scene.device.model} · updated {new Date(p.updated).toLocaleString()}</p>
                    <div className="fk-row" style={{ marginTop: 12 }}>
                      <button className="fk-btn sm" onClick={() => openProject(p.id)}><Icon name="edit" size={14} /> Open</button>
                      <button className="fk-btn sm ghost" onClick={() => duplicateProject(p.id)} title="Duplicate"><Icon name="duplicate" size={14} /></button>
                      <button className="fk-btn sm ghost danger" onClick={() => deleteProject(p.id)} title="Delete"><Icon name="trash" size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------- gallery tab ---------------- */}
      {tab === 'characters' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '26px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <div><div className="fk-sec-k">Reusable library</div><h2 className="fk-sec-h" style={{ margin: '6px 0 0' }}>Characters</h2><p className="fk-hint" style={{ margin: '6px 0 0' }}>Create profiles once, then apply them in any generator.</p></div>
            <button className="fk-btn" onClick={() => { setEditingCharacter(null); setCharacterDraft({ name: '', handle: '', bio: '', verified: false }); }}><Icon name="plus" size={15} /> New character</button>
          </div>
          <div className="fk-grid-3" style={{ alignItems: 'start' }}>
            <div className="fk-card" style={{ padding: 18 }}>
              <div className="fk-card-title"><h3>{editingCharacter ? 'Edit character' : 'Create character'}</h3></div>
              <label className="fk-label">Name</label><input className="fk-input" value={characterDraft.name} onChange={(e) => setCharacterDraft({ ...characterDraft, name: e.target.value })} placeholder="Character name" />
              <label className="fk-label" style={{ marginTop: 10 }}>Handle</label><input className="fk-input" value={characterDraft.handle} onChange={(e) => setCharacterDraft({ ...characterDraft, handle: e.target.value })} placeholder="@username" />
              <label className="fk-label" style={{ marginTop: 10 }}>Bio / status</label><textarea className="fk-input" value={characterDraft.bio} onChange={(e) => setCharacterDraft({ ...characterDraft, bio: e.target.value })} placeholder="Short bio or status" rows={3} />
              <label className="fk-label" style={{ marginTop: 10 }}>Avatar</label>
              <div className="fk-row" style={{ gap: 10 }}>
                {characterDraft.avatar && <img src={characterDraft.avatar} alt="Character avatar" style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: '50%' }} />}
                <label className="fk-btn sm" style={{ cursor: 'pointer' }}><Icon name="image" size={14} /> Choose photo<input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const reader = new FileReader(); reader.onload = () => setCharacterDraft((d) => ({ ...d, avatar: String(reader.result) })); reader.readAsDataURL(f); }} /></label>
                {characterDraft.avatar && <button className="fk-btn sm ghost" onClick={() => setCharacterDraft({ ...characterDraft, avatar: undefined })}>Remove</button>}
              </div>
              <label className="fk-row" style={{ gap: 8, margin: '13px 0' }}><input type="checkbox" checked={characterDraft.verified} onChange={(e) => setCharacterDraft({ ...characterDraft, verified: e.target.checked })} /> Verified badge</label>
              <div className="fk-row"><button className="fk-btn primary" onClick={saveCharacter}><Icon name="save" size={14} /> {editingCharacter ? 'Save changes' : 'Save character'}</button>{editingCharacter && <button className="fk-btn sm ghost" onClick={() => { setEditingCharacter(null); setCharacterDraft({ name: '', handle: '', bio: '', verified: false }); }}>Cancel</button>}</div>
            </div>
            {characters.map((c) => <div className="fk-card" key={c.id} style={{ padding: 18 }}>
              <div className="fk-row" style={{ alignItems: 'center', gap: 12 }}>
                {c.avatar ? <img src={c.avatar} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '50%' }} /> : <div className="fk-ava" style={{ width: 48, height: 48 }}>{c.name.slice(0, 1).toUpperCase()}</div>}
                <div><strong>{c.name}{c.verified ? ' ✓' : ''}</strong><div className="fk-hint">{c.handle || 'No handle'}</div></div>
              </div>
              {c.bio && <p className="fk-hint" style={{ margin: '12px 0' }}>{c.bio}</p>}
              <div className="fk-row" style={{ flexWrap: 'wrap', gap: 7 }}>
                <button className="fk-btn sm primary" onClick={() => { setSelectedCharacter(c.id); setCharacterTarget('contact'); setTab('editor'); showToast(`${c.name} ready to apply in the editor`); }}><Icon name="edit" size={14} /> Use in editor</button>
                <button className="fk-btn sm" onClick={() => editCharacter(c)}><Icon name="edit" size={14} /> Edit</button>
                <button className="fk-btn sm ghost danger" onClick={() => { setCharacters((list) => list.filter((x) => x.id !== c.id)); if (selectedCharacter === c.id) setSelectedCharacter(''); }}><Icon name="trash" size={14} /> Delete</button>
              </div>
            </div>)}
          </div>
          {!characters.length && <p className="fk-hint" style={{ marginTop: 14 }}>Saved characters are stored in this browser and available across all platforms.</p>}
        </div>
      )}

      {tab === 'gallery' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '26px 30px' }}>
          <div className="fk-sec-k">Gallery</div>
          <h2 className="fk-sec-h" style={{ margin: '6px 0 6px' }}>Ready-made scenes</h2>
          <p className="fk-hint" style={{ marginBottom: 18 }}>Open a preset to load it into the editor — every field stays editable.</p>
          <div className="fk-grid-3">
            {PRESETS.map((p) => (
              <button key={p.id} className="fk-card2" onClick={() => applyPreset(p.id)}>
                <div className="prev">
                  <PreviewThumb presetId={p.id} />
                </div>
                <div className="body">
                  <div className="tag">{THEMES[p.platform].name} · {p.format}</div>
                  <h4>{p.name}</h4>
                  <p>{p.desc}</p>
                  <span className="go">Open in editor <Icon name="arrowRight" size={14} /></span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- exports tab ---------------- */}
      {tab === 'exports' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '26px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div className="fk-sec-k">Exports</div>
              <h2 className="fk-sec-h" style={{ margin: '6px 0 0' }}>PNG snapshots</h2>
            </div>
            <div className="fk-row">
              <button className="fk-btn" onClick={() => exportPng(true)} disabled={exporting}><Icon name="camera" size={15} /> {exporting ? 'Exporting…' : 'New PNG export'}</button>
              {exportsList.length > 0 && <button className="fk-btn sm ghost danger" onClick={() => { setExportsList([]); write(LS_EXPORTS, []); }}><Icon name="trash" size={14} /> Clear</button>}
            </div>
          </div>
          <p className="fk-hint" style={{ margin: '8px 0 18px' }}>Exports are rendered at 3× from the device frame. The 8 most recent are kept in this browser.</p>
          {exportsList.length === 0 ? (
            <div className="fk-card" style={{ padding: 34, textAlign: 'center' }}>
              <Icon name="download" size={28} style={{ color: 'var(--text-3)' }} />
              <h3 style={{ margin: '12px 0 6px', fontFamily: 'var(--font)' }}>No exports yet</h3>
              <p className="fk-hint" style={{ maxWidth: 420, margin: '0 auto 16px' }}>Go to the Editor and hit the Camera button under the phone. The PNG downloads and lands here.</p>
              <button className="fk-btn primary" onClick={() => setTab('editor')}>Back to editor</button>
            </div>
          ) : (
            <div className="fk-grid-3">
              {exportsList.map((e) => (
                <div key={e.id} className="fk-card2">
                  <div className="prev" style={{ aspectRatio: '4/5', background: 'var(--panel-2)' }}>
                    {e.image ? <img src={e.image} alt={e.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <Icon name="image" size={30} style={{ color: 'var(--text-3)' }} />}
                  </div>
                  <div className="body">
                    <div className="tag">{new Date(e.at).toLocaleString()}</div>
                    <h4 style={{ fontSize: 15 }}>{e.name}</h4>
                    <p>{e.w}×{e.h}px</p>
                    <div className="fk-row" style={{ marginTop: 12 }}>
                      <a className="fk-btn sm" href={e.image} download={e.name} style={{ textDecoration: 'none' }}><Icon name="download" size={14} /> Download</a>
                      <button className="fk-btn sm ghost danger" onClick={() => setExportsList((l) => l.filter((x) => x.id !== e.id))}><Icon name="trash" size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------- auth modal ---------------- */}
      {authMode && (
        <div className="fk-modal-bg" onClick={() => setAuthMode(null)}>
          <div className="fk-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="sub">{authMode === 'login' ? 'Log in to keep your projects and exports under one profile.' : 'Sign up free — accounts are stored locally in this browser for this demo.'}</p>
            <div className="fk-col" style={{ gap: 12 }}>
              {authMode === 'register' && (
                <label><span className="fk-label">Name</span><input className="fk-input" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Nayla" autoFocus /></label>
              )}
              <label><span className="fk-label">Email</span><input className="fk-input" type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
              <label><span className="fk-label">Password</span><input className="fk-input" type="password" value={authForm.pass} onChange={(e) => setAuthForm({ ...authForm, pass: e.target.value })} placeholder="min. 6 characters" onKeyDown={(e) => { if (e.key === 'Enter') submitAuth(); }} /></label>
              {authError && <div style={{ color: '#dc2626', fontSize: 12.5, fontWeight: 600 }}>{authError}</div>}
              <button className="fk-btn primary" style={{ width: '100%', height: 40 }} onClick={submitAuth}>{authMode === 'login' ? 'Log in' : 'Create account'}</button>
              <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--text-2)' }}>
                {authMode === 'login' ? <>No account? <button className="fk-btn sm ghost" onClick={() => openAuth('register')}>Sign up</button></> : <>Already have one? <button className="fk-btn sm ghost" onClick={() => openAuth('login')}>Log in</button></>}
              </div>
              {authMode === 'login' && <div className="fk-hint" style={{ textAlign: 'center' }}>Demo account: demo@refake.design / demo1234</div>}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="fk-toast"><Icon name="check" size={15} /> {toast}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Thumbnails                                                          */
/* ------------------------------------------------------------------ */

function PreviewThumb({ presetId }: { presetId: string }) {
  const p = PRESETS.find((x) => x.id === presetId)!;
  const s = useMemo(() => {
    const sc = defaultScene(p.format, p.platform);
    sc.title = p.name;
    p.apply(sc);
    sc.display.dark = THEMES[sc.platform].dark || p.format === 'story' || p.format === 'screens';
    return sc;
  }, [p]);
  return <ThumbScreen scene={s} />;
}

function ThumbScreen({ scene, k = 0.28 }: { scene: Scene; k?: number }) {
  const size = deviceSize(scene.device.model);
  const h = Math.round(size.h * 375 / size.w);
  return (
    <div style={{ width: 375 * k, height: h * k, position: 'relative', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 375, height: h, transform: `scale(${k})`, transformOrigin: 'top left', overflow: 'hidden', borderRadius: 18 * k, boxShadow: '0 0 0 1px var(--line)' }}>
        <ScreenContent s={scene} />
      </div>
    </div>
  );
}
