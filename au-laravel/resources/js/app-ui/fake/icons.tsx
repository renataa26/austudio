import type { CSSProperties, ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Ikon SVG (stroke, currentColor) — tanpa emoji                       */
/* ------------------------------------------------------------------ */

const PATHS: Record<string, ReactNode> = {
  back: <path d="M15 5l-7 7 7 7" />,
  forward: <path d="M9 5l7 7-7 7" />,
  down: <path d="M5 9l7 7 7-7" />,
  up: <path d="M5 15l7-7 7 7" />,
  phone: <path d="M6 3h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z" />,
  video: <><rect x="3" y="6" width="12" height="12" rx="3" /><path d="M15 11l6-3v8l-6-3z" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></>,
  more: <><circle cx="6" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18" cy="12" r="1.2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></>,
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" /><circle cx="12" cy="13" r="3.4" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M4 18l5-5 4 4 3-3 4 4" /></>,
  send: <path d="M4 12l16-8-6 16-3-6-7-2z" />,
  heart: <path d="M12 20s-8-5-8-10.2A4.6 4.6 0 0112 6.6a4.6 4.6 0 018 3.2C20 15 12 20 12 20z" />,
  comment: <path d="M20 12a8 8 0 01-8 8H5l-1 2v-4.5A8 8 0 1120 12z" />,
  bookmark: <path d="M6 4h12v17l-6-4-6 4z" />,
  share: <><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5" /></>,
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none" />,
  check: <path d="M5 12l4 4 10-10" />,
  checks: <path d="M2 12l4 4 8-9M9 16l2-2 8-9" />,
  bell: <><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></>,
  users: <><circle cx="9" cy="8" r="3.4" /><path d="M2.5 20a6.5 6.5 0 0113 0" /><path d="M16 5a3.4 3.4 0 010 6M18 14a6 6 0 013.5 6" /></>,
  home: <path d="M4 11l8-7 8 7v8a1 1 0 01-1 1H5a1 1 0 01-1-1z" />,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
  music: <><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></>,
  smile: <><circle cx="12" cy="12" r="9" /><path d="M8.5 14a4 4 0 007 0" /><circle cx="9" cy="10" r="0.8" fill="currentColor" /></>,
  sticker: <><path d="M4 4h16v10l-6 6H4z" /><path d="M20 14h-6v6" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  repost: <><path d="M5 9V6h11l3 3M19 15v3H8l-3-3" /><path d="M16 3l3 3-3 3M8 21l-3-3 3-3" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  edit: <path d="M4 20h4l11-11-4-4L4 16z" />,
  trash: <><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" /></>,
  download: <><path d="M12 4v12M8 12l4 4 4-4" /><path d="M5 20h14" /></>,
  upload: <><path d="M12 16V4M8 8l4-4 4 4" /><path d="M5 20h14" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />,
  folder: <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  save: <><path d="M5 4h11l3 3v13H5z" /><path d="M8 4v6h8V4M8 20v-6h8v6" /></>,
  duplicate: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V4h12" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" /></>,
  arrowRight: <path d="M4 12h16M14 6l6 6-6 6" />,
  arrowLeft: <path d="M20 12H4M10 6l-6 6 6 6" />,
  rotate: <><path d="M20 12a8 8 0 11-3-6.2" /><path d="M20 4v5h-5" /></>,
  crop: <path d="M6 3v15a1 1 0 001 1h14M3 6h14a1 1 0 011 1v14" />,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5l2.6-1.5M17.2 9l2.6-1.5" /></>,
  pin: <><path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" /></>,
  chevronRight: <path d="M9 5l7 7-7 7" />,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1.5" /><path d="M5 9v9a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4" /></>,
  mute: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 9l4 6M21 9l-4 6" /></>,
  compose: <><path d="M4 20h4l11-11-4-4L4 16z" /><path d="M14 5l4 4" /></>,
  cameraFlip: <><rect x="3" y="6" width="18" height="13" rx="3" /><circle cx="12" cy="12.5" r="3.4" /><path d="M8 6l1.5-2h5L16 6" /></>,
  phoneOff: <><path d="M6 3h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z" /><path d="M3 3l18 18" /></>,
  /* Ikon Inbox TikTok: gelembung bicara bersudut (squared-off speech bubble), sesuai tab bar asli */
  tiktokInbox: <><path d="M4.2 3.6h15.6c.7 0 1.2.5 1.2 1.2v11.4c0 .7-.5 1.2-1.2 1.2H13l-4.4 3.2c-.5.4-1.2 0-1.2-.6v-2.6H4.2c-.7 0-1.2-.5-1.2-1.2V4.8c0-.7.5-1.2 1.2-1.2z" /></>,
  /* Ikon sinyal live (seperti ikon LIVE TikTok) */
  liveSignal: <><path d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7" /><path d="M5.5 5.5a9.2 9.2 0 000 13M18.5 5.5a9.2 9.2 0 010 13" /></>,
  live: <><path d="M4 11l6-6a1.5 1.5 0 012.6 1V8a9 9 0 000 8v2a1.5 1.5 0 01-2.6 1l-6-6a1.4 1.4 0 010-2z" /><path d="M17 9a4 4 0 010 6" /></>,
  videoCam: <><rect x="2.5" y="6.5" width="13" height="11" rx="2.5" /><path d="M15.5 10.5l5-2.6v8.2l-5-2.6z" /></>,
  gallery: <><rect x="3.5" y="5" width="17" height="14" rx="2.6" /><circle cx="9" cy="10" r="1.6" /><path d="M4.5 17.5l4.6-4.6 3.4 3.4 3-3 4 4" /></>,
  micThin: <><rect x="9.2" y="3" width="5.6" height="10.5" rx="2.8" /><path d="M6 11a6 6 0 0012 0M12 17v3.4" /></>,
  heartFill: <path d="M12 20s-8-5-8-10.2A4.6 4.6 0 0112 6.6a4.6 4.6 0 018 3.2C20 15 12 20 12 20z" fill="currentColor" stroke="none" />,
  gift: <><rect x="3.5" y="8.5" width="17" height="4" rx="1.2" /><path d="M5 12.5V20a1 1 0 001 1h12a1 1 0 001-1v-7.5M12 8.5V21" /><path d="M12 8.5S10.8 4 8 4a2.2 2.2 0 000 4.5zM12 8.5S13.2 4 16 4a2.2 2.2 0 010 4.5z" /></>,
  share2: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13.5V19a1 1 0 01-1 1H6a1 1 0 01-1-1v-11a1 1 0 011-1h5.5" /></>,
  xmark: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  grok: <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5c3.2 3 4.6 6 4.6 8.5s-1.4 5.5-4.6 8.5" /><path d="M4.5 9.5h15M4.5 14.5h15" /></>,
  reels: <><rect x="3" y="4" width="18" height="16" rx="3.5" /><path d="M3.5 9h17M8.5 4.2l2.6 4.8M15.5 4.2l2.6 4.8" /><path d="M10.5 12.4l4.5 2.6-4.5 2.6z" fill="currentColor" stroke="none" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4.5h11l-2 4.2 2 4.3H5" /></>,
  flashlight: <><path d="M9 3h6v3l-1.5 3v10a1.5 1.5 0 01-1.5 1.5h-0A1.5 1.5 0 0110.5 19V9L9 6z" /><path d="M12 12v2" /></>,
};

export function Icon({ name, size = 20, strokeWidth = 1.7, className, style, onClick, title }: {
  name: keyof typeof PATHS | string; size?: number; strokeWidth?: number; className?: string; style?: CSSProperties; onClick?: () => void; title?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" className={className} style={style} onClick={onClick} aria-hidden>
      {title ? <title>{title}</title> : null}
      {PATHS[name] ?? PATHS.close}
    </svg>
  );
}

/** Ikon status bar iOS (sinyal, wifi, baterai) */
export function SignalBars({ color = '#111', level = 4 }: { color?: string; level?: number }) {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 4.6} y={12 - (i + 1) * 2.6} width="3.2" height={(i + 1) * 2.6} rx="1"
          fill={i < level ? color : color} opacity={i < level ? 1 : 0.28} />
      ))}
    </svg>
  );
}

export function WifiGlyph({ color = '#111' }: { color?: string }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <path d="M1.5 4.5a9 9 0 0113 0M4 7.2a5.5 5.5 0 018 0" />
      <circle cx="8" cy="10" r="1.1" fill={color} stroke="none" />
    </svg>
  );
}

export function BatteryGlyph({ pct = 80, color = '#111' }: { pct?: number; color?: string }) {
  const w = Math.max(1, Math.round((pct / 100) * 20));
  const fill = pct <= 20 ? '#ff3b30' : color;
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
      <rect x="0.7" y="0.7" width="22" height="11.6" rx="3.4" fill="none" stroke={color} strokeWidth="1.1" opacity="0.45" />
      <rect x="2.3" y="2.3" width={w * 0.9} height="8.4" rx="2.2" fill={fill} />
      <path d="M24.3 4.2v4.6c1-.4 1.6-1.2 1.6-2.3s-.6-1.9-1.6-2.3z" fill={color} opacity="0.5" />
    </svg>
  );
}
