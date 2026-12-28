/* moondelu Studio — data model, tema platform, preset galeri */

export type PlatformId =
  | 'whatsapp' | 'imessage' | 'instagram' | 'tiktok' | 'messenger' | 'x'
  | 'telegram' | 'discord' | 'facebook' | 'snapchat' | 'youtube'
  | 'linkedin' | 'spotify' | 'line' | 'pinterest' | 'lockscreen'
  /* email & klasik */
  | 'gmail' | 'apple_mail' | 'ios_old'
  /* tools tambahan: BeReal, Saldo (bank/e-wallet), Berita */
  | 'bereal' | 'saldo' | 'berita';

export type FormatId = 'chat' | 'group' | 'comments' | 'story' | 'post' | 'feed' | 'live' | 'activity' | 'inbox' | 'calls' | 'videoCall' | 'contacts' | 'profile' | 'screens'
  /* format thefake.design */
  | 'aiChat' | 'email' | 'block' | 'suspension' | 'replyChain' | 'channel'
  | 'playlist' | 'blend'
  /* BeReal, Saldo, Berita */
  | 'capture' | 'tv' | 'breaking' | 'koran'
  | 'bca' | 'gopay' | 'bri' | 'dana' | 'mandiri' | 'bni' | 'ovo';

export interface Msg {
  id: string;
  side: 'in' | 'out';
  kind: 'text' | 'photo' | 'voice' | 'call' | 'sticker' | 'location';
  text: string;
  time: string;
  image?: string;
  dur?: string;
  status?: 'sent' | 'delivered' | 'read';
  reaction?: string;
  callType?: 'incoming' | 'outgoing' | 'missed';
}

export interface Cmt {
  id: string;
  name: string;
  avatar?: string;
  text: string;
  time: string;
  likes: number;
  liked?: boolean;
  verified?: boolean;
  creator?: boolean;
  replies?: Cmt[];
}

/** Notifikasi lock screen dari platform lain (mis. Instagram di lock screen WhatsApp) */
export interface LockNotif {
  id: string;
  platform: string;   // PlatformId — ikon & nama app di notifikasi
  name: string;       // pengirim
  text: string;
  time: string;
  avatar?: string;
}

export interface InboxItem {
  id: string;
  name: string;
  avatar?: string;
  preview: string;
  time: string;
  unread?: number;
  online?: boolean;
  verified?: boolean;
  muted?: boolean;
}

export interface Notif {
  id: string;
  name: string;
  avatar?: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'gift';
  text: string;
  time: string;
  unread?: boolean;
}

export interface FeedItem {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  text: string;
  image?: string;
  likes: number;
  comments: number;
  time: string;
  verified?: boolean;
  location?: string;
}

export interface StoryItem { id: string; photo?: string; caption?: string; time?: string; music?: string }

export interface Scene {
  format: FormatId;
  platform: PlatformId;
  title: string;
  contact: { name: string; handle: string; avatar?: string; verified: boolean; sub: string };
  me: { name: string; handle: string; avatar?: string };
  messages: Msg[];
  post: {
    text: string; image?: string; likes: number; comments: number; shares: number; saves: number;
    time: string; location: string; music: string; views: number; ratio: 'square' | 'portrait' | 'landscape';
    caption: string; verified: boolean;
    /** utasan X: bagian lanjutan (thread) di bawah post utama */
    thread?: string[];
  };
  story: {
    photo?: string; caption: string; music: string; time: string; progress: number; sub?: string;
    /** beberapa story berurutan (bisa digeser di layar) — jika kosong pakai photo/caption tunggal */
    stories?: StoryItem[];
    /** Foto/caption/waktu story tiap template (platform) — tidak bocor antar platform. */
    perPlatform?: Partial<Record<PlatformId, Partial<StoryItem> & { sub?: string }>>;
  };
  comments: Cmt[];
  profile: {
    name: string; handle: string; bio: string; avatar?: string; banner?: string;
    posts: number; followers: string; following: string; verified: boolean; link: string;
    /** akun X private — ikon gembok di sebelah nama/handle */
    isPrivate?: boolean;
    highlights: { id: string; name: string; image?: string }[];
    grid: string[];
  };
  inbox: InboxItem[];
  calls: { id: string; name: string; avatar?: string; dir: 'incoming' | 'outgoing' | 'missed'; video: boolean; time: string; dur: string }[];
  contacts: { id: string; name: string; phone: string; avatar?: string; about: string }[];
  notifications: Notif[];
  feed: FeedItem[];
  /** Live stream (TikTok / Instagram): penonton, komentar bertumpuk, hadiah */
  live: {
    hostName: string; hostHandle: string; hostAvatar?: string; photo?: string;
    viewers: string; duration: string; likes: number; title: string;
    comments: { id: string; name: string; text: string; joined?: boolean; gift?: string; avatar?: string }[];
    topViewerAvatar?: string;
    topViewer?: string; topGift?: string; muted?: boolean;
  };
  screens: { kind: 'lock' | 'home'; clock: string; date: string; wallpaper?: string; apps: string[]; notifs: LockNotif[]; widgets: string[] };
  display: {
    outColor: string; inColor: string; wallpaper?: string;
    dark: boolean; showColors: boolean; fontSize: number; bubbleRadius: number; wallpaperDim: number;
    /** wallpaper, warna, ukuran font per platform — pindah platform tidak menimpa milik platform lain */
    perPlatform?: Partial<Record<PlatformId, {
      wallpaper?: string; outColor: string; inColor: string; showColors: boolean;
      fontSize: number; bubbleRadius: number; wallpaperDim: number; dark?: boolean;
    }>>;
    /** tampilan per format (mis. story selalu gelap, feed IG terang) — tidak disamakan semua */
    perFormat?: Partial<Record<FormatId, {
      outColor: string; inColor: string; showColors: boolean;
      fontSize: number; bubbleRadius: number; wallpaperDim: number; dark: boolean;
    }>>;
  };
  status: {
    clock: string; battery: number; carrier: string;
    network: '5G' | 'LTE' | '4G' | 'Wi-Fi' | 'E'; wifi: boolean; show: boolean; signal: number;
  };
  device: { kind: 'iphone' | 'android'; model: string };
  /** teks pembatas tanggal di chat TikTok ("Today 9:41 AM") */
  timeline?: string;
  /** placeholder composer (diedit langsung di layar) */
  composerText?: string;
  /** angka komentar yang ditampilkan di header Comments */
  commentsCount?: number;
  /** layar VC WhatsApp: 2 gambar (orang di seberang + kamera sendiri) */
  videoCall: { otherPhoto?: string; myPhoto?: string; duration: string; encrypted: boolean; show: boolean };
  /** format Email (Gmail / Apple Mail / Outlook / Redacted) */
  email: { from: string; fromHandle: string; to: string; subject: string; body: string; time: string; attachment?: string };
  /** format Block / Suspension (halaman peringatan akun) */
  notice: { title: string; body: string; button: string };
  /** format Match (Tinder) */
  /** format Channel Telegram: nama channel, subscriber, postingan */
  channel: { name: string; subscribers: string; bio: string; posts: { id: string; text: string; image?: string; time: string; views: string; reactions: string }[] };
  /** Spotify: playlist & blend */
  spotify: {
    playlistName: string; playlistDesc: string; playlistCreator: string; playlistCover?: string;
    songs: { id: string; title: string; artist: string; album?: string; dur: string }[];
    blendName: string; blendWith: string; blendCover?: string;
  };
  /** pengaturan widget home screen iOS */
  widget: {
    weatherCity: string; weatherTemp: string; weatherCond: string; weatherHiLo: string;
    calendarTop: string; calendarDay: string; calendarEvent1: string; calendarEvent2: string;
    clockCity: string;
    batteryPct: string; batteryDevice: string; batteryOther: string;
    musicTitle: string; musicArtist: string; musicCover?: string; musicProgress: string;
  };
  /** BeReal — dua foto (belakang besar + depan kecil) */
  bereal: { photo?: string; photoFront?: string; caption: string; countdown: string; name: string; location: string };
  /** Saldo — layar saldo bank / e-wallet (hanya angka saldo yang diubah) */
  saldo: { amount: string; name: string; account: string; holder: string };
  /** Berita — TV live, breaking news, koran */
  news: {
    badge: string; channel: string; headline: string; text: string; time: string; image?: string;
    title: string; body: string; button: string; handle: string; masthead: string; columns: string;
  };
}

export const uid = () => Math.random().toString(36).slice(2, 9);

/* ------------------------------------------------------------------ */
/* Tema per platform                                                   */
/* ------------------------------------------------------------------ */

export interface Theme {
  id: PlatformId;
  name: string;
  brand: string;
  dark: boolean;            // default gelap untuk format selain chat
  chatBg: string; chatBgDark: string;
  headerBg: string; headerBgDark: string;
  headerText: string; headerTextDark: string;
  accent: string;           // aksen ikon / link
  inBg: string; inText: string; inBgDark: string; inTextDark: string;
  outBg: string; outText: string; outBgDark: string; outTextDark: string;
  tick: string;
  radius: number;
  tail: boolean;
  headerStyle: 'ios' | 'center' | 'x' | 'discord' | 'android';
  ticks: boolean;
  font?: string;
}

const T = (t: Partial<Theme> & { id: PlatformId; name: string; brand: string }): Theme => ({
  dark: false,
  chatBg: '#ffffff', chatBgDark: '#000000',
  headerBg: '#ffffff', headerBgDark: '#111111',
  headerText: '#111111', headerTextDark: '#ffffff',
  accent: '#007aff',
  inBg: '#efefef', inText: '#111111', inBgDark: '#262626', inTextDark: '#ffffff',
  outBg: '#007aff', outText: '#ffffff', outBgDark: '#007aff', outTextDark: '#ffffff',
  tick: '#53bdeb', radius: 18, tail: false, headerStyle: 'ios', ticks: false,
  ...t,
});

export const THEMES: Record<PlatformId, Theme> = {
  whatsapp: T({
    id: 'whatsapp', name: 'WhatsApp', brand: '#25d366', accent: '#007aff', tail: true, radius: 16, ticks: true,
    chatBg: '#efe7dd', chatBgDark: '#0b141a', headerBg: '#f7f7f7', headerBgDark: '#1f2c33',
    headerText: '#111111', headerTextDark: '#e9edef',
    inBg: '#ffffff', inText: '#111111', inBgDark: '#202c33', inTextDark: '#e9edef',
    outBg: '#d9fdd3', outText: '#111111', outBgDark: '#005c4b', outTextDark: '#e9edef', tick: '#53bdeb',
  }),
  imessage: T({
    id: 'imessage', name: 'iMessage', brand: '#34c759', accent: '#0b84ff', radius: 19, headerStyle: 'center',
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#f9f9f9', headerBgDark: '#1c1c1e',
    inBg: '#e9e9eb', inText: '#111111', inBgDark: '#26252a', inTextDark: '#ffffff',
    outBg: '#0b84ff', outText: '#ffffff', outBgDark: '#0b84ff', outTextDark: '#ffffff',
  }),
  instagram: T({
    id: 'instagram', name: 'Instagram', brand: '#e1306c', accent: '#3797f0', radius: 20,
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#ffffff', headerBgDark: '#000000',
    inBg: '#efefef', inText: '#111111', inBgDark: '#262626', inTextDark: '#ffffff',
    outBg: 'linear-gradient(135deg,#8a3ab9 0%,#c13584 45%,#4a5df9 100%)', outText: '#ffffff',
    outBgDark: 'linear-gradient(135deg,#8a3ab9 0%,#c13584 45%,#4a5df9 100%)', outTextDark: '#ffffff',
  }),
  tiktok: T({
    id: 'tiktok', name: 'TikTok', brand: '#fe2c55', dark: true, accent: '#fe2c55', radius: 18,
    chatBg: '#f9f7fa', chatBgDark: '#121212', headerBg: '#f9f7fa', headerBgDark: '#121212',
    headerText: '#161823', headerTextDark: '#ffffff',
    inBg: '#ffffff', inText: '#161823', inBgDark: '#2f2f2f', inTextDark: '#ffffff',
    outBg: '#00aed0', outText: '#ffffff', outBgDark: '#00aed0', outTextDark: '#ffffff',
  }),
  messenger: T({
    id: 'messenger', name: 'Messenger', brand: '#0084ff', accent: '#0084ff', radius: 19,
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#ffffff', headerBgDark: '#242526',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#f0f2f5', inText: '#111111', inBgDark: '#3e4042', inTextDark: '#ffffff',
    outBg: 'linear-gradient(135deg,#00b2ff,#006aff)', outText: '#ffffff',
    outBgDark: 'linear-gradient(135deg,#00b2ff,#006aff)', outTextDark: '#ffffff',
  }),
  x: T({
    id: 'x', name: 'X', brand: '#000000', accent: '#1d9bf0', radius: 18, headerStyle: 'x',
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#ffffff', headerBgDark: '#000000',
    headerText: '#0f1419', headerTextDark: '#e7e9ea',
    inBg: '#eff3f4', inText: '#0f1419', inBgDark: '#2f3336', inTextDark: '#e7e9ea',
    outBg: '#1d9bf0', outText: '#ffffff', outBgDark: '#1d9bf0', outTextDark: '#ffffff',
  }),
  telegram: T({
    id: 'telegram', name: 'Telegram', brand: '#229ed9', accent: '#3390ec', tail: true, radius: 16,
    chatBg: '#d9e7f2', chatBgDark: '#0e1621', headerBg: '#ffffff', headerBgDark: '#17212b',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#ffffff', inText: '#111111', inBgDark: '#182533', inTextDark: '#ffffff',
    outBg: '#eeffde', outText: '#111111', outBgDark: '#2b5278', outTextDark: '#ffffff',
  }),
  discord: T({
    id: 'discord', name: 'Discord', brand: '#5865f2', dark: true, accent: '#5865f2', radius: 9, headerStyle: 'discord',
    chatBg: '#313338', chatBgDark: '#313338', headerBg: '#313338', headerBgDark: '#313338',
    headerText: '#f2f3f5', headerTextDark: '#f2f3f5',
    inBg: '#2b2d31', inText: '#dbdee1', inBgDark: '#2b2d31', inTextDark: '#dbdee1',
    outBg: '#5865f2', outText: '#ffffff', outBgDark: '#5865f2', outTextDark: '#ffffff',
  }),
  facebook: T({
    id: 'facebook', name: 'Facebook', brand: '#1877f2', accent: '#1877f2', radius: 19,
    chatBg: '#ffffff', chatBgDark: '#18191a', headerBg: '#ffffff', headerBgDark: '#242526',
    headerText: '#111111', headerTextDark: '#e4e6eb',
    inBg: '#f0f2f5', inText: '#111111', inBgDark: '#3a3b3c', inTextDark: '#e4e6eb',
    outBg: '#0084ff', outText: '#ffffff', outBgDark: '#0084ff', outTextDark: '#ffffff',
  }),
  snapchat: T({
    id: 'snapchat', name: 'Snapchat', brand: '#fffc00', accent: '#0fadff', radius: 20,
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#ffffff', headerBgDark: '#111111',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#f1f1f1', inText: '#111111', inBgDark: '#262626', inTextDark: '#ffffff',
    outBg: '#0fadff', outText: '#ffffff', outBgDark: '#0fadff', outTextDark: '#ffffff',
  }),
  youtube: T({
    id: 'youtube', name: 'YouTube', brand: '#ff0000', accent: '#065fd4', radius: 16,
    chatBg: '#ffffff', chatBgDark: '#0f0f0f', headerBg: '#ffffff', headerBgDark: '#0f0f0f',
    headerText: '#0f0f0f', headerTextDark: '#f1f1f1',
    inBg: '#f2f2f2', inText: '#0f0f0f', inBgDark: '#272727', inTextDark: '#f1f1f1',
    outBg: '#065fd4', outText: '#ffffff', outBgDark: '#3ea6ff', outTextDark: '#0f0f0f',
  }),
  linkedin: T({
    id: 'linkedin', name: 'LinkedIn', brand: '#0a66c2', accent: '#0a66c2', radius: 14,
    chatBg: '#f4f2ee', chatBgDark: '#1b1f23', headerBg: '#ffffff', headerBgDark: '#1d2226',
    headerText: '#1d2226', headerTextDark: '#ffffff',
    inBg: '#ffffff', inText: '#1d2226', inBgDark: '#2c3338', inTextDark: '#ffffff',
    outBg: '#0a66c2', outText: '#ffffff', outBgDark: '#0a66c2', outTextDark: '#ffffff',
  }),
  spotify: T({
    id: 'spotify', name: 'Spotify', brand: '#1db954', dark: true, accent: '#1db954', radius: 18,
    chatBg: '#121212', chatBgDark: '#121212', headerBg: '#121212', headerBgDark: '#121212',
    headerText: '#ffffff', headerTextDark: '#ffffff',
    inBg: '#282828', inText: '#ffffff', inBgDark: '#282828', inTextDark: '#ffffff',
    outBg: '#1ed760', outText: '#000000', outBgDark: '#1ed760', outTextDark: '#000000',
  }),
  line: T({
    id: 'line', name: 'LINE', brand: '#06c755', accent: '#06c755', radius: 18,
    chatBg: '#e9edf2', chatBgDark: '#111111', headerBg: '#06c755', headerBgDark: '#111111',
    headerText: '#ffffff', headerTextDark: '#ffffff',
    inBg: '#ffffff', inText: '#111111', inBgDark: '#2a2a2a', inTextDark: '#ffffff',
    outBg: '#06c755', outText: '#ffffff', outBgDark: '#06c755', outTextDark: '#ffffff',
  }),
  pinterest: T({
    id: 'pinterest', name: 'Pinterest', brand: '#e60023', accent: '#e60023', radius: 16,
    chatBg: '#ffffff', chatBgDark: '#111111', headerBg: '#ffffff', headerBgDark: '#111111',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#efefef', inText: '#111111', inBgDark: '#262626', inTextDark: '#ffffff',
    outBg: '#e60023', outText: '#ffffff', outBgDark: '#e60023', outTextDark: '#ffffff',
  }),
  lockscreen: T({
    id: 'lockscreen', name: 'Lockscreen iOS', brand: '#1c1c1e', dark: true, accent: '#ffffff', radius: 18,
    chatBg: '#000000', chatBgDark: '#000000', headerBg: '#000000', headerBgDark: '#000000',
    headerText: '#ffffff', headerTextDark: '#ffffff',
    inBg: 'rgba(255,255,255,.18)', inText: '#ffffff', inBgDark: 'rgba(255,255,255,.18)', inTextDark: '#ffffff',
    outBg: 'rgba(255,255,255,.28)', outText: '#ffffff', outBgDark: 'rgba(255,255,255,.28)', outTextDark: '#ffffff',
  }),
  gmail: T({
    id: 'gmail', name: 'Gmail', brand: '#ea4335', accent: '#1a73e8', radius: 14,
    chatBg: '#ffffff', chatBgDark: '#1f1f1f', headerBg: '#ffffff', headerBgDark: '#1f1f1f',
    headerText: '#1f1f1f', headerTextDark: '#e3e3e3',
    inBg: '#f1f3f4', inText: '#1f1f1f', inBgDark: '#2c2c2c', inTextDark: '#e3e3e3',
    outBg: '#1a73e8', outText: '#ffffff', outBgDark: '#1a73e8', outTextDark: '#ffffff',
  }),
  apple_mail: T({
    id: 'apple_mail', name: 'Apple Mail', brand: '#1e88ff', accent: '#007aff', radius: 16,
    chatBg: '#ffffff', chatBgDark: '#000000', headerBg: '#f2f2f7', headerBgDark: '#1c1c1e',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#f2f2f7', inText: '#111111', inBgDark: '#262629', inTextDark: '#ffffff',
    outBg: '#007aff', outText: '#ffffff', outBgDark: '#0a84ff', outTextDark: '#ffffff',
  }),
  ios_old: T({
    id: 'ios_old', name: 'iOS 6 (Classic)', brand: '#34c759', accent: '#007aff', radius: 16, tail: true,
    chatBg: '#f0f0f0', chatBgDark: '#000000', headerBg: 'linear-gradient(#6d94c9,#3f6aa6)', headerBgDark: '#1c1c1e',
    headerText: '#ffffff', headerTextDark: '#ffffff',
    inBg: '#ffffff', inText: '#111111', inBgDark: '#26252a', inTextDark: '#ffffff',
    outBg: '#8fdc6b', outText: '#111111', outBgDark: '#34c759', outTextDark: '#111111',
  }),
  bereal: T({
    id: 'bereal', name: 'BeReal', brand: '#000000', dark: true, accent: '#ffffff', radius: 18,
    chatBg: '#000000', chatBgDark: '#000000', headerBg: '#000000', headerBgDark: '#000000',
    headerText: '#ffffff', headerTextDark: '#ffffff',
    inBg: 'rgba(255,255,255,.16)', inText: '#ffffff', inBgDark: 'rgba(255,255,255,.16)', inTextDark: '#ffffff',
    outBg: '#ffffff', outText: '#111111', outBgDark: '#ffffff', outTextDark: '#111111',
  }),
  saldo: T({
    id: 'saldo', name: 'Saldo', brand: '#0060af', accent: '#0060af', radius: 18,
    chatBg: '#f4f6fa', chatBgDark: '#0c1118', headerBg: '#ffffff', headerBgDark: '#11161d',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#eef1f6', inText: '#111111', inBgDark: '#1c2430', inTextDark: '#ffffff',
    outBg: '#0060af', outText: '#ffffff', outBgDark: '#0060af', outTextDark: '#ffffff',
  }),
  berita: T({
    id: 'berita', name: 'Berita', brand: '#c8102e', accent: '#c8102e', radius: 18,
    chatBg: '#ffffff', chatBgDark: '#0b0b0b', headerBg: '#ffffff', headerBgDark: '#111111',
    headerText: '#111111', headerTextDark: '#ffffff',
    inBg: '#f1f1f1', inText: '#111111', inBgDark: '#262626', inTextDark: '#ffffff',
    outBg: '#c8102e', outText: '#ffffff', outBgDark: '#c8102e', outTextDark: '#ffffff',
  }),
};

export const PLATFORMS: { id: PlatformId; name: string; short: string; color: string }[] = [
  { id: 'whatsapp', name: 'WhatsApp', short: 'WA', color: '#25d366' },
  { id: 'imessage', name: 'iMessage', short: 'iM', color: '#34c759' },
  { id: 'instagram', name: 'Instagram', short: 'IG', color: '#e1306c' },
  { id: 'tiktok', name: 'TikTok', short: 'TT', color: '#111111' },
  { id: 'messenger', name: 'Messenger', short: 'MS', color: '#0084ff' },
  { id: 'x', name: 'X', short: 'X', color: '#0f1419' },
  { id: 'facebook', name: 'Facebook', short: 'FB', color: '#1877f2' },
  { id: 'telegram', name: 'Telegram', short: 'TG', color: '#229ed9' },
  { id: 'snapchat', name: 'Snapchat', short: 'SC', color: '#fffc00' },
  { id: 'youtube', name: 'YouTube', short: 'YT', color: '#ff0000' },
  { id: 'discord', name: 'Discord', short: 'DC', color: '#5865f2' },
  { id: 'linkedin', name: 'LinkedIn', short: 'LI', color: '#0a66c2' },
  { id: 'line', name: 'LINE', short: 'LN', color: '#06c755' },
  { id: 'gmail', name: 'Gmail', short: 'GM', color: '#ea4335' },
  { id: 'apple_mail', name: 'Apple Mail', short: 'AM', color: '#1e88ff' },
  { id: 'ios_old', name: 'iOS 6 (Classic)', short: 'I6', color: '#34c759' },
  { id: 'spotify', name: 'Spotify', short: 'SP', color: '#1db954' },
  { id: 'pinterest', name: 'Pinterest', short: 'PT', color: '#e60023' },
  { id: 'lockscreen', name: 'iOS Lock & Home', short: 'iOS', color: '#1c1c1e' },
  { id: 'bereal', name: 'BeReal', short: 'BR', color: '#000000' },
  { id: 'saldo', name: 'Saldo', short: 'IDR', color: '#0060af' },
  { id: 'berita', name: 'Berita', short: 'TV', color: '#c8102e' },
];

/**
 * Format yang tersedia per platform — mengikuti registry thefake.design
 * (mode per platform persis seperti situs aslinya).
 */
export const FORMATS_BY_PLATFORM: Record<PlatformId, FormatId[]> = {
  whatsapp: ['chat', 'calls', 'story', 'profile', 'inbox'],
  imessage: ['chat', 'calls', 'inbox'],
  instagram: ['chat', 'calls', 'post', 'feed', 'story', 'comments', 'profile', 'inbox', 'activity', 'live'],
  tiktok: ['post', 'chat', 'story', 'comments', 'replyChain', 'profile', 'inbox', 'activity', 'live'],
  youtube: ['post', 'comments', 'profile'],
  messenger: ['chat', 'calls', 'inbox'],
  telegram: ['chat', 'inbox', 'channel', 'profile', 'calls'],
  line: ['chat', 'calls', 'profile'],
  snapchat: ['chat', 'calls', 'story', 'profile'],
  ios_old: ['chat'],
  x: ['chat', 'post', 'comments', 'block', 'suspension', 'replyChain', 'profile', 'activity'],
  facebook: ['post', 'feed', 'comments', 'profile', 'activity'],
  discord: ['chat', 'calls', 'profile'],
  linkedin: ['chat', 'post', 'comments'],
  apple_mail: ['email'],
  gmail: ['email'],
  spotify: ['profile', 'playlist', 'blend'],
  pinterest: ['comments', 'feed', 'profile'],
  lockscreen: ['screens'],
  bereal: ['post', 'capture'],
  saldo: ['bca', 'gopay', 'bri', 'dana', 'mandiri', 'bni', 'ovo'],
  berita: ['tv', 'breaking', 'koran'],
};

/** Nama format yang mengikuti istilah aplikasi aslinya (mis. WhatsApp = Status, bukan Story). */
export const FORMAT_NAME_OVERRIDE: Partial<Record<PlatformId, Partial<Record<FormatId, string>>>> = {
  whatsapp: { story: 'Status', calls: 'Call', group: 'Group chat' },
  imessage: { inbox: 'Messages' },
  telegram: { story: 'Stories', inbox: 'Chats', channel: 'Channel' },
  snapchat: { story: 'Story', inbox: 'Chat' },
  linkedin: { inbox: 'Messaging' },
  tiktok: { comments: 'Comments', replyChain: 'Reply Chain' },
  bereal: { capture: 'Kamera', post: 'Post' },
  saldo: { bca: 'BCA', gopay: 'GoPay', bri: 'BRI', dana: 'DANA', mandiri: 'Mandiri', bni: 'BNI', ovo: 'OVO' },
  berita: { tv: 'TV Live', breaking: 'Breaking News', koran: 'Koran' },
};

export function formatName(platform: PlatformId, f: FormatId): string {
  const base = FORMATS.find((x) => x.id === f)?.name ?? f;
  return FORMAT_NAME_OVERRIDE[platform]?.[f] ?? base;
}

/** Format yang memakai gelembung chat (warna bubble, wallpaper, radius, font). */
export const BUBBLE_FORMATS: FormatId[] = ['chat', 'group'];

/** Default gelap/terang per platform+format — tidak disamakan semua. */
export function defaultDark(platform: PlatformId, format: FormatId): boolean {
  if (format === 'story' || format === 'screens' || format === 'live' || format === 'videoCall' || format === 'calls' || format === 'capture' || format === 'tv') return true;
  return THEMES[platform].dark;
}

/** Kontrol Display yang relevan untuk platform+format tertentu. */
export function displayNeeds(_platform: PlatformId, format: FormatId) {
  const chat = BUBBLE_FORMATS.includes(format);
  const alwaysDark = format === 'story' || format === 'screens' || format === 'live' || format === 'videoCall' || format === 'calls' || format === 'capture' || format === 'tv';
  return {
    dark: !alwaysDark,
    bubbles: chat,
    wallpaper: chat,
    fontSize: chat || format === 'comments',
    radius: chat,
  };
}

export const FORMATS: { id: FormatId; name: string; desc: string }[] = [
  { id: 'chat', name: 'Chat', desc: 'Direct messages & group chats' },
  { id: 'group', name: 'Group chat', desc: 'Group conversation with sender names' },
  { id: 'comments', name: 'Comments', desc: 'Comment threads with replies' },
  { id: 'replyChain', name: 'Reply Chain', desc: 'Comment with nested replies (TikTok)' },
  { id: 'live', name: 'Live', desc: 'Live stream with viewers, chat & gifts' },
  { id: 'screens', name: 'Screens', desc: 'Lock screen & incoming notifications' },
  { id: 'calls', name: 'Call', desc: 'Incoming call screen' },
  { id: 'videoCall', name: 'Video call', desc: 'Full-screen video call with picture-in-picture' },
  { id: 'story', name: 'Story', desc: 'Full-screen story & status' },
  { id: 'post', name: 'Post', desc: 'Single social post mockup' },
  { id: 'feed', name: 'Feed', desc: 'Home feed with multiple posts' },
  { id: 'activity', name: 'Activity', desc: 'Notifications & activity list' },
  { id: 'inbox', name: 'Inbox', desc: 'Chat list / inbox overview' },
  { id: 'contacts', name: 'Contacts', desc: 'Contact list with avatars and numbers' },
  { id: 'profile', name: 'Profile', desc: 'Profile page with stats & grid' },
  { id: 'aiChat', name: 'AI Chat', desc: 'Chat with an AI assistant' },
  { id: 'email', name: 'Email', desc: 'Inbox / email thread mockup' },
  { id: 'block', name: 'Block', desc: 'Blocked account notice' },
  { id: 'suspension', name: 'Suspension', desc: 'Account suspended notice' },
  { id: 'channel', name: 'Channel', desc: 'Broadcast channel feed (Telegram)' },
  { id: 'playlist', name: 'Playlist', desc: 'Spotify playlist page with cover & track list' },
  { id: 'blend', name: 'Blend', desc: 'Spotify Blend — dua teman, satu playlist' },
  /* BeReal, Saldo, Berita */
  { id: 'capture', name: 'Kamera', desc: 'Layar kamera BeReal — timer, foto besar + kecil' },
  { id: 'tv', name: 'TV Live', desc: 'Siaran berita TV: badge LIVE NEWS + banner bawah' },
  { id: 'breaking', name: 'Breaking News', desc: 'Kartu berita Breaking News untuk sosmed' },
  { id: 'koran', name: 'Koran', desc: 'Halaman koran THE DAILY NEWS' },
  { id: 'bca', name: 'BCA', desc: 'Layar saldo myBCA — kartu rekening & saldo' },
  { id: 'gopay', name: 'GoPay', desc: 'Layar saldo GoPay — kartu GoPay Coin & saldo' },
  { id: 'bri', name: 'BRI', desc: 'Layar saldo BRImo' },
  { id: 'dana', name: 'DANA', desc: 'Layar saldo DANA' },
  { id: 'mandiri', name: 'Mandiri', desc: 'Layar saldo Livin\' by Mandiri' },
  { id: 'bni', name: 'BNI', desc: 'Layar saldo wonder by BNI' },
  { id: 'ovo', name: 'OVO', desc: 'Layar saldo OVO' },
];

/* ------------------------------------------------------------------ */
/* Default per format                                                  */
/* ------------------------------------------------------------------ */

const nowTime = () => '09:41';

export function defaultScene(format: FormatId = 'chat', platform: PlatformId = 'whatsapp'): Scene {
  return {
    format, platform, title: 'Untitled',
    contact: { name: 'Alena Amora', handle: '@alena.amora', verified: false, sub: 'online' },
    me: { name: 'Me', handle: '@me' },
    messages: [
      { id: uid(), side: 'in', kind: 'text', text: 'Did it work?', time: nowTime() },
      { id: uid(), side: 'out', kind: 'voice', text: 'Voice note', time: nowTime(), dur: '0:03', status: 'read' },
      { id: uid(), side: 'out', kind: 'text', text: 'Wait it actually worked!', time: nowTime(), status: 'read' },
      { id: uid(), side: 'in', kind: 'text', text: 'Send me the link, I need to see this.', time: nowTime() },
    ],
    post: {
      text: 'Golden hour on set today. The light was doing all the work.\n\nShot on a quiet street, one reflector, zero crew.',
      likes: 1284, comments: 96, shares: 34, saves: 210, time: '2h', location: 'Lisbon, Portugal',
      music: 'Slow Motion — Original audio', views: 24800, ratio: 'square', caption: '', verified: false,
    },
    story: {
      caption: 'Behind the scenes, take 3.', music: 'Slow Motion — Chase Atlantique', time: '3h', progress: 2, sub: 'version 3. obviously.',
      stories: [],
    },
    comments: [
      { id: uid(), name: 'Alena Amora', text: 'The timing on the second line is perfect.', time: '2h', likes: 342, verified: true, creator: true,
        replies: [{ id: uid(), name: 'Jonas Keller', text: 'Came here to say this.', time: '1h', likes: 48 }] },
      { id: uid(), name: 'Jonas Keller', text: 'No way this is a mockup, the header looks 1:1.', time: '2h', likes: 118 },
      { id: uid(), name: 'Priya Nair', text: 'Please drop the template, I need this for my edit.', time: '1h', likes: 76 },
      { id: uid(), name: 'Theo Laurent', text: 'The read receipts got me. Detail is unreal.', time: '48m', likes: 31 },
      { id: uid(), name: 'Amara Okafor', text: 'Saved. Going to use this for a skit.', time: '22m', likes: 12 },
    ],
    profile: {
      name: 'Alena Amora', handle: '@alena.amora', bio: 'Director & editor.\nMaking small films about ordinary days.',
      posts: 128, followers: '24.8K', following: '312', verified: true, link: 'alenaamora.film',
      highlights: [
        { id: uid(), name: 'New' }, { id: uid(), name: 'Travel' }, { id: uid(), name: 'BTS' },
      ],
      grid: Array.from({ length: 12 }, () => ''),
    },
    inbox: [
      { id: uid(), name: 'Alena Amora', preview: 'Send me the link, I need to see this.', time: '09:41', unread: 2, online: true },
      { id: uid(), name: 'Design Crew', preview: 'Jonas: final cut is uploading now', time: '09:12', unread: 5 },
      { id: uid(), name: 'Priya Nair', preview: 'Voice note (0:14)', time: 'Yesterday', online: true },
      { id: uid(), name: 'Theo Laurent', preview: 'You: it actually worked!', time: 'Yesterday' },
      { id: uid(), name: 'Amara Okafor', preview: 'Photo', time: 'Tuesday' },
      { id: uid(), name: 'Production', preview: 'Call starts in 10 minutes', time: 'Monday', muted: true },
    ],
    calls: [
      { id: uid(), name: 'Alena Amora', dir: 'outgoing', video: true, time: 'Today, 09:12', dur: '12:04' },
      { id: uid(), name: 'Alena Amora', dir: 'incoming', video: true, time: 'Yesterday, 21:40', dur: '4:38' },
      { id: uid(), name: 'Design Crew', dir: 'missed', video: false, time: 'Yesterday, 18:02', dur: 'Missed' },
      { id: uid(), name: 'Jonas Keller', dir: 'outgoing', video: true, time: 'Monday, 14:20', dur: '26:11' },
      { id: uid(), name: 'Priya Nair', dir: 'incoming', video: false, time: 'Monday, 10:05', dur: '1:52' },
    ],
    contacts: [
      { id: uid(), name: 'Alena Amora', phone: '+62 812-3456-7890', about: 'Available' },
      { id: uid(), name: 'Jonas Keller', phone: '+49 151 2345 6789', about: 'Busy editing' },
      { id: uid(), name: 'Priya Nair', phone: '+91 98765 43210', about: 'Hey there! I am using WhatsApp.' },
      { id: uid(), name: 'Theo Laurent', phone: '+33 6 12 34 56 78', about: 'On set' },
      { id: uid(), name: 'Amara Okafor', phone: '+234 803 123 4567', about: 'Can’t talk right now' },
      { id: uid(), name: 'Design Crew', phone: 'Group · 6 participants', about: '' },
    ],
    notifications: [
      { id: uid(), name: 'Alena Amora', type: 'like', text: 'liked your post.', time: '2h', unread: true },
      { id: uid(), name: 'Jonas Keller', type: 'comment', text: 'commented: "No way this is a mockup"', time: '3h', unread: true },
      { id: uid(), name: 'Priya Nair', type: 'follow', text: 'started following you.', time: '5h' },
      { id: uid(), name: 'Theo Laurent', type: 'mention', text: 'mentioned you in a comment.', time: '1d' },
      { id: uid(), name: 'Amara Okafor', type: 'like', text: 'and 128 others liked your photo.', time: '2d' },
      { id: uid(), name: 'Design Crew', type: 'comment', text: 'replied to your comment.', time: '3d' },
    ],
    feed: [
      { id: uid(), name: 'Alena Amora', handle: 'alena.amora', text: 'Golden hour on set today. One reflector, zero crew.', likes: 1284, comments: 96, time: '2h', verified: true, location: 'Lisbon, Portugal' },
      { id: uid(), name: 'Jonas Keller', handle: 'jonas.frames', text: 'Trying a new grade on this sequence. Warm shadows, cold highlights.', likes: 642, comments: 41, time: '5h' },
      { id: uid(), name: 'Priya Nair', handle: 'priya.cuts', text: 'Weekend project: rebuilt my whole timeline preset from scratch.', likes: 318, comments: 27, time: '8h' },
    ],
    live: {
      hostName: 'Alena Amora', hostHandle: '@alena.amora', viewers: '12.4K', duration: '24:08',
      likes: 48200, title: 'editing the new preset live ✨',
      comments: [
        { id: uid(), name: 'jonas.k', text: 'the transition at 0:14 🔥' },
        { id: uid(), name: 'priya', text: 'just joined!', joined: true },
        { id: uid(), name: 'theo.l', text: 'sent Rose ×3', gift: 'Rose' },
        { id: uid(), name: 'amara.o', text: 'what preset is that?' },
        { id: uid(), name: 'sasha.edits', text: 'sent Galaxy ×1', gift: 'Galaxy' },
        { id: uid(), name: 'kim_daily', text: 'obsessed with the grade' },
      ],
      topViewer: 'sasha.edits', topGift: 'Galaxy',
    },
    screens: { kind: 'lock', clock: '9:41', date: 'Tuesday, December 24', apps: ['FaceTime', 'Calendar', 'Photos', 'Camera', 'Mail', 'Notes', 'Reminders', 'Clock', 'Weather', 'Maps', 'Settings', 'App Store', 'Health', 'Wallet', 'Files', 'Calculator'], notifs: [
      { id: uid(), platform: 'instagram', name: 'Instagram', text: 'priya.n liked your story', time: '2m' },
      { id: uid(), platform: 'telegram', name: 'Design Crew', text: 'Jonas: final cut is uploading now', time: '9m' },
    ], widgets: ['weather', 'calendar', 'clock'] },
    display: { outColor: '', inColor: '', dark: false, showColors: true, fontSize: 15, bubbleRadius: 0, wallpaperDim: 28, perPlatform: {} },
    status: { clock: '09:41', battery: 82, carrier: 'Carrier', network: '5G', wifi: true, show: true, signal: 4 },
    device: { kind: 'iphone', model: 'iPhone 16 Pro' },
    videoCall: { duration: '00:42', encrypted: true, show: true },
    email: {
      from: 'Alena Amora', fromHandle: 'alena@studio.film', to: 'me@studio.film',
      subject: 'Final cut — delivery notes',
      body: 'Hi,\n\nThe final cut is uploaded and ready for review. I kept the slower opening and trimmed the transition at 0:14 like we discussed.\n\nLet me know if anything needs another pass.\n\nBest,\nAlena',
      time: '9:41 AM',
    },
    notice: { title: 'Account suspended', body: 'Your account is temporarily suspended because we detected unusual activity. Please verify your identity to restore access.', button: 'Learn more' },
    channel: {
      name: 'Studio Notes', subscribers: '12.4K subscribers', bio: 'Daily drops, behind the scenes and preset releases.',
      posts: [
        { id: uid(), text: 'New preset pack is live — 12 LUTs for golden hour footage. Download in the pinned post.', time: '9:41 AM', views: '4.2K', reactions: '❤️ 312' },
        { id: uid(), text: 'Tomorrow: live breakdown of the edit that blew up last week.', time: 'Yesterday', views: '3.1K', reactions: '🔥 148' },
      ],
    },
    spotify: {
      playlistName: 'Golden Hour Mix', playlistDesc: 'Lagu-lagu buat ngedit sampai pagi.',
      playlistCreator: 'Alena Amora',
      songs: [
        { id: uid(), title: 'Golden Hour', artist: 'JVKE', album: 'Golden Hour', dur: '3:29' },
        { id: uid(), title: 'Slow Motion', artist: 'Chase Atlantique', album: 'Slow Motion', dur: '2:58' },
        { id: uid(), title: 'Sunny Day', artist: 'Wave to Earth', album: '0.1 Flaws', dur: '3:42' },
        { id: uid(), title: 'Night Drive', artist: 'Lofi Fruits', album: 'Neon Streets', dur: '2:41' },
        { id: uid(), title: 'Pastel Sky', artist: 'Kirei', album: 'Pastel', dur: '3:15' },
      ],
      blendName: 'Blend', blendWith: 'Jonas Keller',
    },
    widget: {
      weatherCity: 'Cupertino', weatherTemp: '24°', weatherCond: 'Sunny', weatherHiLo: 'H:26° L:18°',
      calendarTop: 'TUE', calendarDay: '24', calendarEvent1: 'Design review', calendarEvent2: 'Studio shoot',
      clockCity: 'Cupertino',
      batteryPct: '82', batteryDevice: 'iPhone', batteryOther: 'AirPods · 64%',
      musicTitle: 'Golden Hour', musicArtist: 'JVKE', musicProgress: '42%',
    },
    bereal: { caption: 'Add a caption...', countdown: '00:00', name: 'alena', location: 'Lisbon, Portugal' },
    saldo: { amount: '10.000.000.000', name: 'YOUR NAME', account: '000-000-0000', holder: 'Alena Amora' },
    news: {
      badge: 'LIVE NEWS', channel: 'MOONDELU NEWS', headline: 'Headline berita utama di sini',
      text: 'Detail berita singkat dua baris tentang kejadian terkini.', time: '19:41 WIB',
      title: 'Mercybella Emerges as the Most Promising Rising Star in International Fashion Modeling',
      body: 'Mercybella is taking the fashion world by storm! Her stunning looks and incredible talent earn her major brand deals and global attention. This rising star is set to shine even brighter on the international stage.',
      button: 'ACT NOW!', handle: 'breakingnewsinfo', masthead: 'THE DAILY NEWS',
      columns: 'add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here add text here',
    },
  };
}

export const MODELS: Record<'iphone' | 'android', string[]> = {
  iphone: ['iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 14', 'iPhone 13 mini', 'iPhone SE'],
  android: ['Pixel 9 Pro', 'Pixel 8', 'Samsung Galaxy S25', 'Samsung Galaxy A55', 'Xiaomi 14', 'OnePlus 12'],
};

/** Model frame: ukuran layar CSS (logical px). */
export function deviceSize(device: string): { w: number; h: number; radius: number; island: boolean; hole: boolean } {
  if (device.includes('SE')) return { w: 375, h: 667, radius: 40, island: false, hole: false };
  if (device.includes('mini')) return { w: 375, h: 812, radius: 50, island: true, hole: false };
  if (device.includes('16 Pro') || device.includes('15 Pro')) return { w: 393, h: 852, radius: 54, island: true, hole: false };
  if (device.includes('Samsung Galaxy A55') || device.includes('Galaxy A')) return { w: 360, h: 780, radius: 30, island: false, hole: true };
  if (device.includes('Samsung') || device.includes('Xiaomi') || device.includes('OnePlus')) return { w: 380, h: 832, radius: 34, island: false, hole: true };
  if (device.includes('Pixel')) return { w: 393, h: 852, radius: 38, island: false, hole: true };
  return { w: 393, h: 852, radius: 54, island: true, hole: false };
}

/* ------------------------------------------------------------------ */
/* Preset galeri                                                       */
/* ------------------------------------------------------------------ */

export interface Preset {
  id: string; name: string; platform: PlatformId; format: FormatId; desc: string; tag: string; seed: number;
  apply: (s: Scene) => void;
}

export const PRESETS: Preset[] = [
  {
    id: 'wa-final-cut', name: 'Final-cut feedback', platform: 'whatsapp', format: 'chat', tag: 'Final cut', seed: 1,
    desc: 'A quick edit review with a profile picture, voice note, timestamps, and read receipts.',
    apply: (s) => {
      s.contact.name = 'Mina Park'; s.contact.sub = 'online'; s.contact.handle = '@mina.park';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'Just watched the final cut.', time: '10:02' },
        { id: uid(), side: 'in', kind: 'text', text: 'The transition at 0:14 is perfect. Keep it.', time: '10:02' },
        { id: uid(), side: 'out', kind: 'text', text: 'Noted. I will lock picture tonight.', time: '10:04', status: 'read' },
        { id: uid(), side: 'out', kind: 'voice', text: 'Voice note', time: '10:05', dur: '0:11', status: 'read' },
        { id: uid(), side: 'in', kind: 'text', text: 'Send it over when it is exported.', time: '10:06' },
      ];
    },
  },
  {
    id: 'tt-dm-coaching', name: 'Edit coaching', platform: 'tiktok', format: 'chat', tag: 'Edit coaching', seed: 2,
    desc: 'A practical transition tip with Sasha\'s profile picture and a native reaction.',
    apply: (s) => {
      s.contact.name = 'Sasha Kim'; s.contact.handle = '@sasha.edits'; s.contact.sub = 'Active now';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'Your cut is good but the beat drop feels late.', time: '18:20' },
        { id: uid(), side: 'out', kind: 'text', text: 'By how many frames?', time: '18:21', status: 'delivered' },
        { id: uid(), side: 'in', kind: 'text', text: 'Like 4. Trim before the flash.', time: '18:21' },
        { id: uid(), side: 'out', kind: 'text', text: 'Trying that now.', time: '18:22', status: 'delivered' },
        { id: uid(), side: 'in', kind: 'text', text: 'That is it. Way cleaner.', time: '18:26', reaction: '🔥' },
      ];
    },
  },
  {
    id: 'ig-dm-art', name: 'Campaign art direction', platform: 'instagram', format: 'chat', tag: 'Art direction', seed: 3,
    desc: 'A verified design review with Maya\'s profile picture and a specific image order.',
    apply: (s) => {
      s.contact.name = 'Alena Amora'; s.contact.handle = '@alena.amora'; s.contact.verified = true; s.contact.sub = 'Active 2h ago';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'Campaign is live. I want the order: portrait, detail, wide.', time: '14:10' },
        { id: uid(), side: 'out', kind: 'text', text: 'Swapping the second and third now.', time: '14:12', status: 'read' },
        { id: uid(), side: 'in', kind: 'text', text: 'Perfect. Caption stays the same.', time: '14:13' },
        { id: uid(), side: 'out', kind: 'text', text: 'Updated. Sent for approval.', time: '14:16', status: 'read' },
      ];
    },
  },
  {
    id: 'im-blue', name: 'Late night texts', platform: 'imessage', format: 'chat', tag: 'Blue bubbles', seed: 4,
    desc: 'Blue bubble conversation with delivered and read receipts.',
    apply: (s) => {
      s.contact.name = 'Alex'; s.contact.handle = '+1 (415) 555-0132'; s.contact.sub = 'iMessage';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'are you still awake?', time: '23:48' },
        { id: uid(), side: 'out', kind: 'text', text: 'unfortunately yes', time: '23:48', status: 'read' },
        { id: uid(), side: 'in', kind: 'text', text: 'i found the exact clip you described', time: '23:49' },
        { id: uid(), side: 'in', kind: 'photo', text: '', time: '23:49' },
        { id: uid(), side: 'out', kind: 'text', text: 'send it send it send it', time: '23:50', status: 'read' },
      ];
    },
  },
  {
    id: 'x-dm-film', name: 'Film thread DM', platform: 'x', format: 'chat', tag: 'X DM', seed: 5,
    desc: 'X direct message with a follow-up punchline.',
    apply: (s) => {
      s.contact.name = 'Theo Laurent'; s.contact.handle = '@theolaurent'; s.contact.verified = true; s.contact.sub = '';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'You know the diner scene was not scripted?', time: '16:04' },
        { id: uid(), side: 'out', kind: 'text', text: 'Stop. There is no way.', time: '16:06', status: 'delivered' },
        { id: uid(), side: 'in', kind: 'text', text: 'The rain was a garden hose. The whole rant was improvised.', time: '16:07' },
        { id: uid(), side: 'out', kind: 'text', text: 'That makes the ending so much worse.', time: '16:08', status: 'delivered' },
      ];
    },
  },
  {
    id: 'tg-group', name: 'Production channel', platform: 'telegram', format: 'chat', tag: 'Telegram', seed: 6,
    desc: 'Telegram chat with a real header and left-aligned bubbles.',
    apply: (s) => {
      s.contact.name = 'Cut Room'; s.contact.handle = '@cutroom'; s.contact.sub = '128 members';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'Uploading the project files now.', time: '11:20' },
        { id: uid(), side: 'out', kind: 'text', text: 'Got them. Rendering a preview.', time: '11:22', status: 'read' },
        { id: uid(), side: 'in', kind: 'text', text: 'Audio cue at 02:10 needs to land earlier.', time: '11:24' },
        { id: uid(), side: 'out', kind: 'text', text: 'Fixed. New preview is up.', time: '11:31', status: 'read' },
      ];
    },
  },
  {
    id: 'dc-community', name: 'Voice channel recap', platform: 'discord', format: 'chat', tag: 'Discord', seed: 7,
    desc: 'Discord chat with dark surface and compact bubbles.',
    apply: (s) => {
      s.contact.name = 'studio-general'; s.contact.handle = '#studio'; s.contact.sub = '12 online';
      s.messages = [
        { id: uid(), side: 'in', kind: 'text', text: 'Stream starts at 8, right?', time: '19:02' },
        { id: uid(), side: 'out', kind: 'text', text: 'Yep. I will be in the lobby 10 min early.', time: '19:03', status: 'read' },
        { id: uid(), side: 'in', kind: 'text', text: 'Run the intro once so we can check audio.', time: '19:04' },
        { id: uid(), side: 'out', kind: 'text', text: 'Doing it now.', time: '19:04', status: 'read' },
      ];
    },
  },
  {
    id: 'ig-post-set', name: 'Golden hour post', platform: 'instagram', format: 'post', tag: 'Photo post', seed: 8,
    desc: 'Instagram photo post with likes, caption, and comments preview.',
    apply: (s) => { s.post.text = 'Golden hour on set today. One reflector, zero crew.'; s.post.likes = 1284; s.post.comments = 96; s.contact.name = 'Alena Amora'; s.contact.handle = '@alena.amora'; s.contact.avatar = s.profile.avatar; },
  },
  {
    id: 'tt-comments', name: 'Viral comment section', platform: 'tiktok', format: 'comments', tag: 'Comments', seed: 9,
    desc: 'TikTok comments with a creator reply and like counts.',
    apply: (s) => { s.contact.name = 'sasha.edits'; s.contact.handle = '@sasha.edits'; s.contact.sub = '1.2M likes'; },
  },
  {
    id: 'ig-story-bts', name: 'Behind the scenes story', platform: 'instagram', format: 'story', tag: 'Story', seed: 10,
    desc: 'Full-screen story with progress bars, caption, and reply bar.',
    apply: (s) => { s.story.caption = 'Behind the scenes, take 3.'; s.story.music = 'Slow Motion — Chase Atlantique'; s.contact.name = 'alena.amora'; },
  },
  {
    id: 'x-tweet-take', name: 'Unpopular take', platform: 'x', format: 'post', tag: 'X post', seed: 11,
    desc: 'X post with replies, reposts, and likes.',
    apply: (s) => { s.contact.name = 'Alena Amora'; s.contact.handle = '@alenaamora'; s.contact.verified = true; s.post.text = 'everyone keeps asking what camera I used.\n\nit was a phone, a window, and 20 minutes of patience.'; s.post.likes = 4820; s.post.comments = 214; s.post.shares = 388; s.post.time = '4h'; },
  },
  {
    id: 'li-post-note', name: 'LinkedIn launch note', platform: 'linkedin', format: 'post', tag: 'LinkedIn', seed: 12,
    desc: 'Professional post with reaction counts.',
    apply: (s) => { s.contact.name = 'Alena Amora'; s.contact.handle = 'Director & editor'; s.post.text = 'Today we shipped our first short film made entirely with a two-person crew.\n\nThree things I learned about doing more with less:'; s.post.likes = 842; s.post.comments = 64; s.post.shares = 22; },
  },
  {
    id: 'ms-inbox', name: 'Busy inbox', platform: 'messenger', format: 'inbox', tag: 'Inbox', seed: 13,
    desc: 'Inbox list with unread badges and message previews.',
    apply: (s) => {},
  },
  {
    id: 'tt-profile', name: 'Creator profile', platform: 'tiktok', format: 'profile', tag: 'Profile', seed: 14,
    desc: 'TikTok profile with follower stats and video grid.',
    apply: (s) => { s.profile.name = 'Sasha Kim'; s.profile.handle = '@sasha.edits'; s.profile.followers = '128.4K'; s.profile.following = '284'; s.profile.posts = 96; s.profile.bio = 'Edits that hit on the beat.\nNew preset every Friday.'; },
  },
  {
    id: 'ig-feed-home', name: 'Home feed', platform: 'instagram', format: 'feed', tag: 'Feed', seed: 15,
    desc: 'Scrolling home feed with several posts and a tab bar.',
    apply: (s) => {},
  },
  {
    id: 'tt-activity', name: 'Activity burst', platform: 'tiktok', format: 'activity', tag: 'Activity', seed: 16,
    desc: 'Notifications for likes, comments, follows, and mentions.',
    apply: (s) => {},
  },
  {
    id: 'wa-video-call', name: 'WhatsApp video call', platform: 'whatsapp', format: 'videoCall', tag: 'Video call', seed: 18,
    desc: 'Full-screen WhatsApp video call with a picture-in-picture self view and call controls.',
    apply: (s) => { s.contact.name = 'Alena Amora'; s.videoCall.duration = '00:42'; },
  },
  {
    id: 'wa-chats', name: 'WhatsApp chat list', platform: 'whatsapp', format: 'inbox', tag: 'Chats', seed: 19,
    desc: 'WhatsApp iOS chat list with archived row, unread badges, muted icon and Updates tab.',
    apply: (s) => {},
  },
  {
    id: 'ios-lock', name: 'iOS lock screen', platform: 'lockscreen', format: 'screens', tag: 'Lock screen', seed: 21,
    desc: 'Latest iOS lock screen with clock font, widgets, quick actions and notification stack.',
    apply: (s) => { s.device.kind = 'iphone'; s.device.model = 'iPhone 16 Pro'; s.screens.kind = 'lock'; s.screens.clock = '9:41'; s.screens.date = 'Tuesday, December 24'; },
  },
  {
    id: 'android-lock', name: 'Android lock screen', platform: 'whatsapp', format: 'screens', tag: 'Lock screen', seed: 17,
    desc: 'Lock screen with notifications and status icons.',
    apply: (s) => { s.device.kind = 'android'; s.device.model = 'Pixel 9 Pro'; s.screens.kind = 'lock'; s.screens.clock = '09:41'; s.screens.date = 'Tuesday, Dec 24'; },
  },
];
