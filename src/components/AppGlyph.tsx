import {
  House, Search, Clapperboard, ShoppingBag, Camera, Image, UserRound,
  Bell, MessageCircle, Globe, ThumbsUp, Repeat2, Users, Plus, BriefcaseBusiness,
  Gamepad2, Smile, Inbox, Ghost, Flame, Headphones, Shuffle, SkipBack, SkipForward,
  Repeat, Heart, Paperclip, Mic, Sun, Moon, Palette, SquarePen, CloudRain,
  Umbrella, Music, Waves, CupSoda, Play, Volume2, VolumeX, Signal, ArrowUpRight,
  ThumbsDown, type LucideIcon,
} from 'lucide-react';

const glyphs: Record<string, LucideIcon> = {
  '🏠': House, '🔍': Search, '▶️': Clapperboard, '▶': Play, '🛍️': ShoppingBag,
  '📷': Camera, '🖼': Image, '👤': UserRound, '🔔': Bell, '💬': MessageCircle,
  '🌐': Globe, '👍': ThumbsUp, '↪️': Repeat2, '🔁': Repeat2, '👥': Users,
  '➕': Plus, '💼': BriefcaseBusiness, '🎮': Gamepad2, '😄': Smile,
  '📥': Inbox, '👻': Ghost, '🔥': Flame, '🎧': Headphones, '🔀': Shuffle,
  '⏮': SkipBack, '⏭': SkipForward, '❤️': Heart, '😊': Smile, '📎': Paperclip,
  '🎤': Mic, '☀': Sun, '🌙': Moon, '🎨': Palette, '✏️': SquarePen,
  '🌧': CloudRain, '☔': Umbrella, '🎵': Music, '🌊': Waves, '🥹': Smile,
  '🥤': CupSoda, '🔊': Volume2, '🔇': VolumeX, '📶': Signal,
  '↗️': ArrowUpRight, '👎': ThumbsDown,
};

export function AppGlyph({ glyph, size = '1em' }: { glyph: string; size?: number | string }) {
  const Icon = glyphs[glyph];
  return Icon ? <Icon size={size} strokeWidth={1.9} className="inline-block shrink-0 align-middle" aria-hidden="true" /> : null;
}
