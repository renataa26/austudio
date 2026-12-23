import { REFERENCE_META } from './reference/referenceMeta';
import type { LazyExoticComponent } from 'react';
import type { ComponentType } from 'react';

export interface GeneratorMeta {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  color: string; // gradient classes
  app: string; // nama aplikasi induk (WhatsApp, Instagram, dst)
  /** key tema ChatTemplateGenerator kalau generator ini pakai template chat */
  template?: string;
  /** 'post' untuk generator bergaya post/feed, selain itu chat */
  kind?: 'post' | 'chat' | 'call' | 'profile' | 'media' | 'live' | 'story' | 'comments' | 'notes' | 'inbox' | 'list' | 'map' | 'server' | 'feed';
}

export interface GeneratorDef extends GeneratorMeta {
  Component: ComponentType | LazyExoticComponent<ComponentType>;
}

/** Urutan aplikasi di halaman home. */
export const APP_ORDER = [
  'TikTok',
  'WhatsApp',
  'Instagram',
  'X (Twitter)',
  'iMessage',
  'Telegram',
  'Snapchat',
  'Facebook',
  'YouTube',
  'Discord',
  'LinkedIn',
  'Threads',
  'Spotify',
  'Pinterest',
  'Netflix',
  'LINE',
  'WeChat',
  'Messenger',
];

/** Warna & emoji per aplikasi. */
export const APP_META: Record<string, { emoji: string; color: string }> = {
  TikTok: { emoji: '🎵', color: 'from-[#25f4ee] to-[#fe2c55]' },
  WhatsApp: { emoji: '💬', color: 'from-[#25d366] to-[#128c7e]' },
  Instagram: { emoji: '📸', color: 'from-[#feda75] via-[#d62976] to-[#962fbf]' },
  'X (Twitter)': { emoji: '🐦', color: 'from-neutral-600 to-black' },
  iMessage: { emoji: '📱', color: 'from-[#34c759] to-[#0a84ff]' },
  Telegram: { emoji: '✈️', color: 'from-[#37aee2] to-[#1e96c8]' },
  Snapchat: { emoji: '👻', color: 'from-[#fffc00] to-[#f7c500]' },
  Facebook: { emoji: '👍', color: 'from-[#1877f2] to-[#0c5bbf]' },
  YouTube: { emoji: '▶️', color: 'from-[#ff0000] to-[#cc0000]' },
  Discord: { emoji: '🎮', color: 'from-[#5865f2] to-[#404eed]' },
  LinkedIn: { emoji: '💼', color: 'from-[#0a66c2] to-[#004182]' },
  Threads: { emoji: '🧵', color: 'from-neutral-600 to-black' },
  Spotify: { emoji: '🎧', color: 'from-[#1db954] to-[#14833b]' },
  Pinterest: { emoji: '📌', color: 'from-[#e60023] to-[#bd001d]' },
  Netflix: { emoji: '🎬', color: 'from-[#e50914] to-[#b00610]' },
  LINE: { emoji: '💬', color: 'from-[#06c755] to-[#049b43]' },
  WeChat: { emoji: '💬', color: 'from-[#07c160] to-[#049b43]' },
  Messenger: { emoji: '💬', color: 'from-[#0084ff] to-[#0066d6]' },
};

/** Metadata only (no component import) so the home page stays light. */
export const GENERATORS: GeneratorMeta[] = [
  ...REFERENCE_META,
  // ===== TikTok =====
  { id: 'tiktok-post', name: 'TikTok Post', desc: 'Feed TikTok dengan caption, sound, dan engagement', emoji: '🎬', color: APP_META.TikTok.color, app: 'TikTok' },
  { id: 'tt-profile', name: 'TikTok Profile', desc: 'Profil TikTok dengan grid video', emoji: '👤', color: APP_META.TikTok.color, app: 'TikTok' },
  { id: 'tt-comment', name: 'TikTok Comment', desc: 'Kolom komentar TikTok dengan like dan balasan', emoji: '💬', color: APP_META.TikTok.color, app: 'TikTok' },

  // ===== WhatsApp =====
  { id: 'wa-chat', name: 'WhatsApp Chat', desc: 'Chat WhatsApp dengan centang, balasan, dan reaksi', emoji: '💬', color: APP_META.WhatsApp.color, app: 'WhatsApp' },
  { id: 'wa-status', name: 'WhatsApp Status', desc: 'Status WA dengan foto dan caption', emoji: '🟢', color: APP_META.WhatsApp.color, app: 'WhatsApp' },
  { id: 'wa-call', name: 'WhatsApp Call', desc: 'Panggilan suara / video WhatsApp', emoji: '📞', color: APP_META.WhatsApp.color, app: 'WhatsApp' },

  // ===== Instagram =====
  { id: 'ig-post', name: 'Instagram Post', desc: 'Post IG dengan caption, like, dan komentar', emoji: '📸', color: APP_META.Instagram.color, app: 'Instagram' },
  { id: 'ig-story', name: 'Instagram Story', desc: 'Story IG dengan foto, teks, dan musik', emoji: '✨', color: APP_META.Instagram.color, app: 'Instagram' },
  { id: 'ig-profile', name: 'Instagram Profile', desc: 'Profil IG dengan followers dan grid postingan', emoji: '👤', color: APP_META.Instagram.color, app: 'Instagram' },
  { id: 'ig-comment', name: 'Instagram Comment', desc: 'Kolom komentar IG dengan balasan dan like', emoji: '🗨️', color: APP_META.Instagram.color, app: 'Instagram' },
  { id: 'ig-reel', name: 'Instagram Reel', desc: 'Reels IG dengan audio dan engagement', emoji: '🎬', color: APP_META.Instagram.color, app: 'Instagram' },

  // ===== X (Twitter) =====
  { id: 'x-tweet', name: 'X (Twitter) Tweet', desc: 'Tweet dengan retweet, like, dan komentar', emoji: '🐦', color: APP_META['X (Twitter)'].color, app: 'X (Twitter)' },

  // ===== iMessage =====
  { id: 'imessage', name: 'iMessage / SMS', desc: 'Obrolan iMessage biru khas iOS', emoji: '📱', color: APP_META.iMessage.color, app: 'iMessage' },

  // ===== Telegram =====
  { id: 'tg-chat', name: 'Telegram Chat', desc: 'Chat Telegram dengan stiker dan timestamp', emoji: '💬', color: APP_META.Telegram.color, app: 'Telegram' },

  // ===== Snapchat =====
  { id: 'sc-chat', name: 'Snapchat Chat', desc: 'Chat Snapchat dengan snap dan streak', emoji: '👻', color: APP_META.Snapchat.color, app: 'Snapchat' },

  // ===== Facebook =====
  { id: 'fb-post', name: 'Facebook Post', desc: 'Post Facebook dengan reaksi dan komentar', emoji: '📝', color: APP_META.Facebook.color, app: 'Facebook' },

  // ===== YouTube =====
  { id: 'yt-video', name: 'YouTube Video', desc: 'Player YouTube dengan judul, views, dan like', emoji: '🎬', color: APP_META.YouTube.color, app: 'YouTube' },
  { id: 'yt-shorts', name: 'YouTube Shorts', desc: 'Shorts dengan panel like dan komentar', emoji: '⚡', color: APP_META.YouTube.color, app: 'YouTube' },

  // ===== Discord =====
  { id: 'discord-chat', name: 'Discord Chat', desc: 'Chat Discord dengan reaksi dan reply', emoji: '💬', color: APP_META.Discord.color, app: 'Discord' },

  // ===== LinkedIn =====
  { id: 'linkedin-post', name: 'LinkedIn Post', desc: 'Post LinkedIn profesional dengan reaksi', emoji: '📝', color: APP_META.LinkedIn.color, app: 'LinkedIn' },

  // ===== Threads =====
  { id: 'threads-post', name: 'Threads Post', desc: 'Post Threads dengan like dan balasan', emoji: '📝', color: APP_META.Threads.color, app: 'Threads' },

  // ===== Spotify =====
  { id: 'spotify', name: 'Spotify Now Playing', desc: 'Layar Spotify yang sedang memutar lagu', emoji: '🎵', color: APP_META.Spotify.color, app: 'Spotify' },

  // ===== Pinterest =====
  { id: 'pin-pin', name: 'Pinterest Pin', desc: 'Pin Pinterest dengan judul dan papan', emoji: '📌', color: APP_META.Pinterest.color, app: 'Pinterest' },

  // ===== Netflix =====
  { id: 'netflix', name: 'Netflix', desc: 'Layar Netflix dengan film dan series', emoji: '🎬', color: APP_META.Netflix.color, app: 'Netflix' },

  // ===== LINE =====
  { id: 'line-chat', name: 'LINE Chat', desc: 'Chat LINE dengan stiker dan timestamp', emoji: '💬', color: APP_META.LINE.color, app: 'LINE', template: 'line' },
  { id: 'line-voice', name: 'LINE Voice Call', desc: 'Panggilan suara LINE', emoji: '📞', color: APP_META.LINE.color, app: 'LINE' },
  { id: 'line-video', name: 'LINE Video Call', desc: 'Panggilan video LINE', emoji: '📹', color: APP_META.LINE.color, app: 'LINE' },
  { id: 'line-profile', name: 'LINE Profile', desc: 'Profil LINE dengan cover dan status', emoji: '👤', color: APP_META.LINE.color, app: 'LINE' },

  // ===== WeChat =====
  { id: 'wechat-chat', name: 'WeChat Chat', desc: 'Chat WeChat dengan bubble hijau khas', emoji: '💬', color: APP_META.WeChat.color, app: 'WeChat', template: 'wechat' },
  { id: 'wechat-moments', name: 'WeChat Moments', desc: 'Moments WeChat seperti feed sosmed', emoji: '🌐', color: APP_META.WeChat.color, app: 'WeChat' },
  { id: 'wechat-profile', name: 'WeChat Profile', desc: 'Profil WeChat dengan QR code', emoji: '👤', color: APP_META.WeChat.color, app: 'WeChat' },

  // ===== Messenger =====
  { id: 'msgr-chat', name: 'Messenger Chat', desc: 'Chat Messenger dengan bubble biru', emoji: '💬', color: APP_META.Messenger.color, app: 'Messenger', template: 'messenger' },
  { id: 'msgr-group', name: 'Messenger Group', desc: 'Grup chat Messenger dengan banyak orang', emoji: '👥', color: APP_META.Messenger.color, app: 'Messenger', template: 'messenger' },
  { id: 'msgr-call', name: 'Messenger Call', desc: 'Panggilan video Messenger', emoji: '📞', color: APP_META.Messenger.color, app: 'Messenger' },

  // ===== Telegram Dark =====
  { id: 'tg-dark', name: 'Telegram Dark Chat', desc: 'Chat Telegram mode gelap', emoji: '🌙', color: APP_META.Telegram.color, app: 'Telegram', template: 'telegramDark' },
  { id: 'tg-channel', name: 'Telegram Channel', desc: 'Channel Telegram dengan views dan reaksi', emoji: '📢', color: APP_META.Telegram.color, app: 'Telegram' },
  { id: 'tg-group', name: 'Telegram Group', desc: 'Grup Telegram dengan banyak member', emoji: '👥', color: APP_META.Telegram.color, app: 'Telegram', template: 'tg' },

  // ===== WhatsApp tambahan =====
  { id: 'wa-group', name: 'WhatsApp Group', desc: 'Grup WhatsApp dengan banyak participant', emoji: '👥', color: APP_META.WhatsApp.color, app: 'WhatsApp', template: 'wa' },
  { id: 'wa-dark', name: 'WhatsApp Dark Chat', desc: 'Chat WhatsApp mode gelap', emoji: '🌙', color: APP_META.WhatsApp.color, app: 'WhatsApp', template: 'waDark' },

  // ===== Instagram tambahan =====
  { id: 'ig-dm', name: 'Instagram DM', desc: 'Direct Message Instagram', emoji: '📨', color: APP_META.Instagram.color, app: 'Instagram', template: 'ig' },
  { id: 'ig-dm-group', name: 'Instagram Group DM', desc: 'Grup DM Instagram dengan banyak orang', emoji: '👥', color: APP_META.Instagram.color, app: 'Instagram', template: 'ig' },

  // ===== iMessage tambahan =====
  { id: 'im-group', name: 'iMessage Group', desc: 'Grup iMessage dengan banyak kontak', emoji: '👥', color: APP_META.iMessage.color, app: 'iMessage' },
  { id: 'im-sms', name: 'SMS Hijau', desc: 'SMS hijau khas iOS (bukan iMessage)', emoji: '💚', color: APP_META.iMessage.color, app: 'iMessage' },

  // ===== TikTok tambahan =====
  { id: 'tt-live', name: 'TikTok Live', desc: 'Layar TikTok Live dengan penonton', emoji: '🔴', color: APP_META.TikTok.color, app: 'TikTok', kind: 'live' },
  { id: 'tt-inbox', name: 'TikTok Inbox', desc: 'Kotak masuk notifikasi TikTok', emoji: '📥', color: APP_META.TikTok.color, app: 'TikTok', kind: 'inbox' },

  // ===== WhatsApp tambahan 2 =====
  { id: 'wa-profile', name: 'WhatsApp Profile', desc: 'Profil kontak WhatsApp dengan status', emoji: '👤', color: APP_META.WhatsApp.color, app: 'WhatsApp', kind: 'profile' },
  { id: 'wa-missed', name: 'WhatsApp Missed Call', desc: 'Notifikasi panggilan tak terjawab', emoji: '📵', color: APP_META.WhatsApp.color, app: 'WhatsApp', kind: 'call' },

  // ===== Instagram tambahan 2 =====
  { id: 'ig-notes', name: 'Instagram Notes', desc: 'Notes IG di atas Direct', emoji: '📝', color: APP_META.Instagram.color, app: 'Instagram', kind: 'notes' },
  { id: 'ig-live', name: 'Instagram Live', desc: 'Layar Instagram Live dengan komentar', emoji: '🔴', color: APP_META.Instagram.color, app: 'Instagram', kind: 'live' },

  // ===== Facebook tambahan =====
  { id: 'fb-profile', name: 'Facebook Profile', desc: 'Profil Facebook dengan cover dan bio', emoji: '👤', color: APP_META.Facebook.color, app: 'Facebook', kind: 'profile' },
  { id: 'fb-story', name: 'Facebook Story', desc: 'Story Facebook dengan foto dan teks', emoji: '✨', color: APP_META.Facebook.color, app: 'Facebook', kind: 'story' },
  { id: 'fb-marketplace', name: 'Facebook Marketplace', desc: 'Listing Marketplace dengan harga', emoji: '🛍️', color: APP_META.Facebook.color, app: 'Facebook', kind: 'post' },

  // ===== YouTube tambahan =====
  { id: 'yt-comment', name: 'YouTube Comment', desc: 'Kolom komentar YouTube dengan like', emoji: '💬', color: APP_META.YouTube.color, app: 'YouTube', kind: 'comments' },
  { id: 'yt-profile', name: 'YouTube Channel', desc: 'Channel YouTube dengan banner dan video', emoji: '👤', color: APP_META.YouTube.color, app: 'YouTube', kind: 'profile' },

  // ===== X tambahan =====
  { id: 'x-profile', name: 'X Profile', desc: 'Profil X dengan banner dan tweet', emoji: '👤', color: APP_META['X (Twitter)'].color, app: 'X (Twitter)', kind: 'profile' },
  { id: 'x-quote', name: 'X Quote Tweet', desc: 'Quote tweet dengan komentar', emoji: '🔁', color: APP_META['X (Twitter)'].color, app: 'X (Twitter)', kind: 'post' },

  // ===== Snapchat tambahan =====
  { id: 'sc-story', name: 'Snapchat Story', desc: 'Story Snapchat dengan snap dan caption', emoji: '✨', color: APP_META.Snapchat.color, app: 'Snapchat', kind: 'story' },
  { id: 'sc-map', name: 'Snap Map', desc: 'Peta Snapchat dengan lokasi teman', emoji: '🗺️', color: APP_META.Snapchat.color, app: 'Snapchat', kind: 'map' },

  // ===== Spotify tambahan =====
  { id: 'spotify-queue', name: 'Spotify Queue', desc: 'Antrian lagu Spotify', emoji: '📜', color: APP_META.Spotify.color, app: 'Spotify', kind: 'list' },
  { id: 'spotify-profile', name: 'Spotify Profile', desc: 'Profil Spotify dengan playlist', emoji: '👤', color: APP_META.Spotify.color, app: 'Spotify', kind: 'profile' },

  // ===== Netflix tambahan =====
  { id: 'netflix-home', name: 'Netflix Home', desc: 'Beranda Netflix dengan deretan film', emoji: '🏠', color: APP_META.Netflix.color, app: 'Netflix', kind: 'media' },
  { id: 'netflix-detail', name: 'Netflix Detail', desc: 'Detail film dengan tombol play', emoji: '🎬', color: APP_META.Netflix.color, app: 'Netflix', kind: 'media' },

  // ===== LinkedIn tambahan =====
  { id: 'linkedin-profile', name: 'LinkedIn Profile', desc: 'Profil LinkedIn dengan pengalaman kerja', emoji: '👤', color: APP_META.LinkedIn.color, app: 'LinkedIn', kind: 'profile' },
  { id: 'linkedin-feed', name: 'LinkedIn Feed', desc: 'Feed LinkedIn dengan banyak post', emoji: '📰', color: APP_META.LinkedIn.color, app: 'LinkedIn', kind: 'feed' },

  // ===== Threads tambahan =====
  { id: 'threads-profile', name: 'Threads Profile', desc: 'Profil Threads dengan jumlah post', emoji: '👤', color: APP_META.Threads.color, app: 'Threads', kind: 'profile' },

  // ===== Discord tambahan =====
  { id: 'discord-server', name: 'Discord Server', desc: 'Daftar channel Discord server', emoji: '🏠', color: APP_META.Discord.color, app: 'Discord', kind: 'server' },
  { id: 'discord-dm', name: 'Discord DM', desc: 'Direct Message Discord', emoji: '📨', color: APP_META.Discord.color, app: 'Discord', kind: 'chat' },

  // ===== Pinterest tambahan =====
  { id: 'pin-home', name: 'Pinterest Home', desc: 'Beranda Pinterest dengan grid pin', emoji: '🏠', color: APP_META.Pinterest.color, app: 'Pinterest', kind: 'media' },
  { id: 'pin-profile', name: 'Pinterest Profile', desc: 'Profil Pinterest dengan papan', emoji: '👤', color: APP_META.Pinterest.color, app: 'Pinterest', kind: 'profile' },
];
