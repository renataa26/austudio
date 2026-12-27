import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Ikon app iOS asli (SVG) untuk Home Screen                           */
/* Digambar detail: roda gigi Settings, lensa Camera, pinwheel Photos, */
/* jam Clock, kalender Calendar, dompet Wallet, Safari kompas, dsb.    */
/* ------------------------------------------------------------------ */

/** 16 app default (4 baris × 4 kolom) — urutan seperti iPhone baru. */
export const IOS_DEFAULT_APPS = [
  'FaceTime', 'Calendar', 'Photos', 'Camera',
  'Mail', 'Notes', 'Reminders', 'Clock',
  'Weather', 'Maps', 'Settings', 'App Store',
  'Health', 'Wallet', 'Files', 'Calculator',
];

export const IOS_DOCK_APPS = ['Phone', 'Safari', 'Messages', 'Music'];

type Spec = { bg: string; glyph?: ReactNode; text?: { top: string; big: string } };

const W = '#fff';

/** roda gigi Settings: 12 gigi + cincin berlubang (evenodd) */
const gear = (
  <g fill="#3c3c44">
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x="11.05" y="2.1" width="1.9" height="4.7" rx=".6" transform={`rotate(${i * 30} 12 12)`} />
    ))}
    <path fillRule="evenodd" d="M12 5.1a6.9 6.9 0 100 13.8 6.9 6.9 0 000-13.8zm0 3.6a3.3 3.3 0 110 6.6 3.3 3.3 0 010-6.6z" />
  </g>
);

/** lensa kamera: cincin + pantulan + titik kecil */
const lens = (
  <g>
    <circle cx="12" cy="12.5" r="4.7" fill="#16161a" />
    <circle cx="12" cy="12.5" r="3.55" fill="none" stroke="#6e6e78" strokeWidth=".65" />
    <circle cx="12" cy="12.5" r="2.2" fill="#08080a" />
    <circle cx="10.8" cy="11.2" r=".92" fill="rgba(255,255,255,.62)" />
    <circle cx="13.5" cy="14.2" r=".45" fill="rgba(255,255,255,.28)" />
  </g>
);

const SPECS: Record<string, Spec> = {
  /* --- FaceTime: kamera video putih di hijau --- */
  FaceTime: {
    bg: 'linear-gradient(180deg,#4ed164,#1fae3a)',
    glyph: (
      <>
        <rect x="2" y="6.1" width="13.5" height="11.8" rx="3.3" fill="none" stroke={W} strokeWidth="1.9" />
        <path d="M15.5 11.1l5.8-3.7v9.2l-5.8-3.7z" fill={W} stroke={W} strokeWidth="1.3" strokeLinejoin="round" />
      </>
    ),
  },

  /* --- Calendar: putih, TUE merah, tanggal hitam --- */
  Calendar: {
    bg: '#ffffff',
    text: { top: 'TUE', big: '24' },
  },

  /* --- Photos: pinwheel 8 kelopak warna-warni --- */
  Photos: {
    bg: '#ffffff',
    glyph: (
      <g>
        {['#ffd60a', '#ff9f0a', '#ff453a', '#ff375f', '#bf5af2', '#0a84ff', '#5ac8fa', '#30d158'].map((col, i) => (
          <ellipse key={i} cx="12" cy="8.2" rx="2.65" ry="4" fill={col} opacity=".96" transform={`rotate(${i * 45} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="1.95" fill="#fff" />
      </g>
    ),
  },

  /* --- Camera: bodi kamera gelap + lensa besar --- */
  Camera: {
    bg: 'linear-gradient(180deg,#a8a8b0,#4a4a52)',
    glyph: (
      <>
        <rect x="2.1" y="6.2" width="19.8" height="11.8" rx="3" fill="#2c2c31" stroke="#111114" strokeWidth=".8" />
        <rect x="9" y="4.5" width="6" height="2.4" rx=".9" fill="#2c2c31" stroke="#111114" strokeWidth=".7" />
        {lens}
        <circle cx="18.6" cy="9.3" r=".82" fill="#ffe9a8" />
      </>
    ),
  },

  /* --- Mail: amplop putih di biru --- */
  Mail: {
    bg: 'linear-gradient(180deg,#3aa0ff,#0a72ea)',
    glyph: (
      <>
        <rect x="2" y="5.8" width="20" height="12.6" rx="2.5" fill={W} />
        <path d="M2.9 7.4l9.1 6.4 9.1-6.4" fill="none" stroke="#0a72ea" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },

  /* --- Notes: kertas dengan header kuning --- */
  Notes: {
    bg: '#ffffff',
    glyph: (
      <>
        <rect x="3" y="3.2" width="18" height="17.6" rx="2.3" fill="#fff" stroke="#e2e2e6" strokeWidth=".6" />
        <path d="M3 6c0-1.55 1.25-2.8 2.8-2.8h12.4c1.55 0 2.8 1.25 2.8 2.8v3.6H3z" fill="#f2c744" />
        <path d="M3 10.5h18M3 14.3h18M3 18.1h11.6" stroke="#d9d9de" strokeWidth="1.25" strokeLinecap="round" />
      </>
    ),
  },

  /* --- Reminders: titik warna + garis --- */
  Reminders: {
    bg: '#ffffff',
    glyph: (
      <>
        {([['#0a84ff', 7.1], ['#ff453a', 12], ['#ff9f0a', 16.9]] as [string, number][]).map(([col, y]) => (
          <g key={col}>
            <circle cx="6.1" cy={y} r="1.8" fill={col} />
            <path d={`M9.6 ${y}h9.3`} stroke="#c9c9ce" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}
      </>
    ),
  },

  /* --- Clock: muka putih, jarum hitam, detik oranye --- */
  Clock: {
    bg: '#1c1c1e',
    glyph: (
      <>
        <circle cx="12" cy="12" r="9.3" fill="#fff" />
        <circle cx="12" cy="12" r="9.3" fill="none" stroke="#0a0a0a" strokeWidth="1.5" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="11.76" y="3.9" width=".48" height={i % 3 === 0 ? '2' : '1.2'} rx=".24" fill="#111" transform={`rotate(${i * 30} 12 12)`} />
        ))}
        <path d="M12 12V7" stroke="#111" strokeWidth="1.55" strokeLinecap="round" />
        <path d="M12 12l3.6 2.1" stroke="#111" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M12 13.2V16.1" stroke="#ff9f0a" strokeWidth=".8" strokeLinecap="round" />
        <circle cx="12" cy="12" r=".85" fill="#111" />
      </>
    ),
  },

  /* --- Weather: matahari + awan --- */
  Weather: {
    bg: 'linear-gradient(180deg,#3f9cf5,#0a5fd0)',
    glyph: (
      <>
        <circle cx="9.1" cy="8.9" r="3.6" fill="#ffd34d" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d="M9.1 3.4v1.3" stroke="#ffd34d" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${a} 9.1 8.9)`} />
        ))}
        <path d="M7.6 17.6h9.7a3.2 3.2 0 00.15-6.39 4.4 4.4 0 00-8.35-.55A3.4 3.4 0 007.6 17.6z" fill="#fff" />
      </>
    ),
  },

  /* --- Maps: peta + pin biru --- */
  Maps: {
    bg: '#ffffff',
    glyph: (
      <>
        <rect x="2.1" y="3.2" width="19.8" height="17.6" rx="2.5" fill="#e8f2df" />
        <path d="M2.1 9.6l6.7 2.8 4.4-1.8 8.7 3.6" fill="none" stroke="#cfe3c3" strokeWidth="1.5" />
        <path d="M9 3.2l.8 9.1-1.2 8.5" fill="none" stroke="#cfe3c3" strokeWidth="1.5" />
        <path d="M12.6 13.2l8.9 3.5" stroke="#f4c65a" strokeWidth="2.7" strokeLinecap="round" />
        <path d="M12.4 5.1c-2.55 0-4.5 1.95-4.5 4.4 0 3.05 4.5 7.5 4.5 7.5s4.5-4.45 4.5-7.5c0-2.45-1.95-4.4-4.5-4.4z" fill="#0a84ff" stroke="#fff" strokeWidth="1.2" />
        <circle cx="12.4" cy="9.4" r="1.55" fill="#fff" />
      </>
    ),
  },

  /* --- Wallet: dompet hitam + tumpukan kartu --- */
  Wallet: {
    bg: 'linear-gradient(180deg,#2b2b2f,#0b0b0d)',
    glyph: (
      <>
        <rect x="5.6" y="3.6" width="12.8" height="4" rx="1.5" fill="#ff9f0a" />
        <rect x="5" y="5" width="14" height="4.4" rx="1.6" fill="#30d158" />
        <rect x="3.5" y="7" width="17" height="11.3" rx="2.7" fill="#1f6bff" />
        <rect x="3.5" y="7" width="17" height="3.7" rx="1.85" fill="#4b8cff" />
        <path d="M3.5 11.4h17" stroke="rgba(0,0,0,.22)" strokeWidth="1" />
        <rect x="13.4" y="12.7" width="5.5" height="2.4" rx="1.2" fill="rgba(255,255,255,.8)" />
      </>
    ),
  },

  /* --- Settings: roda gigi detail --- */
  Settings: {
    bg: 'linear-gradient(180deg,#b2b2ba,#5c5c64)',
    glyph: gear,
  },

  /* --- App Store: "A" dari tiga batang --- */
  'App Store': {
    bg: 'linear-gradient(180deg,#2aa4ff,#0a6cff)',
    glyph: (
      <g stroke={W} strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M8 18.3l4-7.2M16 18.3l-4-7.2" />
        <path d="M9.85 15.5h4.3" />
        <path d="M6.3 11h3.3M14.4 11h3.3" />
        <path d="M12 4.5l1.7 2.9" />
      </g>
    ),
  },

  /* --- Health: hati merah dengan garis detak --- */
  Health: {
    bg: '#ffffff',
    glyph: (
      <>
        <path d="M12 19.1s-7.1-4.4-7.1-9.2A3.95 3.95 0 0112 7.2a3.95 3.95 0 017.1 2.7c0 4.8-7.1 9.2-7.1 9.2z" fill="#ff2d55" />
        <path d="M8.5 12.6h2l.9-1.9 1.35 3.5.9-1.6h1.85" fill="none" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },

  /* --- Files: folder biru bertingkat --- */
  Files: {
    bg: 'linear-gradient(180deg,#63c9ff,#0a84ff)',
    glyph: (
      <>
        <path d="M2.9 8.7h6.3l1.9 2.1h10.9v7.6a1.75 1.75 0 01-1.75 1.75H4.65A1.75 1.75 0 012.9 18.4z" fill={W} />
        <path d="M2.9 8.7V6.4A1.6 1.6 0 014.5 4.8h3.95l1.7 2h8.2a1.75 1.75 0 011.75 1.75v2.25z" fill="#d8eeff" />
      </>
    ),
  },

  /* --- Calculator: layar + kisi tombol --- */
  Calculator: {
    bg: 'linear-gradient(180deg,#2c2c30,#0a0a0c)',
    glyph: (
      <>
        <rect x="2.9" y="3.1" width="18.2" height="5.7" rx="1.7" fill="#4a4a4f" />
        {[7.3, 12, 16.7].map((x) => (
          <g key={x}>
            <circle cx={x} cy="13.1" r="1.9" fill="#a1a1a6" />
            <circle cx={x} cy="18.3" r="1.9" fill="#a1a1a6" />
          </g>
        ))}
        <circle cx="19.7" cy="15.7" r="2.15" fill="#ff9f0a" />
      </>
    ),
  },

  /* --- TV: kotak hitam + "tv" --- */
  TV: {
    bg: 'linear-gradient(180deg,#1c1c1e,#000)',
    glyph: (
      <text x="12" y="15.2" textAnchor="middle" fontSize="8.6" fontWeight="600" fill={W} fontFamily="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">tv</text>
    ),
  },

  /* --- Podcasts: mic ungu --- */
  Podcasts: {
    bg: 'linear-gradient(180deg,#c16bff,#8b2fe0)',
    glyph: (
      <>
        <rect x="9.5" y="3.3" width="5" height="8.8" rx="2.5" fill={W} />
        <path d="M7.3 10.8a4.7 4.7 0 009.4 0" fill="none" stroke={W} strokeWidth="1.55" strokeLinecap="round" />
        <path d="M12 15.6v2.3" stroke={W} strokeWidth="1.55" strokeLinecap="round" />
        <path d="M9.8 18.5c0-.95 1.05-1.55 2.2-1.55s2.2.6 2.2 1.55-1.05 1.45-2.2 1.45-2.2-.5-2.2-1.45z" fill={W} opacity=".9" />
      </>
    ),
  },

  /* --- Stocks: grafik hijau di hitam --- */
  Stocks: {
    bg: '#0a0a0c',
    glyph: (
      <>
        <path d="M3.1 4.3v15.3h17.8" fill="none" stroke="#3a3a3e" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M4.6 16.2l3.9-4.7 3 2.5 5.1-6.7" fill="none" stroke="#30d158" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16.6" cy="7.3" r="1.2" fill="#30d158" />
      </>
    ),
  },

  /* --- Books: buku terbuka di oranye --- */
  Books: {
    bg: 'linear-gradient(180deg,#ffb340,#f5871f)',
    glyph: (
      <>
        <path d="M3.8 6c2.85-1.1 5.2-.7 8.2 1v11.3c-3-1.75-5.35-2.15-8.2-1z" fill="#fff" opacity=".96" />
        <path d="M20.2 6c-2.85-1.1-5.2-.7-8.2 1v11.3c3-1.75 5.35-2.15 8.2-1z" fill="#fff" opacity=".82" />
        <path d="M6.3 9.4c1.2-.1 2.25.1 3.45.7M6.3 12c1.2-.1 2.25.1 3.45.7" stroke="#e0a06a" strokeWidth=".8" strokeLinecap="round" />
      </>
    ),
  },

  /* --- News: "N" di putih berlapis merah --- */
  News: {
    bg: '#ffffff',
    glyph: (
      <>
        <rect x="2.6" y="3.6" width="18.8" height="16.8" rx="2.2" fill="#fff" stroke="#e2e2e6" strokeWidth=".6" />
        <text x="12" y="16.8" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ff2d55" fontFamily="Georgia,'Times New Roman',serif">N</text>
        <path d="M6 6.6h12" stroke="#ff2d55" strokeWidth="2.4" />
      </>
    ),
  },
  /* --- Translate: karakter A + 文 --- */
  Translate: {
    bg: 'linear-gradient(180deg,#5e6bff,#3a3fd6)',
    glyph: (
      <>
        <text x="9" y="12.4" textAnchor="middle" fontSize="11" fontWeight="700" fill={W} fontFamily="-apple-system,'Segoe UI',sans-serif">A</text>
        <text x="16" y="19" textAnchor="middle" fontSize="12" fontWeight="700" fill={W} fontFamily="'Noto Sans SC','Microsoft YaHei',sans-serif">文</text>
        <path d="M13.6 9.6l3.4 8.4" stroke={W} strokeWidth="1.3" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Voice Memos: gelombang suara --- */
  'Voice Memos': {
    bg: 'linear-gradient(180deg,#2c2c30,#0a0a0c)',
    glyph: (
      <g stroke={W} strokeWidth="1.5" strokeLinecap="round">
        <path d="M4 12v0M6.4 9.4v5.2M9 6.8v10.4M11.6 8.4v7.2M14.2 5.6v12.8M16.8 9.6v4.8M19.4 11v2" />
      </g>
    ),
  },
  /* --- Compass: kompas putih di merah tua --- */
  Compass: {
    bg: 'linear-gradient(180deg,#ff5a52,#c0271f)',
    glyph: (
      <>
        <circle cx="12" cy="12" r="9.1" fill="none" stroke={W} strokeWidth="1.5" />
        <path d="M15.9 8.1l-2.3 5.5-5.5 2.3 2.3-5.5z" fill={W} />
        <path d="M12 3.6v1.2M12 19.2v1.2M3.6 12h1.2M19.2 12h1.2" stroke={W} strokeWidth="1.1" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Fitness: 3 cincin aktivitas --- */
  Fitness: {
    bg: '#0a0a0c',
    glyph: (
      <>
        <circle cx="12" cy="12" r="8.3" fill="none" stroke="#fa114f" strokeWidth="2.1" strokeDasharray="44 60" strokeLinecap="round" transform="rotate(-90 12 12)" />
        <circle cx="12" cy="12" r="5.6" fill="none" stroke="#92e82a" strokeWidth="2.1" strokeDasharray="26 40" strokeLinecap="round" transform="rotate(-90 12 12)" />
        <circle cx="12" cy="12" r="2.9" fill="none" stroke="#00e5ff" strokeWidth="2.1" strokeDasharray="13 24" strokeLinecap="round" transform="rotate(-90 12 12)" />
      </>
    ),
  },
  /* --- Shortcuts: petik dua warna dalam kotak --- */
  Shortcuts: {
    bg: 'linear-gradient(180deg,#f2609b,#c23ba1)',
    glyph: (
      <>
        <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4" fill="none" stroke={W} strokeWidth="1.7" />
        <path d="M8.2 12h7.6M13 9.2L15.8 12 13 14.8" fill="none" stroke={W} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  /* --- Home: rumah di latar oranye --- */
  Home: {
    bg: 'linear-gradient(180deg,#ffb340,#f5871f)',
    glyph: <path d="M4 11.4L12 4.6l8 6.8M6.4 10v8.6h11.2V10M10 18.4v-5h4v5" fill="none" stroke={W} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  },
  /* --- Find My: radar lingkaran --- */
  'Find My': {
    bg: '#ffffff',
    glyph: (
      <>
        <circle cx="12" cy="12" r="8.8" fill="none" stroke="#0a84ff" strokeWidth="1.4" opacity=".5" />
        <circle cx="12" cy="12" r="5.6" fill="none" stroke="#0a84ff" strokeWidth="1.4" opacity=".7" />
        <circle cx="12" cy="12" r="2.7" fill="#0a84ff" />
        <circle cx="12" cy="12" r=".9" fill="#fff" />
      </>
    ),
  },
  /* --- Watch: jam tangan Apple Watch --- */
  Watch: {
    bg: 'linear-gradient(180deg,#3a3a3e,#0a0a0c)',
    glyph: (
      <>
        <rect x="7.4" y="6.6" width="9.2" height="10.8" rx="2.6" fill="none" stroke={W} strokeWidth="1.5" />
        <path d="M9.4 6.4V3.4h5.2v3M9.4 17.6v3h5.2v-3" fill="none" stroke={W} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M12 9.4V12l1.8 1.1" fill="none" stroke={W} strokeWidth="1.1" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Freeform: papan gambar --- */
  Freeform: {
    bg: '#ffffff',
    glyph: (
      <>
        <rect x="3.2" y="4.4" width="17.6" height="15.2" rx="2.6" fill="#fff" stroke="#c9c9ce" strokeWidth="1" />
        <path d="M6.4 14.8c1.6-4.6 3.6-6.4 5.4-2.4 1.4 3.2 3-2.4 5.6-4.4" fill="none" stroke="#ff9f0a" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="7" cy="8" r="1.3" fill="#0a84ff" />
        <circle cx="17" cy="16.6" r="1.3" fill="#ff2d55" />
      </>
    ),
  },
  /* --- Journal: buku dengan bookmark --- */
  Journal: {
    bg: 'linear-gradient(180deg,#f2609b,#c23ba1)',
    glyph: (
      <>
        <rect x="4.6" y="3.8" width="14.8" height="16.4" rx="2.4" fill={W} />
        <path d="M8 3.8v7l2-1.6 2 1.6v-7" fill="#ff2d55" />
        <path d="M14 10.4h4M14 13.4h4M8 14.6h10M8 17h6" stroke="#c9c9ce" strokeWidth="1.1" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Tips: lampu --- */
  Tips: {
    bg: 'linear-gradient(180deg,#ffd60a,#ff9f0a)',
    glyph: (
      <>
        <path d="M12 3.6a5.4 5.4 0 00-3 9.9c.7.5 1.1 1.2 1.3 2h3.4c.2-.8.6-1.5 1.3-2a5.4 5.4 0 00-3-9.9z" fill={W} />
        <path d="M10.4 17.4h3.2M10.8 19.6h2.4" stroke={W} strokeWidth="1.4" strokeLinecap="round" />
      </>
    ),
  },
  /* --- iMovie: bintang film --- */
  iMovie: {
    bg: 'linear-gradient(180deg,#8a5cf5,#5b2fd6)',
    glyph: <path d="M12 4.4l1.9 4.1 4.5.5-3.3 3 .9 4.4L12 14.2l-4 2.2.9-4.4-3.3-3 4.5-.5z" fill={W} />,
  },
  /* --- GarageBand: gitar --- */
  GarageBand: {
    bg: 'linear-gradient(180deg,#ffb340,#f5871f)',
    glyph: (
      <>
        <circle cx="10" cy="14.4" r="4" fill="none" stroke={W} strokeWidth="1.6" />
        <path d="M12.8 11.6l5.6-5.6M16.6 4.4l3 3" stroke={W} strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Keynote: podium --- */
  Keynote: {
    bg: 'linear-gradient(180deg,#3f9cf5,#0a5fd0)',
    glyph: (
      <>
        <rect x="6.4" y="4" width="11.2" height="7.4" rx="1" fill={W} />
        <path d="M12 11.4v3.2M8.4 18.4l3.6-3.8 3.6 3.8" fill="none" stroke={W} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  /* --- Pages: dokumen dengan pena --- */
  Pages: {
    bg: 'linear-gradient(180deg,#f2609b,#c23ba1)',
    glyph: (
      <>
        <rect x="4.6" y="3.4" width="13" height="17.2" rx="2" fill={W} />
        <path d="M8 8h6M8 11.2h6M8 14.4h4" stroke="#e088b0" strokeWidth="1.2" strokeLinecap="round" />
      </>
    ),
  },
  /* --- Numbers: tabel --- */
  Numbers: {
    bg: 'linear-gradient(180deg,#5e6bff,#3a3fd6)',
    glyph: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" fill={W} />
        <path d="M4 9.2h16M4 14.2h16M9.2 4v16M14.6 4v16" stroke="#b9bbee" strokeWidth="1.1" />
      </>
    ),
  },
  /* --- Clips: video potongan --- */
  Clips: {
    bg: 'linear-gradient(180deg,#ffd60a,#ff9f0a)',
    glyph: (
      <>
        <rect x="3.4" y="6.4" width="17.2" height="11.4" rx="2.4" fill={W} />
        <path d="M10.4 9.6l5 2.5-5 2.5z" fill="#ff9f0a" />
      </>
    ),
  },
  /* --- Magnifier: kaca pembesar --- */
  Magnifier: {
    bg: 'linear-gradient(180deg,#8e8e93,#4a4a4e)',
    glyph: (
      <>
        <circle cx="10.6" cy="10.6" r="5.4" fill="none" stroke={W} strokeWidth="1.8" />
        <path d="M14.8 14.8l4.6 4.6" stroke={W} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },

  /* --- Dock: Phone, Safari, Messages, Music --- */
  Phone: {
    bg: 'linear-gradient(180deg,#5ee07c,#1fb13c)',
    glyph: (
      <path
        d="M7.2 3.8c.85-.3 1.78.08 2.14.9l1.02 2.42c.3.72.12 1.54-.47 2.06l-1.03.9c.86 1.84 2.34 3.32 4.18 4.18l.9-1.03c.52-.59 1.34-.77 2.06-.47l2.42 1.02c.82.36 1.2 1.29.9 2.14l-.62 1.72c-.3.85-1.15 1.38-2.05 1.28C10.2 17.9 6.1 13.8 4.85 7.42c-.1-.9.43-1.75 1.28-2.05z"
        fill={W}
      />
    ),
  },
  Safari: {
    bg: 'linear-gradient(180deg,#54c4ff,#0a63e6)',
    glyph: (
      <>
        <circle cx="12" cy="12" r="9.5" fill="none" stroke={W} strokeWidth="1.4" />
        {Array.from({ length: 24 }).map((_, i) => (
          <rect key={i} x="11.82" y="3.2" width=".36" height=".95" fill={W} opacity=".85" transform={`rotate(${i * 15} 12 12)`} />
        ))}
        <path d="M16.3 7.7l-2.55 6-6 2.55 2.55-6z" fill="#ff3b30" />
        <path d="M13.75 13.7L16.3 7.7 10.3 10.25z" fill={W} opacity=".95" />
      </>
    ),
  },
  Messages: {
    bg: 'linear-gradient(180deg,#5ee07c,#1fb13c)',
    glyph: (
      <path d="M12 3.5c-5.05 0-9.1 3.25-9.1 7.3 0 2.35 1.42 4.45 3.65 5.8-.15 1.05-.8 2.35-1.87 3.42 1.87-.2 3.62-.96 4.98-1.97.73.18 1.5.28 2.34.28 5.05 0 9.1-3.25 9.1-7.53S17.05 3.5 12 3.5z" fill={W} />
    ),
  },
  Music: {
    bg: 'linear-gradient(180deg,#fb5c76,#fa233b)',
    glyph: (
      <>
        <path d="M9.3 17.3V7.4l8.4-1.95v9.8" fill="none" stroke={W} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="7.2" cy="17.5" r="2.25" fill={W} />
        <circle cx="15.6" cy="15.5" r="2.25" fill={W} />
      </>
    ),
  },
};

/** Ikon app iOS asli. Nama app tak dikenal → ikon generik dengan huruf pertama. */
export function IOSAppIcon({ name, size = 60 }: { name: string; size?: number }) {
  const key = Object.keys(SPECS).find((k) => k.toLowerCase() === name.trim().toLowerCase()) ?? '';
  const spec = SPECS[key];
  const radius = size * 0.2237;
  const gloss = (
    <span
      aria-hidden
      style={{ position: 'absolute', inset: 0, borderRadius: radius, background: 'linear-gradient(180deg,rgba(255,255,255,.32) 0%,rgba(255,255,255,.11) 33%,rgba(255,255,255,0) 46%)', pointerEvents: 'none' }}
    />
  );
  if (!spec) {
    return (
      <span style={{ position: 'relative', width: size, height: size, borderRadius: radius, background: 'linear-gradient(180deg,#a1a1a6,#5c5c64)', display: 'grid', placeItems: 'center', color: '#fff', fontSize: size * 0.4, fontWeight: 600, flex: 'none', boxShadow: '0 1px 2px rgba(0,0,0,.28)', overflow: 'hidden' }}>
        {name.slice(0, 1).toUpperCase()}
        {gloss}
      </span>
    );
  }
  if (spec.text) {
    return (
      <span style={{ position: 'relative', width: size, height: size, borderRadius: radius, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', overflow: 'hidden', flex: 'none', boxShadow: '0 1px 2px rgba(0,0,0,.28)' }}>
        <span style={{ fontSize: size * 0.155, fontWeight: 600, color: '#ff3b30', letterSpacing: '.06em', marginTop: size * 0.075 }}>{spec.text.top}</span>
        <span style={{ fontSize: size * 0.52, fontWeight: 300, color: '#0a0a0a', lineHeight: 1, marginTop: size * 0.005, letterSpacing: '-.02em' }}>{spec.text.big}</span>
      </span>
    );
  }
  return (
    <span style={{ position: 'relative', width: size, height: size, borderRadius: radius, background: spec.bg, display: 'grid', placeItems: 'center', flex: 'none', boxShadow: '0 1px 2px rgba(0,0,0,.28)', overflow: 'hidden' }}>
      <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24" aria-hidden style={{ position: 'relative', zIndex: 1 }}>{spec.glyph}</svg>
      {gloss}
    </span>
  );
}
