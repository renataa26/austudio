import { useId } from 'react';
import type { PlatformId } from './data';

/**
 * Logo platform asli (vektor, digambar ulang) untuk pengganti kotak inisial.
 * Semua SVG memakai viewBox 0 0 48 48 dengan kotak rounded 12 supaya seragam
 * di pill, dropdown, kartu proyek, dan header layar.
 */
export function BrandLogo({ id, size = 22, radius }: { id: PlatformId; size?: number; radius?: number }) {
  const gid = useId().replace(/:/g, '');
  const box = { width: size, height: size, viewBox: '0 0 48 48', 'aria-hidden': true as const };
  const r = radius ?? Math.max(4, Math.round(size * 0.26));

  switch (id) {
    case 'whatsapp':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#25D366" />
          <path d="M24 9c-8.3 0-15 6.6-15 14.8 0 2.6.7 5.1 2 7.3L9 39l8.3-2c2.1 1.1 4.4 1.7 6.7 1.7 8.3 0 15-6.6 15-14.9S32.3 9 24 9z" fill="#fff" />
          <path d="M18.6 16.8c.5 0 .9.1 1.2.8l1.5 3.4c.2.5.1.9-.2 1.2l-1.2 1.4c-.3.3-.3.6-.1 1a11.7 11.7 0 005.3 4.6c.4.2.8.1 1-.2l1.3-1.5c.3-.3.6-.4 1-.2l3.3 1.6c.5.2.7.5.6 1-.2 2-1.6 3.3-3.6 3.4-1.2.1-2.4-.1-3.5-.6-6.3-2.7-9.7-8.7-8.6-14.2.3-1.6 1.3-1.9 2-1.7z" fill="#25D366" />
        </svg>
      );
    case 'imessage':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#0B84FF" />
          <path d="M24 10c-7.7 0-14 5.3-14 11.9 0 3.5 1.7 6.6 4.4 8.8-.3 1.6-1.1 3.2-2.3 4.6 2.5-.2 4.9-1.1 6.8-2.5 1.6.6 3.3.9 5.1.9 7.7 0 14-5.3 14-11.8S31.7 10 24 10z" fill="#fff" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...box}>
          <defs>
            <linearGradient id={`ig${gid}`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#FFD879" />
              <stop offset=".28" stopColor="#F58529" />
              <stop offset=".55" stopColor="#DD2A7B" />
              <stop offset=".82" stopColor="#8134AF" />
              <stop offset="1" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx={r} fill={`url(#ig${gid})`} />
          <rect x="12" y="12" width="24" height="24" rx="7" fill="none" stroke="#fff" strokeWidth="3" />
          <circle cx="24" cy="24" r="5.6" fill="none" stroke="#fff" strokeWidth="3" />
          <circle cx="32.4" cy="15.6" r="1.9" fill="#fff" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#0B0B0F" />
          <path d="M27.5 10h4.2c.4 3.5 2.4 5.9 5.8 6.3v4.2c-2.2 0-4.2-.7-5.9-1.9v8.9c0 5.7-4.4 9.9-9.9 9.9-5.2 0-9.4-4.1-9.4-9.2 0-5.2 4.4-9.3 9.8-9 0 0 .2 0 .3 0v4.5a4.5 4.5 0 00-5.4 4.4c0 2.6 2.1 4.7 4.7 4.7 2.8 0 4.8-2 4.8-5.2V10z" fill="#25F4EE" transform="translate(-1.1 0)" />
          <path d="M27.5 10h4.2c.4 3.5 2.4 5.9 5.8 6.3v4.2c-2.2 0-4.2-.7-5.9-1.9v8.9c0 5.7-4.4 9.9-9.9 9.9-5.2 0-9.4-4.1-9.4-9.2 0-5.2 4.4-9.3 9.8-9 0 0 .2 0 .3 0v4.5a4.5 4.5 0 00-5.4 4.4c0 2.6 2.1 4.7 4.7 4.7 2.8 0 4.8-2 4.8-5.2V10z" fill="#FE2C55" transform="translate(1.2 1.2)" />
          <path d="M27.5 10h4.2c.4 3.5 2.4 5.9 5.8 6.3v4.2c-2.2 0-4.2-.7-5.9-1.9v8.9c0 5.7-4.4 9.9-9.9 9.9-5.2 0-9.4-4.1-9.4-9.2 0-5.2 4.4-9.3 9.8-9 0 0 .2 0 .3 0v4.5a4.5 4.5 0 00-5.4 4.4c0 2.6 2.1 4.7 4.7 4.7 2.8 0 4.8-2 4.8-5.2V10z" fill="#fff" />
        </svg>
      );
    case 'messenger':
      return (
        <svg {...box}>
          <defs>
            <linearGradient id={`ms${gid}`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#00B2FF" />
              <stop offset=".5" stopColor="#0084FF" />
              <stop offset="1" stopColor="#A033FF" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx={r} fill={`url(#ms${gid})`} />
          <path d="M24 10C16.2 10 10 15.8 10 23c0 4 2 7.6 5.1 9.9v4.8l4.6-2.5c1.4.4 2.8.6 4.3.6 7.8 0 14-5.8 14-12.9S31.8 10 24 10z" fill="#fff" />
          <path d="M16.4 26.6l6.1-7.4 3.5 3.2 5.1-3.2-5.6 7.5-3.4-3.2-5.7 3.1z" fill="#0084FF" />
        </svg>
      );
    case 'x':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#0F1419" />
          <path d="M26.8 21.4l10-11.4h-2.4l-8.7 9.9-7-9.9H11l10.5 15.2L11 38h2.4l9.2-10.5 7.4 10.5H36L24.9 21.4h1.9zm-3.3 3.7l-1-1.5-8.4-12h3.6l6.7 9.7 1.1 1.5 8.8 12.6h-3.7l-7.1-10.3z" fill="#fff" />
        </svg>
      );
    case 'telegram':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#26A5E4" />
          <path d="M36.8 13L9 23.8c-1.5.6-1.5 1.5-.3 1.9l6.7 2.1 2.6 7.9c.3.9.6 1.2 1.2.8l3.9-2.9 6.8 5c1.3.7 2.2.3 2.5-1.2l4.6-21.6c.4-1.9-.8-2.7-2.2-1.8zM18.4 29.4l12.8-8.1c.6-.4 1.2-.2.7.2l-10.9 9.9-.4 4.2-2.2-6.2z" fill="#fff" />
        </svg>
      );
    case 'discord':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#5865F2" />
          <path d="M34.6 15.3a28 28 0 00-6.9-2.1l-.5 1a25.6 25.6 0 00-6.5 0l-.5-1a28 28 0 00-6.9 2.1C9.2 21 8.3 26.5 8.7 32a28.5 28.5 0 008.6 4.3l1.1-1.7a18 18 0 01-2.8-1.3l.7-.5a19.7 19.7 0 0015.4 0l.7.5a18 18 0 01-2.8 1.3l1.1 1.7a28.4 28.4 0 008.6-4.3c.5-6.3-.9-11.8-4.7-16.7zM19.5 28.7c-1.4 0-2.6-1.3-2.6-2.9s1.1-2.9 2.6-2.9 2.6 1.3 2.6 2.9-1.2 2.9-2.6 2.9zm9 0c-1.4 0-2.6-1.3-2.6-2.9s1.1-2.9 2.6-2.9 2.6 1.3 2.6 2.9-1.1 2.9-2.6 2.9z" fill="#fff" />
        </svg>
      );
    case 'facebook':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#1877F2" />
          <path d="M33 24h-6.2v16h-6.6V24h-4.4v-5.6h4.4V15c0-4.4 2.6-6.9 6.7-6.9 1.9 0 3.6.2 4.1.2v4.9h-2.8c-2.2 0-2.6 1-2.6 2.6v3.6h5.4L33 24z" fill="#fff" />
        </svg>
      );
    case 'snapchat':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#FFFC00" />
          <path d="M24 9c-4.9 0-7.6 3.2-7.6 7.6v2.5l-2.1.5c-.8.2-1.1.9-.6 1.5.5.6 1.6 1.2 3 1.6-.4 1.6-1.6 3.3-3.2 4-.6.3-.7 1-.1 1.4 1 .6 2.5.9 3.7.9.6 0 1.1.1 1.5.6.8 1.2 2.5 2.1 5.4 2.1s4.6-.9 5.4-2.1c.4-.5.9-.6 1.5-.6 1.2 0 2.7-.3 3.7-.9.6-.4.5-1.1-.1-1.4-1.6-.7-2.8-2.4-3.2-4 1.4-.4 2.5-1 3-1.6.5-.6.2-1.3-.6-1.5l-2.1-.5v-2.5C31.6 12.2 28.9 9 24 9z" fill="#fff" stroke="#111" strokeWidth="1.4" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#FF0000" />
          <path d="M37.5 17.6c-.4-1.5-1.5-2.6-3-3C31.9 14 24 14 24 14s-7.9 0-10.5.6c-1.5.4-2.6 1.5-3 3C10 20.2 10 24 10 24s0 3.8.5 6.4c.4 1.5 1.5 2.6 3 3 2.6.6 10.5.6 10.5.6s7.9 0 10.5-.6c1.5-.4 2.6-1.5 3-3 .5-2.6.5-6.4.5-6.4s0-3.8-.5-6.4z" fill="#fff" />
          <path d="M21 29.2l8.4-5.2L21 18.8v10.4z" fill="#FF0000" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#0A66C2" />
          <path d="M15.5 19.2h4.6v14.5h-4.6V19.2zm2.3-6.4a2.7 2.7 0 110 5.4 2.7 2.7 0 010-5.4zM23 19.2h4.4v2c.6-1.2 2.1-2.3 4.3-2.3 4.4 0 5.2 2.6 5.2 6.1v8.7h-4.6v-7.6c0-1.8-.3-3.3-2.2-3.3-1.9 0-2.5 1.3-2.5 3.2v7.7H23V19.2z" fill="#fff" />
        </svg>
      );
    case 'spotify':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#1DB954" />
          <circle cx="24" cy="24" r="16" fill="#121212" />
          <g fill="none" stroke="#1DB954" strokeWidth="3" strokeLinecap="round">
            <path d="M14.6 18.6c6.2-2 12.8-1.4 18.6 2" />
            <path d="M16 24c5-1.5 10.4-1 15 1.6" />
            <path d="M17.4 29c3.9-1.1 8-.8 11.5 1.2" />
          </g>
        </svg>
      );
    case 'line':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#06C755" />
          <path d="M24 10c-7.7 0-14 5.1-14 11.4 0 5.6 5 10.3 11.8 11.2.5.1 1.1.3 1.3.7.1.4.1 1 .1 1.4l-.2 1.2c-.1.4-.3 1.5 1.3.8 1.6-.7 8.6-5.1 11.7-8.7 2-2.1 2-4.2 2-4.2V21.4C38 15.1 31.7 10 24 10z" fill="#fff" />
          <path d="M17.5 16.5h1.9v5h3.6v1.8h-5.5v-6.8zm6.6 0h1.9v6.8h-1.9v-6.8zm3.4 0h1.8l3 4.1v-4.1h1.9v6.8h-1.8l-3.1-4.2v4.2h-1.8v-6.8zm9.4 1.7v1.6h2.4v1.7h-2.4v1.6h2.6v1.8H35v-6.8h4.6v1.7h-2.7z" fill="#06C755" />
        </svg>
      );
    case 'lockscreen':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#1C1C1E" />
          <circle cx="24" cy="24" r="13.5" fill="none" stroke="#fff" strokeWidth="2.6" />
          <path d="M24 15.5V24l6 3.6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#E60023" />
          <path d="M24 9C15.7 9 11 15.2 11 21.4c0 3.1 1.6 6.9 4.2 8.1.4.2.6.1.7-.3l.6-2.3c.1-.3 0-.5-.2-.7-.8-1-1.4-2.9-1.4-4.6 0-4.5 3.4-8.8 9.2-8.8 5 0 8.5 3.4 8.5 8.3 0 5.5-2.8 9.4-6.4 9.4-2 0-3.5-1.6-3-3.7.6-2.5 1.7-5.2 1.7-7 0-1.6-.9-3-2.6-3-2.1 0-3.7 2.2-3.7 5 0 1.9.6 3.1.6 3.1l-2.5 10.7c-.5 2.2-.1 4.8 0 5.1.1.2.3.2.4.1.2-.2 2.4-3 3.1-5.7l1.2-4.6c.6 1.1 2.3 2.1 4.1 2.1 5.4 0 9.1-4.9 9.1-11.5C35.5 13.9 30.6 9 24 9z" fill="#fff" />
        </svg>
      );
    /* ---- platform thefake.design ---- */
    case 'gmail':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#fff" />
          <path d="M10 35V16l14 10 14-10v19h-5V24l-9 6.5L15 24v11z" fill="none" stroke="#EA4335" strokeWidth="3.4" strokeLinejoin="round" />
        </svg>
      );
    case 'apple_mail':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill={`url(#am${gid})`} />
          <defs>
            <linearGradient id={`am${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5AC8FA" /><stop offset="1" stopColor="#007AFF" />
            </linearGradient>
          </defs>
          <rect x="10" y="15" width="28" height="19" rx="3" fill="#fff" />
          <path d="M11.5 17.5L24 27l12.5-9.5" fill="none" stroke="#007AFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ios_old':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill={`url(#io${gid})`} />
          <defs>
            <linearGradient id={`io${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8FD977" /><stop offset="1" stopColor="#34C759" />
            </linearGradient>
          </defs>
          <path d="M24 13c-6 0-11 4.7-11 10.8 0 1.8.4 3.5 1.1 5h19.8c.7-1.5 1.1-3.2 1.1-5C35 17.7 30 13 24 13z" fill="#fff" />
          <path d="M24 31c-2 0-4 .5-5.5 1.4-1.4.8-2 2-2 3.3h15c0-1.3-.6-2.5-2-3.3-1.5-.9-3.5-1.4-5.5-1.4z" fill="#fff" opacity=".85" />
        </svg>
      );
    case 'bereal':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#000" />
          <text x="24" y="31" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff" fontFamily="-apple-system, Segoe UI, Arial, sans-serif" letterSpacing="-.3">BeReal.</text>
        </svg>
      );
    case 'saldo':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#0060af" />
          <rect x="9" y="14" width="30" height="20" rx="4" fill="#fff" />
          <rect x="9" y="19" width="30" height="4.5" fill="#4aa8e0" />
          <rect x="12" y="27" width="12" height="3" rx="1.5" fill="#0060af" />
          <circle cx="33" cy="29" r="2.4" fill="#f5b301" />
        </svg>
      );
    case 'berita':
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#c8102e" />
          <rect x="9" y="12" width="30" height="24" rx="3" fill="#fff" />
          <rect x="12" y="16" width="24" height="4" rx="1" fill="#c8102e" />
          <rect x="12" y="23" width="11" height="9" rx="1.5" fill="#d9dee6" />
          <rect x="26" y="23" width="10" height="2" rx="1" fill="#555" />
          <rect x="26" y="27" width="10" height="2" rx="1" fill="#555" />
          <rect x="26" y="31" width="7" height="2" rx="1" fill="#555" />
        </svg>
      );
    default:
      return (
        <svg {...box}>
          <rect width="48" height="48" rx={r} fill="#8b93a3" />
          <circle cx="24" cy="24" r="9" fill="#fff" />
        </svg>
      );
  }
}
