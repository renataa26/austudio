import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  FORMATS, FORMATS_BY_PLATFORM, MODELS, PLATFORMS, PRESETS, THEMES, defaultScene, deviceSize, formatName, uid,
} from './data';
import type { FormatId, PlatformId, Scene } from './data';
import { Device, ScreenContent } from './Screens';
import {
  ActivityContent, CallContent, ChannelContent, ChatContent, CommentsContent, DisplayPanel, EmailContent, FeedContent, InboxContent, LiveContent,
  NoticeContent, PostContent, ProfileContent, ScreensContent, SettingsPanel, StatusPanel, StoryContent, formatLabel,
  SpotifyPlaylistContent, SpotifyBlendContent, BeRealContent, SaldoContent, NewsContent,
} from './Panels';
import { Icon } from './icons';
import { BrandLogo } from './BrandLogo';
import Landing from './Landing';
import { EditCtx, GoCtx } from './Inline';
import { PreviewThumb, ThumbScreen } from './Thumbs';
import ToolsHome, { MoonLogo, isNativeApp, useIsPhone, watermarkDataUrl } from './Mobile';
import './fake.css';

const LS_SCENE =   'refake-scene-v1';
const LS_PROJECTS =  'refake-projects-v1';
const LS_THEME =  'refake-theme';
const LS_EXPORTS =  'refake-exports-v1';
const LS_CHARACTERS = 'refake-characters-v1';
const LS_TPL_PEOPLE = 'refake-tpl-people-v1';
const LS_LOCAL_AUTH = 'refake-local-auth-v1';
const LS_LOCAL_SESSION = 'refake-local-session-v1';

/* Auth lokal untuk APK (file:// — tidak ada server /auth):
   akun + sesi disimpan di localStorage perangkat. */
interface LocalAccount { name: string; email: string; pass: string }
const readLocalAccounts = (): Record<string, LocalAccount> => read<Record<string, LocalAccount>>(LS_LOCAL_AUTH, {});
const writeLocalAccounts = (m: Record<string, LocalAccount>) => write(LS_LOCAL_AUTH, m);
const hashPass = (email: string, pass: string) => {
  let h = 0x811c9dc5;
  const str = `${email}::${pass}::moondelu`;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
};
const nativeMode = () => typeof window !== 'undefined' && !!(window as unknown as { AUStudioNative?: unknown }).AUStudioNative;
const AUTH_API = '/auth';
const csrfToken = () => document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';

type Tab = 'editor' | 'projects' | 'characters' | 'gallery' | 'exports';

interface ProjectRec { id: string; name: string; updated: number; scene: Scene }
interface CharacterRec { id: string; name: string; handle: string; bio: string; avatar?: string; verified: boolean }
interface ExportRec { id: string; name: string; at: number; image: string; w: number; h: number }

/** Isi field yang hilang dari versi scene lama (mis. grid/highlights profil). */
function normalizeScene(partial: Partial<Scene>): Scene {
  /* localStorage lama bisa menyimpan platform/template yang sudah dihapus — jatuhkan ke default */
  const plat = partial.platform && THEMES[partial.platform] ? partial.platform : 'whatsapp';
  const allowed = FORMATS_BY_PLATFORM[plat] || ['chat'];
  const fm = partial.format && allowed.includes(partial.format) ? partial.format : allowed[0];
  const base = defaultScene(fm, plat);
  const s: Scene = { ...base, ...partial, platform: plat, format: fm } as Scene;
  s.display = { ...base.display, ...(partial.display || {}) };
  s.display.perPlatform = { ...(s.display.perPlatform || {}) };
  s.status = { ...base.status, ...(partial.status || {}) };
  s.device = { ...base.device, ...(partial.device || {}) };
  s.profile = { ...base.profile, ...(partial.profile || {}) } as Scene['profile'];
  if (!Array.isArray(s.profile.grid) || s.profile.grid.length === 0) s.profile.grid = base.profile.grid;
  if (!Array.isArray(s.profile.highlights)) s.profile.highlights = base.profile.highlights;
  s.post = { ...base.post, ...(partial.post || {}) };
  s.email = { ...base.email, ...(partial.email || {}) };
  s.notice = { ...base.notice, ...(partial.notice || {}) };
  s.channel = { ...base.channel, ...(partial.channel || {}), posts: partial.channel?.posts ?? base.channel.posts };
  s.spotify = { ...base.spotify, ...(partial.spotify || {}), songs: partial.spotify?.songs ?? base.spotify.songs };
  s.widget = { ...base.widget, ...(partial.widget || {}) };
  s.bereal = { ...base.bereal, ...(partial.bereal || {}) };
  s.saldo = { ...base.saldo, ...(partial.saldo || {}) };
  s.news = { ...base.news, ...(partial.news || {}) };
  s.story = { ...base.story, ...(partial.story || {}) };
  s.story.perPlatform = { ...(s.story.perPlatform || {}) };
  s.live = { ...base.live, ...(partial.live || {}) };
  s.live.comments = Array.isArray(s.live.comments) && s.live.comments.length ? s.live.comments : base.live.comments;
  s.screens = { ...base.screens, ...(partial.screens || {}) };
  s.screens.notifs = Array.isArray(s.screens.notifs) ? s.screens.notifs : base.screens.notifs;
  s.screens.widgets = Array.isArray(s.screens.widgets) ? s.screens.widgets : base.screens.widgets;
  s.contact = { ...base.contact, ...(partial.contact || {}) };
  s.me = { ...base.me, ...(partial.me || {}) };
  if (!Array.isArray(s.messages)) s.messages = base.messages;
  if (!Array.isArray(s.comments)) s.comments = base.comments;
  if (!Array.isArray(s.inbox)) s.inbox = base.inbox;
  if (!Array.isArray(s.notifications)) s.notifications = base.notifications;
  if (!Array.isArray(s.feed)) s.feed = base.feed;
  return s;
}

/** Update the old demo contact in drafts saved before the sample name changed. */
function migrateLegacyContact(scene: Partial<Scene>): Partial<Scene> {
  const contact = scene.contact;
  if (!contact || (contact.name !== 'Maya Rivera' && contact.handle !== '@maya.rivera')) return scene;
  return {
    ...scene,
    contact: {
      ...contact,
      ...(contact.name === 'Maya Rivera' ? { name: 'Alena Amora' } : {}),
      ...(contact.handle === '@maya.rivera' ? { handle: '@alena.amora' } : {}),
    },
  };
}

const read = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
};
const write = (key: string, val: unknown): boolean => {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; }
};


/* Karakter per template: menyimpan contact/me milik tiap kombinasi tools+template
   supaya memakai karakter di satu template tidak mengubah template lain. */
type PeopleRec = { contact: Scene['contact']; me: Scene['me'] };
const readPeople = (): Record<string, PeopleRec> => read<Record<string, PeopleRec>>(LS_TPL_PEOPLE, {});
const writePeople = (map: Record<string, PeopleRec>) => write(LS_TPL_PEOPLE, map);
const tplKey = (p: PlatformId, f: FormatId) => `${p}:${f}`;

/* Story per platform: foto/caption/story milik tiap platform disimpan terpisah,
   pindah platform tidak membawa foto story platform lain. */
function swapStory(d: Scene, next: PlatformId) {
  if (d.platform === next) return;
  const pp = (d.story.perPlatform ||= {});
  pp[d.platform] = { photo: d.story.photo, caption: d.story.caption, music: d.story.music, time: d.story.time, sub: d.story.sub, stories: d.story.stories };
  const saved = pp[next];
  if (saved) {
    Object.assign(d.story, { photo: saved.photo, caption: saved.caption, music: saved.music, time: saved.time, sub: saved.sub, stories: saved.stories });
  } else {
    const fresh = defaultScene(d.format, next).story;
    Object.assign(d.story, { photo: fresh.photo, caption: fresh.caption, music: fresh.music, time: fresh.time, sub: fresh.sub, stories: fresh.stories });
  }
}

/* ------------------------------------------------------------------ */

export default function FakeApp() {
  const isPhone = useIsPhone();
  const [mobSheet, setMobSheet] = useState<null | 'tools' | 'content' | 'display' | 'character' | 'more'>(null);
  /* ---------------- auth ---------------- */
  const [session, setSession] = useState<{ email: string; name: string } | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', pass: '' });
  const [authError, setAuthError] = useState('');

  /* ---------------- ui ---------------- */
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem(LS_THEME) === 'dark' ? 'dark' : 'light'));
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem(LS_THEME, theme); }, [theme]);

  const [view, setView] = useState<'landing' | 'studio'>('landing');
  const [pending, setPending] = useState<{ platform?: PlatformId; format?: FormatId } | null>(null);
  const [tab, setTab] = useState<Tab>('editor');
  const [section, setSection] = useState<'content' | 'character' | 'display' | 'settings'>('content');
  const [formatOpen, setFormatOpen] = useState(false);
  const [platformOpen, setPlatformOpen] = useState(false);
  const [zoom, setZoom] = useState(0.72);
  const autoZoom = true;   /* layar HP selalu fit & diam di tempat — tanpa zoom manual */
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const [flash, setFlash] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? '' : t)), 2400);
  }, []);

  /* ---------------- scene & projects ---------------- */
  const [scene, setScene] = useState<Scene>(() => normalizeScene(migrateLegacyContact(read<Partial<Scene>>(LS_SCENE, {}))));
  const [projects, setProjects] = useState<ProjectRec[]>(() => read<ProjectRec[]>(LS_PROJECTS, []).map((p) => ({
    ...p,
    scene: normalizeScene(migrateLegacyContact(p.scene)),
  })));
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
  useEffect(() => {
    /* APK Android (file://): tidak ada server — pakai akun lokal (daftar/masuk) di perangkat. */
    if (nativeMode()) {
      const saved = read<{ email: string; name: string } | null>(LS_LOCAL_SESSION, null);
      if (saved?.email) setSession(saved);
      else setAuthMode('login');
      setAuthReady(true);
      return;
    }
    fetch(AUTH_API, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      .then(async (res) => { const body = await res.json(); if (res.ok && body.user) setSession(body.user); })
      .catch(() => {})
      .finally(() => setAuthReady(true));
  }, []);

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
      if (d.format === 'profile') d.profile = { ...d.profile, name: c.name, handle: c.handle, bio: c.bio, avatar: c.avatar || d.profile.avatar };
      if (characterTarget === 'contact') d.contact = { ...d.contact, name: c.name, handle: c.handle, sub: c.bio, avatar: c.avatar || d.contact.avatar, verified: c.verified };
      else d.me = { ...d.me, name: c.name, handle: c.handle, avatar: c.avatar || d.me.avatar };
    });
    showToast(`${c.name} applied to ${characterTarget === 'contact' ? 'other person' : 'you'}`);
  };

  /* ---------------- url params ---------------- */
  useEffect(() => {
    if (!authReady) return;
    const q = new URLSearchParams(window.location.search);
    const pf = q.get('platform') as PlatformId | null;
    const fm = q.get('mode') as FormatId | null;
    const wantsStudio = q.get('app') === 'studio' || !!pf;
    applyQuery(pf, fm);
    if (wantsStudio) {
      if (session) setView('studio');
      else { setPending({ platform: pf || undefined, format: fm || undefined }); setAuthMode('login'); setAuthError(''); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady]);

  const applyQuery = (pf: PlatformId | null, fmRaw: FormatId | null) => {
    /* alias mode thefake (snake_case) → FormatId internal */
    const ALIAS: Record<string, FormatId> = {
      lock_screen: 'screens', incoming_call: 'calls', ai_chat: 'aiChat', reply_chain: 'replyChain', video_call: 'videoCall',
    } as Record<string, FormatId>;
    const fm = fmRaw && (ALIAS as Record<string, FormatId>)[fmRaw as string] ? (ALIAS as Record<string, FormatId>)[fmRaw as string] : fmRaw;
    if (!pf || !THEMES[pf]) {
      if (!fm) return;
    }
    setScene((prev) => {
      const d = structuredClone(prev);
      let plat: PlatformId = pf && THEMES[pf] ? pf : d.platform;
      if (!pf && fm) {
        const owner = (Object.keys(FORMATS_BY_PLATFORM) as PlatformId[]).find((k) => FORMATS_BY_PLATFORM[k].includes(fm));
        if (owner) plat = owner;
      }
      swapStory(d, plat);
      d.platform = plat;
      const t = THEMES[plat];
      const allowed = FORMATS_BY_PLATFORM[plat] || [];
      if (fm && allowed.includes(fm)) d.format = fm;
      else if (!allowed.includes(d.format)) d.format = allowed[0] || 'chat';
      d.display.dark = t.dark || d.format === 'story' || d.format === 'screens';
      const raw = fmRaw as string | null;
      if (raw === 'lock_screen') d.screens.kind = 'lock';
      if (raw === 'home_screen') d.screens.kind = 'home';
      return d;
    });
  };

  /* ---------------- zoom fit ---------------- */
  const stageRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const computeFit = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const size = deviceSize(scene.device.model);
    const phone = window.matchMedia('(max-width: 820px)').matches;
    const pad = phone ? 10 : 48;
    const zw = (el.clientWidth - pad) / (size.w + 24);
    const zh = (el.clientHeight - pad) / (size.h + 24);
    /* selalu muat penuh di stage (tanpa scroll/zoom manual) */
    setZoom(Math.min(1.1, Math.min(zw, zh)));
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
      const map = readPeople();
      map[tplKey(d.platform, d.format)] = { contact: d.contact, me: d.me };
      const fresh = defaultScene(f, d.platform);
      const saved = map[tplKey(d.platform, f)];
      d.contact = saved ? saved.contact : fresh.contact;
      d.me = saved ? saved.me : fresh.me;
      writePeople(map);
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
      const map = readPeople();
      map[tplKey(d.platform, d.format)] = { contact: d.contact, me: d.me };
      // simpan tampilan platform lama supaya tidak menimpa pengaturan platform lain
      (d.display.perPlatform ||= {})[d.platform] = {
        wallpaper: d.display.wallpaper, outColor: d.display.outColor, inColor: d.display.inColor,
        showColors: d.display.showColors, fontSize: d.display.fontSize,
        bubbleRadius: d.display.bubbleRadius, wallpaperDim: d.display.wallpaperDim, dark: d.display.dark,
      };
      swapStory(d, p);
      d.platform = p;
      const allowed = FORMATS_BY_PLATFORM[p] || [];
      if (!allowed.includes(d.format)) d.format = allowed[0] || 'chat';
      const fresh = defaultScene(d.format, p);
      const savedPeople = map[tplKey(p, d.format)];
      d.contact = savedPeople ? savedPeople.contact : fresh.contact;
      d.me = savedPeople ? savedPeople.me : fresh.me;
      writePeople(map);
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
    setScene(normalizeScene(migrateLegacyContact(structuredClone(p.scene))));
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
    /* ambil layar saja (.dev-screen) — bingkai/bezel/tombol HP di luar layar tidak ikut ter-export */
    const node = deviceRef.current?.querySelector('.dev-screen') as HTMLElement | null;
    if (!node) return null;
    /* tutup dulu editor teks inline yang sedang aktif — input yang masih fokus
       bisa ter-clone dengan caret/garis bawah dan bikin teks bertumpuk di PNG */
    const ae = document.activeElement as HTMLElement | null;
    if (ae && typeof ae.blur === 'function') ae.blur();
    setExporting(true);
    try {
      await new Promise((r) => window.setTimeout(r, 60));
      const size = deviceSize(scene.device.model);
      const rawUrl = await toPng(node, {
        pixelRatio: 3, cacheBust: false, backgroundColor: undefined,
        width: 375, height: Math.round(size.h * (375 / size.w)),
        style: { transform: 'none', position: 'relative', left: '0', top: '0', borderRadius: '0', overflow: 'hidden' },
      });
      const dataUrl = await watermarkDataUrl(rawUrl);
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
        const bridge = (window as unknown as { AUStudioNative?: { savePng?: (dataUrl: string, name: string) => void } }).AUStudioNative;
        if (bridge?.savePng) {
          bridge.savePng(dataUrl, name);
        } else {
          const a = document.createElement('a');
          a.href = dataUrl; a.download = name; a.click();
        }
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
  const enterStudio = (p?: PlatformId, f?: FormatId) => {
    if (p || f) {
      setScene((prev) => {
        const d = structuredClone(prev);
        // format yang hanya ada di platform tertentu (mis. Lock screen → Lockscreen iOS)
        let pf = p || d.platform;
        if (!p && f && !(FORMATS_BY_PLATFORM[pf] || []).includes(f)) {
          const owner = (Object.keys(FORMATS_BY_PLATFORM) as PlatformId[]).find((k) => FORMATS_BY_PLATFORM[k].includes(f));
          if (owner) pf = owner;
        }
        const t = THEMES[pf];
        const allowed = FORMATS_BY_PLATFORM[pf] || [];
        if (p || pf !== d.platform) { swapStory(d, pf); d.platform = pf; }
        if (f && allowed.includes(f)) d.format = f;
        else if (!allowed.includes(d.format)) d.format = allowed[0] || 'chat';
        d.display.dark = t.dark || d.format === 'story' || d.format === 'screens';
        return d;
      });
    }
    setView('studio'); setTab('editor'); setSection('content');
  };
  const requireAuth = (mode: 'login' | 'register', p?: PlatformId, f?: FormatId) => {
    setPending(p || f ? { platform: p, format: f } : null);
    openAuth(mode);
  };
  const submitAuth = async () => {
    const email = authForm.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setAuthError('Masukkan alamat email yang valid.');
    if (authForm.pass.length < 8) return setAuthError('Kata sandi minimal 8 karakter.');
    if (authMode === 'register' && !authForm.name.trim()) return setAuthError('Masukkan nama kamu.');
    setAuthSubmitting(true); setAuthError('');
    if (nativeMode()) {
      /* akun lokal perangkat (tanpa server) */
      try {
        await new Promise((r) => window.setTimeout(r, 300));
        const accounts = readLocalAccounts();
        if (authMode === 'register') {
          if (accounts[email]) throw new Error('Akun dengan email ini sudah terdaftar. Silakan masuk.');
          const acc: LocalAccount = { name: authForm.name.trim(), email, pass: hashPass(email, authForm.pass) };
          accounts[email] = acc;
          writeLocalAccounts(accounts);
        } else {
          const acc = accounts[email];
          if (!acc) throw new Error('Akun tidak ditemukan. Daftar dulu ya.');
          if (acc.pass !== hashPass(email, authForm.pass)) throw new Error('Kata sandi salah.');
        }
        const user = { email, name: authMode === 'register' ? authForm.name.trim() : accounts[email].name };
        setSession(user); write(LS_LOCAL_SESSION, user);
        setAuthMode(null); setAuthForm({ name: '', email: '', pass: '' });
        if (pending) { enterStudio(pending.platform, pending.format); setPending(null); } else setView('studio');
        showToast(authMode === 'register' ? `Selamat datang, ${user.name}` : `Selamat datang kembali, ${user.name}`);
      } catch (error) { setAuthError(error instanceof Error ? error.message : 'Gagal memproses akun.'); }
      finally { setAuthSubmitting(false); }
      return;
    }
    try {
      const res = await fetch(AUTH_API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() }, body: JSON.stringify({ action: authMode, email, password: authForm.pass, name: authForm.name.trim() }) });
      const body = await res.json();
      if (!res.ok || !body.user) throw new Error(body.error || 'Tidak dapat memproses akun.');
      const user = body.user as { email: string; name: string };
      setSession(user); setAuthMode(null); setAuthForm({ name: '', email: '', pass: '' });
      if (pending) { enterStudio(pending.platform, pending.format); setPending(null); } else setView('studio');
      showToast(authMode === 'register' ? `Selamat datang, ${user.name}` : `Selamat datang kembali, ${user.name}`);
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Koneksi ke server gagal.'); }
    finally { setAuthSubmitting(false); }
  };
  const logout = async () => {
    if (nativeMode()) { setSession(null); write(LS_LOCAL_SESSION, null); setAuthMode('login'); setView('landing'); showToast('Keluar'); return; } try { await fetch(AUTH_API, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() }, body: JSON.stringify({ action: 'logout' }) }); } finally { setSession(null); setView('landing'); showToast('Signed out'); } };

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
      case 'live': return <LiveContent {...common} />;
      case 'profile': return <ProfileContent {...common} />;
      case 'screens': return <ScreensContent {...common} />;
      case 'calls': return <CallContent {...common} />;
      case 'email': return <EmailContent {...common} />;
      case 'block': case 'suspension': return <NoticeContent {...common} />;
      case 'channel': return <ChannelContent {...common} />;
      case 'playlist': return <SpotifyPlaylistContent {...common} />;
      case 'blend': return <SpotifyBlendContent {...common} />;
      case 'capture': case 'bca': case 'gopay': case 'bri': case 'dana': case 'mandiri': case 'bni': case 'ovo':
        return scene.platform === 'bereal' ? <BeRealContent {...common} /> : <SaldoContent {...common} />;
      case 'tv': case 'breaking': case 'koran': return <NewsContent {...common} />;
      default: return <ChatContent {...common} />;
    }
  }, [scene, update]);

  const platform = PLATFORMS.find((p) => p.id === scene.platform)!;
  const format = FORMATS.find((f) => f.id === scene.format)!;
  const size = deviceSize(scene.device.model);

  const authModal = authMode && (
    <div className="fk-modal-bg" onClick={() => setAuthMode(null)}>
      <div className="fk-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <h2>{authMode === 'login' ? 'Selamat datang kembali' : 'Buat akun moondelu'}</h2>
        <p className="sub">{authMode === 'login' ? 'Masuk untuk melanjutkan ke moondelu.' : 'Buat akun untuk mulai membuat cerita dan menyimpan proyek.'}</p>
        <form className="fk-col" style={{ gap: 12 }} onSubmit={(e) => { e.preventDefault(); void submitAuth(); }}>
          {authMode === 'register' && (
            <label><span className="fk-label">Nama</span><input className="fk-input" name="name" autoComplete="name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Nama kamu" autoFocus required /></label>
          )}
          <label><span className="fk-label">Email</span><input className="fk-input" type="email" name="email" autoComplete="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" required /></label>
          <label><span className="fk-label">Kata sandi</span><input className="fk-input" type="password" name="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={8} value={authForm.pass} onChange={(e) => setAuthForm({ ...authForm, pass: e.target.value })} placeholder="Minimal 8 karakter" required /></label>
          {authError && <div style={{ color: '#dc2626', fontSize: 12.5, fontWeight: 600 }}>{authError}</div>}
          <button className="fk-btn primary" type="submit" style={{ width: '100%', height: 40 }} disabled={authSubmitting || !authReady}>{!authReady ? 'Memuat…' : authSubmitting ? 'Memproses…' : authMode === 'login' ? 'Masuk' : 'Daftar'}</button>
          <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--text-2)' }}>
            {authMode === 'login' ? <>Belum punya akun? <button type="button" className="fk-btn sm ghost" onClick={() => openAuth('register')}>Daftar</button></> : <>Sudah punya akun? <button type="button" className="fk-btn sm ghost" onClick={() => openAuth('login')}>Masuk</button></>}
          </div>
        </form>
      </div>
    </div>
  );

  /* ================================================================ */
  if (view === 'landing') {
    if (isPhone) {
      return (
        <>
          <ToolsHome
            session={session}
            onOpenTool={(p, f) => { if (session) enterStudio(p, f); else requireAuth('register', p, f); }}
            onRequireAuth={(mode) => requireAuth(mode)}
            onLogout={logout}
          />
          {authModal}
          {toast && <div className="fk-toast"><Icon name="check" size={15} /> {toast}</div>}
        </>
      );
    }
    return (
      <>
      <Landing
        session={session}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onOpenStudio={(p, f) => {
          if (session) enterStudio(p, f);
          else requireAuth('register', p, f);
        }}
        onRequireAuth={(mode) => requireAuth(mode)}
      />
      {authModal}
      </>
    );
  }

  /* ================================================================ */
  /* HP: studio = layar HP penuh, panel lewat sheet pop-up            */
  /* ================================================================ */
  if (isPhone) {
    const native = isNativeApp();
    const sheetTitle = mobSheet === 'tools' ? 'Tools' : mobSheet === 'content' ? 'Edit layar' : mobSheet === 'display' ? 'Tampilan' : mobSheet === 'character' ? 'Karakter' : 'Project & lainnya';
    /* geser dari pinggir kiri = Template/Tools, dari kanan = Editor; geser lagi = tutup */
    const swipeStart = { x: 0, y: 0, on: false };
    const onPtrDown = (e: React.PointerEvent) => {
      if (!mobSheet) {
        const w = window.innerWidth;
        if (e.clientX > 30 && e.clientX < w - 30) return;   // hanya geser dari pinggir; layar HP tetap interaktif
      }
      swipeStart.x = e.clientX; swipeStart.y = e.clientY; swipeStart.on = true;
    };
    const onPtrUp = (e: React.PointerEvent) => {
      if (!swipeStart.on) return;
      swipeStart.on = false;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      if (Math.abs(dx) < 45 || Math.abs(dy) > Math.abs(dx) * 0.8) return;
      if (dx > 0) {
        if (mobSheet) setMobSheet(null);
        else setMobSheet('tools');
      } else {
        if (mobSheet) setMobSheet(null);
        else setMobSheet('content');
      }
    };
    return (
      <div className={`mob-studio ${native ? 'native' : ''}`} onPointerDown={onPtrDown} onPointerUp={onPtrUp}>
        <div className="mob-stage" ref={stageRef}>
          <div ref={deviceRef} style={{ position: 'relative' }}>
            <EditCtx.Provider value={update}>
              <GoCtx.Provider value={(f) => setFormat(f as FormatId)}>
                <Device s={scene} zoom={zoom} selectedMsg={selectedMsg} onSelectMsg={(id) => { setSelectedMsg(id); setMobSheet('content'); }} />
              </GoCtx.Provider>
            </EditCtx.Provider>
            {flash && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: .85, borderRadius: native ? 0 : 40, pointerEvents: 'none' }} />}
          </div>
        </div>

        {!native && (
        <header className="mob-top">
          <button className="mob-pill-btn" title="Kembali" onClick={() => setView('landing')}><Icon name="back" size={18} /></button>
          <div className="mob-top-mid">
            <BrandLogo id={scene.platform} size={20} />
            <b>{formatLabel(scene)}</b>
            <span>{platform.name}</span>
          </div>
          <button className="mob-pill-btn" title="Ganti tema" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={17} />
          </button>
        </header>
        )}

        {native && (
          <div className="mob-edge-hint" aria-hidden>
            <span className="left" onClick={() => setMobSheet(mobSheet === 'tools' ? null : 'tools')}><Icon name="grid" size={16} /></span>
            <span className="right" onClick={() => setMobSheet(mobSheet === 'content' ? null : 'content')}><Icon name="edit" size={16} /></span>
          </div>
        )}

        {native && (
          <button className="mob-shoot-fab" disabled={exporting} onClick={snapshot} title="Ambil PNG">
            <Icon name="camera" size={22} />
          </button>
        )}

        <nav className="mob-dock">
          <button className="mob-dock-btn" onClick={() => setMobSheet(mobSheet === 'tools' ? null : 'tools')}><Icon name="grid" size={18} /><span>Tools</span></button>
          <button className="mob-dock-btn" onClick={() => setMobSheet(mobSheet === 'content' ? null : 'content')}><Icon name="edit" size={18} /><span>Edit</span></button>
          <button className="mob-shoot" title="Ambil PNG" disabled={exporting} onClick={snapshot}><Icon name="camera" size={22} /></button>
          <button className="mob-dock-btn" onClick={() => setMobSheet(mobSheet === 'display' ? null : 'display')}><Icon name="image" size={18} /><span>Tampilan</span></button>
          <button className="mob-dock-btn" onClick={() => setMobSheet(mobSheet === 'more' ? null : 'more')}><Icon name="more" size={18} /><span>Lainnya</span></button>
        </nav>

        {/* Pager template: tanda < > untuk ganti template (format) platform aktif */}
        {(() => {
          const list = formatsFor(scene.platform);
          const idx = Math.max(0, list.findIndex((f) => f.id === scene.format));
          const step = (dir: number) => {
            if (list.length < 2) return;
            const next = list[(idx + dir + list.length) % list.length];
            setFormat(next.id);
          };
          return (
            <div className={`mob-pager ${native ? 'float' : ''}`}>
              <button className="mob-pager-arrow" title="Template sebelumnya" onClick={() => step(-1)} disabled={list.length < 2}><Icon name="back" size={18} /></button>
              <div className="mob-pager-mid">
                <b>{formatName(scene.platform, scene.format)}</b>
                <span>{idx + 1}/{list.length} · {platform.name}</span>
              </div>
              <button className="mob-pager-arrow" title="Template berikutnya" onClick={() => step(1)} disabled={list.length < 2}><Icon name="forward" size={18} /></button>
            </div>
          );
        })()}

        {mobSheet && (
          <div className={`mob-sheet-bg ${native ? 'as-drawer' : ''}`} onClick={() => setMobSheet(null)}>
            <div className="mob-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="mob-sheet-head">
                <b>{sheetTitle}</b>
                <button className="mob-sheet-x" onClick={() => setMobSheet(null)}><Icon name="close" size={17} /></button>
              </div>
              <div className="mob-sheet-body">
                {(mobSheet === 'content' || mobSheet === 'display' || mobSheet === 'character') && (
                  <div className="mob-tabs" role="tablist" aria-label="Bagian editor">
                    {([['content', 'Konten'], ['display', 'Tampilan'], ['character', 'Karakter']] as const).map(([id, label]) => (
                      <button key={id} role="tab" aria-selected={mobSheet === id} className={mobSheet === id ? 'on' : ''} onClick={() => setMobSheet(id)}>{label}</button>
                    ))}
                  </div>
                )}
                {mobSheet === 'tools' && (
                  <div className="mob-tools mob-tools-sheet">
                    {PLATFORMS.map((p) => (
                      <button key={p.id} className={`mob-tool ${p.id === scene.platform ? 'on' : ''}`} onClick={() => { setPlatform(p.id); setMobSheet(null); }}>
                        <BrandLogo id={p.id} size={48} radius={14} />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {mobSheet === 'content' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {contentPanel}
                    <StatusPanel s={scene} update={update} />
                  </div>
                )}
                {mobSheet === 'display' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <DisplayPanel s={scene} update={update} />
                    <SettingsPanel s={scene} update={update} onReset={() => newScene()} />
                  </div>
                )}
                {mobSheet === 'character' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="fk-card">
                      <div className="fk-card-title"><h3><Icon name="user" size={15} /> Character library</h3></div>
                      <p className="fk-hint" style={{ margin: '0 0 10px' }}>Simpan karakter sekali, pakai di semua tools & template.</p>
                      {characters.length ? (
                        <>
                          <label className="fk-label">Character</label>
                          <select className="fk-input" value={selectedCharacter} onChange={(e) => setSelectedCharacter(e.target.value)}>
                            <option value="">Pilih karakter</option>
                            {characters.map((c) => <option key={c.id} value={c.id}>{c.name}{c.handle ? ` · ${c.handle}` : ''}</option>)}
                          </select>
                          <label className="fk-label" style={{ marginTop: 9 }}>Apply as</label>
                          <select className="fk-input" value={characterTarget} onChange={(e) => setCharacterTarget(e.target.value as 'contact' | 'me')}>
                            <option value="contact">Orang lain / profil yang tampil</option><option value="me">Kamu / akun saat ini</option>
                          </select>
                          <button className="fk-btn primary" style={{ width: '100%', marginTop: 10 }} onClick={() => applyCharacter()} disabled={!selectedCharacter}>Terapkan karakter</button>
                        </>
                      ) : <p className="fk-hint">Belum ada karakter tersimpan. Buat di bawah ini.</p>}
                    </div>
                    <div className="fk-card">
                      <div className="fk-card-title"><h3><Icon name="edit" size={15} /> {editingCharacter ? 'Edit karakter' : 'Karakter baru'}</h3></div>
                      <label className="fk-label">Nama</label>
                      <input className="fk-input" value={characterDraft.name} onChange={(e) => setCharacterDraft({ ...characterDraft, name: e.target.value })} placeholder="Nama karakter" />
                      <label className="fk-label" style={{ marginTop: 10 }}>Handle</label>
                      <input className="fk-input" value={characterDraft.handle} onChange={(e) => setCharacterDraft({ ...characterDraft, handle: e.target.value })} placeholder="@username" />
                      <label className="fk-label" style={{ marginTop: 10 }}>Bio / status</label>
                      <textarea className="fk-input" rows={2} value={characterDraft.bio} onChange={(e) => setCharacterDraft({ ...characterDraft, bio: e.target.value })} placeholder="Bio singkat" />
                      <label className="fk-label" style={{ marginTop: 10 }}>Foto avatar</label>
                      <div className="fk-row" style={{ gap: 10 }}>
                        {characterDraft.avatar && <img src={characterDraft.avatar} alt="Avatar" style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: '50%' }} />}
                        <label className="fk-btn sm" style={{ cursor: 'pointer' }}><Icon name="image" size={14} /> Pilih foto
                          <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setCharacterDraft((d) => ({ ...d, avatar: String(r.result) })); r.readAsDataURL(f); }} />
                        </label>
                        {characterDraft.avatar && <button className="fk-btn sm ghost" onClick={() => setCharacterDraft({ ...characterDraft, avatar: undefined })}>Hapus</button>}
                      </div>
                      <label className="fk-row" style={{ gap: 8, margin: '12px 0' }}><input type="checkbox" checked={characterDraft.verified} onChange={(e) => setCharacterDraft({ ...characterDraft, verified: e.target.checked })} /> Badge verified</label>
                      <div className="fk-row">
                        <button className="fk-btn primary" onClick={saveCharacter}><Icon name="save" size={14} /> {editingCharacter ? 'Simpan perubahan' : 'Simpan karakter'}</button>
                        {editingCharacter && <button className="fk-btn sm ghost" onClick={() => { setEditingCharacter(null); setCharacterDraft({ name: '', handle: '', bio: '', verified: false }); }}>Batal</button>}
                      </div>
                    </div>
                    {characters.map((c) => (
                      <div className="fk-card" key={c.id} style={{ padding: 14 }}>
                        <div className="fk-row" style={{ alignItems: 'center', gap: 10 }}>
                          {c.avatar ? <img src={c.avatar} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: '50%' }} /> : <div className="fk-ava" style={{ width: 40, height: 40 }}>{c.name.slice(0, 1).toUpperCase()}</div>}
                          <div style={{ flex: 1, minWidth: 0 }}><strong>{c.name}{c.verified ? ' ✓' : ''}</strong><div className="fk-hint">{c.handle || 'Tanpa handle'}</div></div>
                          <button className="fk-btn sm" onClick={() => editCharacter(c)}><Icon name="edit" size={13} /></button>
                          <button className="fk-btn sm ghost danger" onClick={() => { setCharacters((l) => l.filter((x) => x.id !== c.id)); if (selectedCharacter === c.id) setSelectedCharacter(''); }}><Icon name="trash" size={13} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {mobSheet === 'more' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="fk-card">
                      <div className="fk-card-title"><h3><Icon name="folder" size={15} /> Preset</h3></div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {PRESETS.slice(0, 8).map((p) => <button key={p.id} className="fk-chip" onClick={() => { applyPreset(p.id); setMobSheet(null); }}>{p.name}</button>)}
                      </div>
                    </div>
                    <div className="fk-card">
                      <div className="fk-card-title"><h3><Icon name="save" size={15} /> Project</h3></div>
                      <div className="fk-row">
                        <button className="fk-btn" onClick={saveProject}><Icon name="save" size={14} /> Simpan project</button>
                        <button className="fk-btn" onClick={() => newScene()}><Icon name="plus" size={14} /> Scene baru</button>
                      </div>
                      {projects.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                          {projects.map((p) => (
                            <div key={p.id} className="mob-row-line">
                              <button className="mob-list-row" style={{ flex: 1 }} onClick={() => { openProject(p.id); setMobSheet(null); }}>
                                <Icon name="folder" size={16} /><span><b>{p.name}</b><small>{THEMES[p.scene.platform].name} · {p.scene.format}</small></span>
                              </button>
                              <button className="mob-sheet-x" onClick={() => deleteProject(p.id)}><Icon name="trash" size={15} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="fk-card">
                      <div className="fk-card-title"><h3><Icon name="download" size={15} /> Export ({exportsList.length})</h3></div>
                      {exportsList.length === 0 ? <p className="fk-hint">Belum ada export. Tekan tombol kamera untuk ambil PNG.</p> : (
                        <div className="mob-exports">
                          {exportsList.map((e) => (
                            <div key={e.id} className="mob-export">
                              {e.image && <img src={e.image} alt={e.name} />}
                              <span>{e.name}</span>
                              <a className="fk-btn sm" href={e.image} download={e.name}><Icon name="download" size={13} /></a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button className="fk-btn ghost" onClick={() => { setMobSheet(null); logout(); }}><Icon name="user" size={14} /> {session ? `Keluar (${session.name})` : 'Masuk'}</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {authModal}
        {toast && <div className="fk-toast"><Icon name="check" size={15} /> {toast}</div>}
      </div>
    );
  }

  /* ================================================================ */
  return (
    <div className="fk-app" onClick={() => { if (formatOpen) setFormatOpen(false); if (platformOpen) setPlatformOpen(false); }}>
      {/* top bar */}
      <header className="fk-top">
        <div className="fk-brand">
          <MoonLogo size={28} />
          <span style={{ cursor: 'pointer' }} onClick={() => setView('landing')}>moondelu</span>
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
                    <span className="grow"><span className="k">Template</span><span className="v">{formatName(scene.platform, scene.format)}</span></span>
                    <Icon name="down" size={15} style={{ color: 'var(--text-3)' }} />
                  </button>
                  {formatOpen && (
                    <div className="fk-menu" onClick={(e) => e.stopPropagation()}>
                      <div className="fk-menu-head">Choose template · {platform.name}</div>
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
                    <span className="grow"><span className="k">Tools</span><span className="v">{platform.name}</span></span>
                    <Icon name="down" size={15} style={{ color: 'var(--text-3)' }} />
                  </button>
                  {platformOpen && (
                    <div className="fk-menu right" onClick={(e) => e.stopPropagation()}>
                      <div className="fk-menu-head">Choose tools</div>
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
                  {([['content', 'Content'], ['character', 'Character'], ['display', 'Display'], ['settings', 'Scene']] as const).map(([id, label]) => (
                    <button key={id} className={section === id ? 'on' : ''} style={{ fontSize: 11.5 }} onClick={() => setSection(id)}>{label}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="fk-side-scroll">
              {section === 'content' && <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {contentPanel}
                {/* status bar menyatu di panel konten (tidak ada tab terpisah) */}
                <StatusPanel s={scene} update={update} />
              </div>}
              {section === 'character' && <>
                <div className="fk-card" >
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
                <EditCtx.Provider value={update}>
                  <GoCtx.Provider value={(f) => setFormat(f as FormatId)}>
                    <Device s={scene} zoom={zoom} selectedMsg={selectedMsg} onSelectMsg={(id) => { setSelectedMsg(id); setSection('content'); }} />
                  </GoCtx.Provider>
                </EditCtx.Provider>
                {flash && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: .85, borderRadius: 40, pointerEvents: 'none' }} />}
              </div>
            </div>

            <div className="fk-stage-bottom">
              <div className="fk-row" style={{ gap: 4 }}>
                <span className="fk-zoom-chip" style={{ display: 'grid', placeItems: 'center' }}>{Math.round(zoom * 100)}%</span>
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
      {authModal}

      {toast && <div className="fk-toast"><Icon name="check" size={15} /> {toast}</div>}
    </div>
  );
}
