import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (p: P) => {
  const { size = 24, ...rest } = p;
  return { width: size, height: size, viewBox: '0 0 24 24', ...rest };
};

export const HeartIcon = (p: P & { filled?: boolean }) => {
  const { filled, ...rest } = p;
  const b = base(rest);
  return (
    <svg {...b} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.9}>
      <path d="M12 20.5s-7.8-4.7-7.8-10.2A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 7.8 3c0 5.5-7.8 10.2-7.8 10.2Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const CommentIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M12 2.6c-5.5 0-10 3.9-10 8.7 0 2.7 1.4 5.1 3.7 6.7l-.9 3.1c-.1.5.4.9.8.6l3.6-2.1c.9.2 1.8.4 2.8.4 5.5 0 10-3.9 10-8.7S17.5 2.6 12 2.6Z" />
    </svg>
  );
};

export const BookmarkIcon = (p: P & { filled?: boolean }) => {
  const { filled, ...rest } = p;
  const b = base(rest);
  return (
    <svg {...b} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.9}>
      <path d="M6 3.5h12c.6 0 1 .4 1 1v16l-7-4.4-7 4.4v-16c0-.6.4-1 1-1Z" strokeLinejoin="round" />
    </svg>
  );
};

export const ShareIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M13.6 2.4c-.5-.4-1.2 0-1.2.6v3.8C6.9 7.4 2.9 11.6 2.4 18c-.1.7.8 1 1.2.5 1.7-2.1 4.3-3.4 8.8-3.6v3.9c0 .6.7 1 1.2.6l8.3-7.4c.4-.3.4-.9 0-1.2l-8.3-8.4Z" />
    </svg>
  );
};

export const MusicIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M20 3.2 8.8 5.6c-.5.1-.8.5-.8 1v9.6a3.7 3.7 0 1 0 1.9 3.2V9.1l8.2-1.8v6.3a3.7 3.7 0 1 0 1.9 3.2V4.2c0-.6-.5-1.1-1-1Z" />
    </svg>
  );
};

export const HomeIcon = (p: P & { filled?: boolean }) => {
  const { filled, ...rest } = p;
  const b = base(rest);
  return (
    <svg {...b} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8}>
      <path d="M3.5 10.5 12 3.5l8.5 7v9a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9Z" strokeLinejoin="round" />
    </svg>
  );
};

export const SearchIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
};

export const PlusIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
};

export const InboxIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M3.5 5.5h17v11h-9l-5 4v-4h-3v-11Z" strokeLinejoin="round" />
    </svg>
  );
};

export const UserIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6" strokeLinecap="round" />
    </svg>
  );
};

export const ArrowLeftIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2.1}>
      <path d="M15 4.5 7.5 12l7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const DotsIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
};

export const BellIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.2 5.4 2 6.2H4c.8-.8 2-2.2 2-6.2Z" strokeLinejoin="round" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" strokeLinecap="round" />
    </svg>
  );
};

export const MenuIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
};

export const ChatIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M4 5.5h16v11H9l-5 4v-15Z" strokeLinejoin="round" />
    </svg>
  );
};

export const EyeIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
};

export const TrashIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const PhoneIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M6.6 3.2c.5-.5 1.3-.4 1.7.1l2 2.6c.4.5.3 1.2-.1 1.6L8.9 8.8a12.6 12.6 0 0 0 6.3 6.3l1.3-1.3c.4-.4 1.1-.5 1.6-.1l2.6 2c.5.4.6 1.2.1 1.7l-1.5 1.5c-.6.6-1.5.9-2.3.6-2.4-.8-4.8-2.3-6.9-4.4S6.6 10.6 5.8 8.2c-.3-.8 0-1.7.6-2.3l1.5-1.5Z" />
    </svg>
  );
};

export const VideoIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" />
      <path d="m15.5 10.5 5-2.8v8.6l-5-2.8" strokeLinejoin="round" />
    </svg>
  );
};

export const VerifiedBadge = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-label="verified">
    <path
      d="M12 1.8 14.6 4l3.4-.3 1 3.3 2.9 1.8-1.4 3.1 1.4 3.1-2.9 1.8-1 3.3-3.4-.3L12 22.2 9.4 20l-3.4.3-1-3.3-2.9-1.8 1.4-3.1L2.1 8.8 5 7l1-3.3L9.4 4 12 1.8Z"
      fill="#20d5ec"
    />
    <path d="m8 12.2 2.7 2.7 5.3-5.6" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SignalIcon = ({ light = true }: { light?: boolean }) => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill={light ? '#fff' : '#111'}>
    <rect x="0" y="8" width="3" height="4" rx="0.8" />
    <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
    <rect x="10" y="3" width="3" height="9" rx="0.8" />
    <rect x="15" y="0" width="3" height="12" rx="0.8" />
  </svg>
);

export const WifiIcon = ({ light = true }: { light?: boolean }) => (
  <svg width="17" height="12" viewBox="0 0 17 12" fill={light ? '#fff' : '#111'}>
    <path d="M8.5 1.2c3 0 5.8 1.2 7.9 3.2l-1.5 1.5A9 9 0 0 0 8.5 3.4a9 9 0 0 0-6.4 2.5L.6 4.4A11.2 11.2 0 0 1 8.5 1.2Z" />
    <path d="M8.5 5.2c1.9 0 3.7.8 5 2l-1.5 1.5a5.1 5.1 0 0 0-7 0L3.5 7.2a7.1 7.1 0 0 1 5-2Z" />
    <path d="M8.5 9.2c.8 0 1.5.3 2.1.9l-2.1 2-2.1-2c.6-.6 1.3-.9 2.1-.9Z" />
  </svg>
);

export const BatteryIcon = ({ pct = 76, light = true }: { pct?: number; light?: boolean }) => {
  const fg = light ? '#fff' : '#111';
  const fill = Math.max(0, Math.min(100, pct));
  return (
    <svg width="26" height="12" viewBox="0 0 26 12">
      <rect x="0.6" y="0.6" width="21.8" height="10.8" rx="3" fill="none" stroke={fg} strokeOpacity="0.4" strokeWidth="1.2" />
      <rect x="2.2" y="2.2" width={Math.max(0.5, (18.6 * fill) / 100)} height="7.6" rx="1.8" fill={fg} />
      <path d="M24 4.2v3.6c.9-.3 1.4-1 1.4-1.8S24.9 4.5 24 4.2Z" fill={fg} fillOpacity="0.5" />
    </svg>
  );
};

export const PlayIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M7 4.5v15c0 .8.9 1.3 1.6.9l12-7.5c.7-.4.7-1.4 0-1.8l-12-7.5c-.7-.4-1.6.1-1.6.9Z" />
    </svg>
  );
};

export const GridIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </svg>
  );
};

export const CloseIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
};

export const SendIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M3 11 20.5 3.5c.6-.3 1.2.3 1 1L18 20.6c-.2.7-1 .8-1.4.3l-4.3-5.4-5.1 3.4c-.6.4-1.4 0-1.3-.7L6.5 12 3 11.4c-.5-.1-.5-.3 0-.4Z" />
    </svg>
  );
};

export const ChevronIcon = (p: P & { dir?: 'up' | 'down' | 'right' }) => {
  const { dir = 'right', ...rest } = p;
  const b = base(rest);
  const rot = dir === 'up' ? 180 : dir === 'down' ? 0 : 270;
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={2.2} style={{ transform: `rotate(${rot}deg)` }}>
      <path d="m8 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const ReelsIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="4" />
      <path d="m4 9 16-2M9 4l2 5M15 3.5l2 5" strokeLinecap="round" />
      <path d="m11 11.5 4 2.5-4 2.5v-5Z" fill="currentColor" stroke="none" />
    </svg>
  );
};

export const SparkleIcon = (p: P) => {
  const b = base(p);
  return (
    <svg {...b} fill="currentColor">
      <path d="M12 2.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z" />
      <path d="M18.5 14c.3 2.2 1.3 3.2 3.5 3.5-2.2.3-3.2 1.3-3.5 3.5-.3-2.2-1.3-3.2-3.5-3.5 2.2-.3 3.2-1.3 3.5-3.5Z" opacity="0.7" />
    </svg>
  );
};
