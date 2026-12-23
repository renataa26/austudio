/**
 * Template engine: generator ringan berbasis konfigurasi.
 *
 * Untuk aplikasi chat (WA/IG DM/TG/Line/WeChat/dsb), satu template bisa
 * menghasilkan banyak varian generator dengan tema berbeda.
 */

export interface TemplateTheme {
  /** id template dasar: 'wa' | 'ig-dm' | 'tg' | 'line' | 'wechat' | 'imessage' | 'messenger' | 'discord' */
  base: string;
  /** warna header/bubble */
  headerBg: string;
  headerText: string;
  bubbleOut: string;
  bubbleOutText: string;
  bubbleIn: string;
  bubbleInText: string;
  chatBg: string;
  accent: string;
}

export const THEMES: Record<string, TemplateTheme> = {
  wa: {
    base: 'wa',
    headerBg: '#ffffff',
    headerText: '#111111',
    bubbleOut: '#dcedc8',
    bubbleOutText: '#111',
    bubbleIn: '#fff',
    bubbleInText: '#111',
    chatBg: '#efe7dd',
    accent: '#007aff',
  },
  ig: {
    base: 'ig-dm',
    headerBg: '#fff',
    headerText: '#111',
    bubbleOut: '#3797f0',
    bubbleOutText: '#fff',
    bubbleIn: '#efefef',
    bubbleInText: '#111',
    chatBg: '#fff',
    accent: '#3797f0',
  },
  tg: {
    base: 'tg',
    headerBg: '#517da2',
    headerText: '#fff',
    bubbleOut: '#effdde',
    bubbleOutText: '#111',
    bubbleIn: '#fff',
    bubbleInText: '#111',
    chatBg: '#a8d5e5',
    accent: '#37aee2',
  },
  line: {
    base: 'line',
    headerBg: '#06c755',
    headerText: '#fff',
    bubbleOut: '#06c755',
    bubbleOutText: '#fff',
    bubbleIn: '#fff',
    bubbleInText: '#111',
    chatBg: '#e9edf2',
    accent: '#06c755',
  },
  wechat: {
    base: 'wechat',
    headerBg: '#ededed',
    headerText: '#111',
    bubbleOut: '#95ec69',
    bubbleOutText: '#111',
    bubbleIn: '#fff',
    bubbleInText: '#111',
    chatBg: '#f5f5f5',
    accent: '#07c160',
  },
  messenger: {
    base: 'messenger',
    headerBg: '#fff',
    headerText: '#111',
    bubbleOut: '#0084ff',
    bubbleOutText: '#fff',
    bubbleIn: '#f0f2f5',
    bubbleInText: '#111',
    chatBg: '#fff',
    accent: '#0084ff',
  },
  discord: {
    base: 'discord',
    headerBg: '#36393f',
    headerText: '#fff',
    bubbleOut: '#5865f2',
    bubbleOutText: '#fff',
    bubbleIn: '#40444b',
    bubbleInText: '#dcddde',
    chatBg: '#36393f',
    accent: '#5865f2',
  },
  telegramDark: {
    base: 'tg',
    headerBg: '#17212b',
    headerText: '#fff',
    bubbleOut: '#2b5278',
    bubbleOutText: '#fff',
    bubbleIn: '#182533',
    bubbleInText: '#fff',
    chatBg: '#0e1621',
    accent: '#37aee2',
  },
  waDark: {
    base: 'wa',
    headerBg: '#1c1c1e',
    headerText: '#0a84ff',
    bubbleOut: '#005c4b',
    bubbleOutText: '#fff',
    bubbleIn: '#2c2c2e',
    bubbleInText: '#e5e5ea',
    chatBg: '#000',
    accent: '#0a84ff',
  },
};

export interface ChatGenSpec {
  id: string;
  app: string;
  name: string;
  desc: string;
  theme: string;
  /** label fitur khusus yang muncul di preview */
  features: string[];
}

/**
 * Bangun daftar generator chat per aplikasi dengan varian fitur.
 * Tiap varian tetap memakai komponen ChatGenerator yang sama.
 */
export function chatGenerators(app: string, theme: string, extra: { id: string; name: string; desc: string }[]): ChatGenSpec[] {
  return extra.map((e) => ({ ...e, app, theme, features: [] }));
}
